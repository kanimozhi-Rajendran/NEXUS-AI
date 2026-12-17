"""Unit tests for the SQLGlot AST-based SQL security guard."""

import pytest

from app.services.sql_guard import SQLValidationError, validate_sql


ALLOWED_TABLE = "ds_retail_ab12cd34"


class TestAllowedQueries:
    def test_select_all_adds_default_limit(self):
        validated = validate_sql(f"SELECT * FROM {ALLOWED_TABLE}", ALLOWED_TABLE)
        assert ALLOWED_TABLE in validated
        assert "LIMIT 500" in validated.upper()

    def test_select_with_where_and_order_by(self):
        sql = (
            f"SELECT order_id, total_amount FROM {ALLOWED_TABLE} "
            "WHERE region = 'West' ORDER BY total_amount DESC LIMIT 25"
        )
        validated = validate_sql(sql, ALLOWED_TABLE)
        assert "WHERE region = 'West'" in validated
        assert "ORDER BY total_amount DESC" in validated
        assert "LIMIT 25" in validated

    def test_select_with_group_by_and_aggregates(self):
        sql = (
            f"SELECT category, COUNT(*) AS orders, SUM(revenue) AS total_rev "
            f"FROM {ALLOWED_TABLE} GROUP BY category ORDER BY total_rev DESC"
        )
        validated = validate_sql(sql, ALLOWED_TABLE)
        assert "GROUP BY category" in validated
        assert "LIMIT 500" in validated

    def test_select_with_safe_cte(self):
        sql = (
            f"WITH regional AS ("
            f"  SELECT region, SUM(revenue) AS rev FROM {ALLOWED_TABLE} GROUP BY region"
            f") "
            f"SELECT region, rev FROM regional WHERE rev > 1000 ORDER BY rev DESC"
        )
        validated = validate_sql(sql, ALLOWED_TABLE)
        assert "WITH regional AS" in validated
        assert ALLOWED_TABLE in validated
        assert "LIMIT 500" in validated

    def test_select_with_chained_ctes_and_union(self):
        sql = (
            f"WITH base AS (SELECT category, revenue FROM {ALLOWED_TABLE}), "
            f"agg AS (SELECT category, SUM(revenue) AS total_rev FROM base GROUP BY category) "
            f"SELECT category, total_rev FROM agg "
            f"UNION ALL "
            f"SELECT 'ALL' AS category, SUM(total_rev) AS total_rev FROM agg"
        )
        validated = validate_sql(sql, ALLOWED_TABLE)
        assert "WITH base AS" in validated
        assert "LIMIT 500" in validated

    def test_select_with_nested_subquery(self):
        sql = (
            f"SELECT sub.category, sub.avg_rev FROM ("
            f"  SELECT category, AVG(revenue) AS avg_rev FROM {ALLOWED_TABLE} GROUP BY category"
            f") AS sub WHERE sub.avg_rev > 50"
        )
        validated = validate_sql(sql, ALLOWED_TABLE)
        assert ALLOWED_TABLE in validated
        assert "LIMIT 500" in validated

    def test_limit_above_max_is_clamped(self):
        sql = f"SELECT * FROM {ALLOWED_TABLE} LIMIT 5000"
        validated = validate_sql(sql, ALLOWED_TABLE, max_limit=500)
        assert "LIMIT 500" in validated
        assert "5000" not in validated

    def test_custom_max_limit_respected(self):
        sql = f"SELECT * FROM {ALLOWED_TABLE} LIMIT 250"
        validated = validate_sql(sql, ALLOWED_TABLE, max_limit=100)
        assert "LIMIT 100" in validated


