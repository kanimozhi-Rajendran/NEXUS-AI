"""SQLGlot AST-based read-only SQL security guard for NEXUS AI.

Validates untrusted or AI-generated SQL against the SQLite dialect before
execution. Fails closed on any unsupported, mutating, schema-qualified, or
unauthorized AST construct. Does not open or execute against any database.
"""

from __future__ import annotations

import sqlglot
from sqlglot import exp
from sqlglot.errors import ParseError, TokenError

from app.db.analytics_db import validate_table_identifier


class SQLValidationError(ValueError):
    """Raised when a SQL query violates read-only or table-allowlist rules."""


_ALLOWED_ROOT_TYPES: tuple[type[exp.Expression], ...] = (
    exp.Select,
    exp.Union,
    exp.Intersect,
    exp.Except,
)

# Any occurrence of these node types anywhere in the AST is strictly rejected.
_FORBIDDEN_NODE_NAMES: tuple[str, ...] = (
    "Insert",
    "Update",
    "Delete",
    "Drop",
    "Alter",
    "Create",
    "TruncateTable",
    "Merge",
    "Pragma",
    "Attach",
    "Detach",
    "Transaction",
    "Commit",
    "Rollback",
    "Command",
    "Into",
    "Lock",
    "Returning",
    "Grant",
    "Revoke",
    "Set",
    "Use",
    "Show",
    "Describe",
    "Explain",
    "Copy",
    "LoadData",
    "Unnest",
    "Values",
    "TableFromRows",
    "GenerateSeries",
)

_FORBIDDEN_NODE_TYPES: tuple[type[exp.Expression], ...] = tuple(
    node_cls
    for name in _FORBIDDEN_NODE_NAMES
    if (node_cls := getattr(exp, name, None)) is not None
)

# Dangerous or side-effect / memory-DoS SQLite functions blocked everywhere.
_FORBIDDEN_FUNCTIONS: frozenset[str] = frozenset(
    {
        "load_extension",
        "fts3_tokenizer",
        "fts5",
        "readfile",
        "writefile",
        "edit",
        "randomblob",
        "zeroblob",
    }
)


def _validate_allowed_table_arg(allowed_table: str) -> str:
    if not isinstance(allowed_table, str) or not allowed_table.strip():
        raise SQLValidationError("An allowed table name must be provided.")
    normalized = allowed_table.strip()
    try:
        validate_table_identifier(normalized)
    except ValueError as exc:
        raise SQLValidationError("Invalid allowed table identifier.") from exc
    if normalized.lower().startswith("sqlite_"):
        raise SQLValidationError("Access to SQLite internal tables is not allowed.")
    return normalized


def _validate_function_node(node: exp.Expression) -> None:
    """Block dangerous SQLite scalar or extension functions."""
    if isinstance(node, exp.Anonymous):
        func_name = (node.name or "").strip().lower()
    elif isinstance(node, exp.Func):
        func_name = node.sql_name().strip().lower()
    else:
        return

    if func_name in _FORBIDDEN_FUNCTIONS or func_name.startswith("pragma_"):
        raise SQLValidationError(
            f"Unsupported SQL construct: function '{func_name}' is not allowed."
        )


def _unwrap_parens(node: exp.Expression | None) -> exp.Expression | None:
    while isinstance(node, exp.Paren):
        node = node.this
    return node


def _validate_relation_source(source: exp.Expression | None) -> None:
    """Ensure FROM and JOIN targets are only tables or subqueries (no TVFs)."""
    target = _unwrap_parens(source)
    if target is None:
        raise SQLValidationError("Unsupported SQL construct in table source.")

    allowed_sources = (
        exp.Table,
        exp.Subquery,
        exp.Select,
        exp.Union,
        exp.Intersect,
        exp.Except,
    )
    if not isinstance(target, allowed_sources):
        raise SQLValidationError(
            "Unsupported SQL construct: table-valued or non-table data sources are not allowed."
        )


def _validate_table_node(
    table_node: exp.Table,
    allowed_table: str,
    active_ctes: frozenset[str],
) -> None:
    """Validate a Table AST node against schema-qualification, TVF, and allowlist rules."""
    if table_node.args.get("db") or table_node.args.get("catalog"):
        raise SQLValidationError(
            "Unauthorized table: schema-qualified or external database references are not allowed."
        )

    table_inner = table_node.this
    if not isinstance(table_inner, exp.Identifier):
        raise SQLValidationError(
            "Unsupported SQL construct: table-valued functions are not allowed."
        )

    table_name = (table_inner.name or "").strip()
    if not table_name:
        raise SQLValidationError("Unauthorized table: empty table reference.")

    lowered = table_name.lower()
    if lowered.startswith("sqlite_"):
        raise SQLValidationError(
            f"Unauthorized table: access to internal table '{table_name}' is not allowed."
        )

    # Allow CTE alias references only if defined in an enclosing WITH scope.
    if lowered in active_ctes:
        return

    if lowered != allowed_table.lower():
        raise SQLValidationError(
            f"Unauthorized table: access to '{table_name}' is not allowed."
        )


