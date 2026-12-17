"""Tests for industry JSON configurations, loader validation, and sample dataset integration."""

import json
from pathlib import Path
import pandas as pd
import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.db.analytics_db import init_analytics_db
from app.db.metadata_db import init_metadata_db
from app.industries.loader import (
    INDUSTRIES_DIR,
    SAMPLE_DATA_DIR,
    IndustryConfigError,
    get_industry_config,
    list_industries,
    load_sample_dataset,
)
from app.main import app
from app.services.sql_guard import validate_sql


EXPECTED_INDUSTRIES = ("retail", "manufacturing", "healthcare", "banking")

REQUIRED_KEYS = (
    "industry_id",
    "display_name",
    "description",
    "table_name",
    "sample_file",
    "column_mappings",
    "data_types",
    "business_glossary",
    "kpis",
    "suggested_questions",
    "recommended_charts",
    "fallback_sql_templates",
)


@pytest.fixture()
def isolated_dbs(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    """Route metadata and analytics DBs to temporary test files."""
    meta_path = tmp_path / "test_metadata.db"
    analytics_path = tmp_path / "test_analytics.db"
    monkeypatch.setattr(settings, "metadata_db_path", meta_path)
    monkeypatch.setattr(settings, "analytics_db_path", analytics_path)
    init_metadata_db(meta_path)
    init_analytics_db(analytics_path)
    yield


def test_all_four_industry_configs_load_with_required_fields():
    configs = list_industries()
    assert [c["industry_id"] for c in configs] == list(EXPECTED_INDUSTRIES)

    for cfg in configs:
        for key in REQUIRED_KEYS:
            assert key in cfg, f"Missing '{key}' in {cfg.get('industry_id')}"
        assert set(cfg["column_mappings"].keys()) == set(cfg["data_types"].keys())
        assert len(cfg["kpis"]) >= 3
        assert len(cfg["suggested_questions"]) >= 3
        assert len(cfg["recommended_charts"]) >= 2
        assert len(cfg["fallback_sql_templates"]) >= 2


@pytest.mark.parametrize("industry_id", EXPECTED_INDUSTRIES)
def test_sample_csv_matches_config_columns_and_quality(industry_id: str):
    cfg = get_industry_config(industry_id)
    csv_path = SAMPLE_DATA_DIR / cfg["sample_file"]
    assert csv_path.exists(), f"Missing sample CSV: {csv_path}"

    df = pd.read_csv(csv_path)
    assert 100 <= len(df) <= 200
    assert list(df.columns) == list(cfg["column_mappings"].keys())
    assert df.duplicated().sum() == 0
    # Ensure no constant columns
    for col in df.columns:
        assert df[col].nunique(dropna=True) >= 2, f"Constant column '{col}' in {industry_id}"


@pytest.mark.parametrize("industry_id", EXPECTED_INDUSTRIES)
def test_configured_sql_templates_and_kpis_pass_sql_guard(industry_id: str):
    cfg = get_industry_config(industry_id)
    table_name = cfg["table_name"]

    for kpi in cfg["kpis"]:
        validated = validate_sql(kpi["sql"], table_name)
        assert table_name in validated

    for tmpl in cfg["fallback_sql_templates"]:
        validated = validate_sql(tmpl["sql"], table_name)
        assert table_name in validated


def test_loader_rejects_invalid_and_missing_configs(tmp_path: Path):
    with pytest.raises(IndustryConfigError, match="Unknown industry"):
        get_industry_config("aerospace")

    with pytest.raises(IndustryConfigError, match="non-empty string"):
        get_industry_config("   ")

    # Missing JSON file in custom directory
    with pytest.raises(IndustryConfigError, match="not found"):
        get_industry_config("retail", industries_dir=tmp_path)

    # Malformed JSON
    (tmp_path / "retail.json").write_text("{bad json", encoding="utf-8")
    with pytest.raises(IndustryConfigError, match="Malformed JSON"):
        get_industry_config("retail", industries_dir=tmp_path)

    # Missing required fields
    (tmp_path / "retail.json").write_text(json.dumps({"industry_id": "retail"}), encoding="utf-8")
    with pytest.raises(IndustryConfigError, match="missing required fields"):
        get_industry_config("retail", industries_dir=tmp_path)


@pytest.mark.parametrize("industry_id", EXPECTED_INDUSTRIES)
def test_sample_dataset_loads_through_phase1_pipeline_and_api(
    isolated_dbs, industry_id: str
):
    cfg = get_industry_config(industry_id)
    profile = load_sample_dataset(industry_id)

    assert profile["industry_id"] == industry_id
    assert profile["table_name"] == cfg["table_name"]
    assert profile["is_sample"] is True
    assert 100 <= profile["row_count"] <= 200
    assert [c["name"] for c in profile["columns"]] == list(cfg["column_mappings"].keys())
    assert len(profile["preview_rows"]) == 20

    # Verify API endpoints and idempotent reload
    with TestClient(app) as client:
        list_resp = client.get("/api/industries")
        assert list_resp.status_code == 200
        assert len(list_resp.json()) == 4

        load_resp = client.post(f"/api/industries/{industry_id}/load-sample")
        assert load_resp.status_code == 200
        body = load_resp.json()
        assert body["id"] == profile["id"]
        assert body["table_name"] == cfg["table_name"]

        prof_resp = client.get(f"/api/datasets/{body['id']}/profile")
        assert prof_resp.status_code == 200
        assert prof_resp.json()["row_count"] == profile["row_count"]