class TestBlockedQueries:
    @pytest.mark.parametrize(
        "bad_sql",
        [
            "",
            "   ",
            f"DELETE FROM {ALLOWED_TABLE}",
            f"DROP TABLE {ALLOWED_TABLE}",
            f"UPDATE {ALLOWED_TABLE} SET revenue = 0",
            f"INSERT INTO {ALLOWED_TABLE} (order_id) VALUES (999)",
            f"ALTER TABLE {ALLOWED_TABLE} ADD COLUMN hack TEXT",
            "CREATE TABLE evil (id INT)",
            f"REPLACE INTO {ALLOWED_TABLE} VALUES (1, 2)",
            f"TRUNCATE TABLE {ALLOWED_TABLE}",
            f"PRAGMA table_info({ALLOWED_TABLE})",
            "ATTACH DATABASE 'secret.db' AS secret",
            "DETACH DATABASE secret",
            "BEGIN TRANSACTION",
            "COMMIT",
            f"SELECT * FROM {ALLOWED_TABLE}; DROP TABLE {ALLOWED_TABLE};",
            f"SELECT * FROM {ALLOWED_TABLE}; SELECT * FROM {ALLOWED_TABLE};",
        ],
    )
    def test_blocks_empty_mutating_admin_and_multi_statements(self, bad_sql: str):
        with pytest.raises(SQLValidationError):
            validate_sql(bad_sql, ALLOWED_TABLE)

    @pytest.mark.parametrize(
        "unauthorized_sql",
        [
            "SELECT * FROM datasets",
            "SELECT * FROM sqlite_master",
            f"SELECT a.* FROM {ALLOWED_TABLE} a JOIN datasets d ON a.id = d.id",
            f"SELECT * FROM {ALLOWED_TABLE} WHERE id IN (SELECT id FROM other_table)",
            "WITH bad_cte AS (SELECT * FROM secret_table) SELECT * FROM bad_cte",
            f"WITH {ALLOWED_TABLE} AS (SELECT * FROM secret_table) SELECT * FROM {ALLOWED_TABLE}",
            (
                f"WITH safe_cte AS (SELECT * FROM {ALLOWED_TABLE}) "
                "SELECT * FROM safe_cte UNION ALL SELECT * FROM other_table"
            ),
            # Inner CTE scope must not leak or hide unauthorized table in sibling subquery
            (
                f"SELECT * FROM (WITH inner_cte AS (SELECT * FROM {ALLOWED_TABLE}) SELECT * FROM inner_cte) a "
                "JOIN inner_cte b ON 1=1"
            ),
        ],
    )
    def test_blocks_unauthorized_tables_and_cte_bypass(self, unauthorized_sql: str):
        with pytest.raises(SQLValidationError):
            validate_sql(unauthorized_sql, ALLOWED_TABLE)

    @pytest.mark.parametrize(
        "schema_sql",
        [
            f"SELECT * FROM main.{ALLOWED_TABLE}",
            f"SELECT * FROM temp.{ALLOWED_TABLE}",
            "SELECT * FROM external_db.orders",
            "SELECT * FROM catalog_a.schema_b.orders",
        ],
    )
    def test_blocks_schema_qualified_and_external_db_refs(self, schema_sql: str):
        with pytest.raises(SQLValidationError):
            validate_sql(schema_sql, ALLOWED_TABLE)

    @pytest.mark.parametrize(
        "write_construct_sql",
        [
            f"SELECT * INTO backup_table FROM {ALLOWED_TABLE}",
            f"WITH c AS (SELECT * FROM {ALLOWED_TABLE}) DELETE FROM {ALLOWED_TABLE}",
            f"WITH c AS (SELECT * FROM {ALLOWED_TABLE}) INSERT INTO {ALLOWED_TABLE} SELECT * FROM c",
        ],
    )
    def test_blocks_select_into_and_cte_write_constructs(self, write_construct_sql: str):
        with pytest.raises(SQLValidationError):
            validate_sql(write_construct_sql, ALLOWED_TABLE)

    @pytest.mark.parametrize(
        "tvf_or_dangerous_fn_sql",
        [
            f"SELECT * FROM pragma_table_info('{ALLOWED_TABLE}')",
            "SELECT * FROM generate_series(1, 1000)",
            "SELECT * FROM json_each('[1, 2, 3]')",
            f"SELECT load_extension('malicious.dll') FROM {ALLOWED_TABLE}",
            f"SELECT readfile('/etc/passwd') FROM {ALLOWED_TABLE}",
            f"SELECT randomblob(100000000) FROM {ALLOWED_TABLE}",
        ],
    )
    def test_blocks_unsafe_table_valued_and_extension_functions(self, tvf_or_dangerous_fn_sql: str):
        with pytest.raises(SQLValidationError):
            validate_sql(tvf_or_dangerous_fn_sql, ALLOWED_TABLE)

    @pytest.mark.parametrize(
        "malformed_or_limit_sql",
        [
            "SELECT * FROM (",
            "SELEC * FROM ds_retail_ab12cd34",
            "SELECT FROM",
            f"SELECT * FROM {ALLOWED_TABLE} LIMIT -1",
            f"SELECT * FROM {ALLOWED_TABLE} LIMIT 0",
            f"SELECT * FROM {ALLOWED_TABLE} LIMIT (SELECT 999999)",
        ],
    )
    def test_blocks_malformed_sql_and_invalid_limits(self, malformed_or_limit_sql: str):
        with pytest.raises(SQLValidationError):
            validate_sql(malformed_or_limit_sql, ALLOWED_TABLE)

    def test_rejects_invalid_allowed_table_argument(self):
        with pytest.raises(SQLValidationError):
            validate_sql("SELECT * FROM sqlite_master", "sqlite_master")
        with pytest.raises(SQLValidationError):
            validate_sql("SELECT * FROM foo", "bad;table")