def _walk_and_validate(
    node: exp.Expression,
    allowed_table: str,
    active_ctes: frozenset[str],
) -> None:
    """Recursively validate AST nodes while maintaining lexical WITH/CTE scopes."""
    if _FORBIDDEN_NODE_TYPES and isinstance(node, _FORBIDDEN_NODE_TYPES):
        raise SQLValidationError(
            f"Unsupported SQL construct: '{type(node).__name__}' statements or clauses are not allowed."
        )

    if isinstance(node, (exp.Func, exp.Anonymous)):
        _validate_function_node(node)

    if isinstance(node, (exp.From, exp.Join)):
        _validate_relation_source(node.this)

    if isinstance(node, exp.Table):
        _validate_table_node(node, allowed_table, active_ctes)

    # Extend CTE scope only within the Query node that owns a WITH clause.
    next_ctes = active_ctes
    with_clause = node.args.get("with_") if isinstance(node, exp.Query) else None
    if isinstance(with_clause, exp.With):
        local_cte_names = {
            cte.alias_or_name.strip().lower()
            for cte in with_clause.expressions
            if isinstance(cte, exp.CTE) and cte.alias_or_name
        }
        next_ctes = active_ctes | local_cte_names

    for key, value in node.args.items():
        if value is None:
            continue
        # Validate CTE definitions using the updated scope (supports sequential/recursive CTEs)
        # while isolating inner WITH clauses from outer/sibling queries.
        child_ctes = next_ctes if isinstance(node, exp.Query) else active_ctes
        if isinstance(value, exp.Expression):
            _walk_and_validate(value, allowed_table, child_ctes)
        elif isinstance(value, list):
            for item in value:
                if isinstance(item, exp.Expression):
                    _walk_and_validate(item, allowed_table, child_ctes)


def _enforce_limit(root: exp.Query, max_limit: int) -> None:
    """Ensure the outer query has a positive integer LIMIT <= max_limit."""
    if max_limit < 1:
        raise SQLValidationError(
            "Query limit violation: max_limit must be a positive integer."
        )

    limit_node = root.args.get("limit")
    if limit_node is None:
        root.set("limit", exp.Limit(expression=exp.Literal.number(max_limit)))
        return

    if not isinstance(limit_node, exp.Limit):
        raise SQLValidationError(
            "Query limit violation: invalid LIMIT clause."
        )

    limit_expr = limit_node.expression
    if not isinstance(limit_expr, exp.Literal) or limit_expr.is_string:
        raise SQLValidationError(
            "Query limit violation: LIMIT must be a positive integer."
        )

    try:
        limit_val = int(str(limit_expr.this))
    except ValueError as exc:
        raise SQLValidationError(
            "Query limit violation: LIMIT must be a positive integer."
        ) from exc

    if limit_val < 1:
        raise SQLValidationError(
            "Query limit violation: LIMIT must be at least 1."
        )

    if limit_val > max_limit:
        limit_node.set("expression", exp.Literal.number(max_limit))


def validate_sql(
    sql: str,
    allowed_table: str,
    max_limit: int = 500,
) -> str:
    """Validate and normalize a read-only SQLite query using SQLGlot AST parsing.

    Args:
        sql: Raw SQL string (e.g., generated by an LLM or fallback template).
        allowed_table: The sole physical table name permitted in the query.
        max_limit: Maximum number of rows allowed (default 500).

    Returns:
        Canonical SQLite SELECT string with enforced LIMIT.

    Raises:
        SQLValidationError: If syntax is invalid, multiple statements are
            present, non-SELECT/write constructs appear, unauthorized tables or
            schema qualifiers are referenced, or LIMIT rules are violated.
    """
    if not isinstance(sql, str) or not sql.strip():
        raise SQLValidationError("Invalid SQL syntax: query cannot be empty.")

    safe_allowed_table = _validate_allowed_table_arg(allowed_table)

    try:
        parsed = sqlglot.parse(sql, read="sqlite")
    except (ParseError, TokenError) as exc:
        raise SQLValidationError("Invalid SQL syntax: unable to parse SQLite query.") from exc
    except Exception as exc:
        raise SQLValidationError("Invalid SQL syntax: failed to parse query.") from exc

    statements = [stmt for stmt in parsed if stmt is not None]
    if not statements:
        raise SQLValidationError("Invalid SQL syntax: query cannot be empty.")
    if len(statements) > 1:
        raise SQLValidationError(
            "Multiple statements are not allowed; provide a single SELECT query."
        )

    root = statements[0]
    if not isinstance(root, _ALLOWED_ROOT_TYPES):
        raise SQLValidationError(
            "Non-SELECT query is not allowed; only read-only SELECT queries are permitted."
        )

    _walk_and_validate(root, safe_allowed_table, frozenset())
    _enforce_limit(root, max_limit)

    return root.sql(dialect="sqlite")
