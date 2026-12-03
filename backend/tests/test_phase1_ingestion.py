"""Phase 1 tests for Dual-SQLite isolation, ingestion validation, and API routes."""

from pathlib import Path
import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.db.analytics_db import init_analytics_db
from app.db.metadata_db import init_metadata_db
from app.main import app


@pytest.fixture(autouse=True)
def isolated_dbs(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    """Route metadata and analytics DBs to temporary test files."""
    meta_path = tmp_path / "test_metadata.db"
    analytics_path = tmp_path / "test_analytics.db"
    monkeypatch.setattr(settings, "metadata_db_path", meta_path)
    monkeypatch.setattr(settings, "analytics_db_path", analytics_path)
    init_metadata_db(meta_path)
    init_analytics_db(analytics_path)
    yield


def test_health_endpoint():
    with TestClient(app) as client:
        resp = client.get("/api/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["phase"] == "phase_1_data_layer"
    assert "retail" in body["supported_industries"]


def test_upload_profile_and_delete_csv():
    csv_bytes = (
        b"Order ID,Order Amount ($),Category,Select\n"
        b"1001,\"$1,250.50\",Electronics,A\n"
        b"1002,$450.00,Apparel,\n"
        b"1003,$300.00,Electronics,B\n"
    )
    with TestClient(app) as client:
        upload_resp = client.post(
            "/api/datasets/upload",
            data={"industry_id": "retail", "display_name": "Retail Smoke Test"},
            files={"file": ("retail_smoke.csv", csv_bytes, "text/csv")},
        )
        assert upload_resp.status_code == 201
        profile = upload_resp.json()
        dataset_id = profile["id"]

        col_names = [col["name"] for col in profile["columns"]]
        assert col_names == ["order_id", "order_amount", "category", "select_col"]
        # Currency cleaning should infer REAL for order_amount
        amount_col = next(c for c in profile["columns"] if c["name"] == "order_amount")
        assert amount_col["sql_type"] == "REAL"
        assert profile["quality"]["row_count"] == 3
        assert len(profile["preview_rows"]) == 3

        list_resp = client.get("/api/datasets", params={"industry_id": "retail"})
        assert list_resp.status_code == 200
        assert len(list_resp.json()) == 1

        prof_resp = client.get(f"/api/datasets/{dataset_id}/profile")
        assert prof_resp.status_code == 200
        assert prof_resp.json()["display_name"] == "Retail Smoke Test"

        del_resp = client.delete(f"/api/datasets/{dataset_id}")
        assert del_resp.status_code == 200
        assert del_resp.json()["deleted"] is True

        missing_resp = client.get(f"/api/datasets/{dataset_id}/profile")
        assert missing_resp.status_code == 404


def test_reject_unsupported_file_and_empty_csv():
    with TestClient(app) as client:
        bad_ext = client.post(
            "/api/datasets/upload",
            data={"industry_id": "retail"},
            files={"file": ("notes.txt", b"hello", "text/plain")},
        )
        assert bad_ext.status_code == 400
        assert "Unsupported file type" in bad_ext.json()["detail"]

        empty_csv = client.post(
            "/api/datasets/upload",
            data={"industry_id": "manufacturing"},
            files={"file": ("empty.csv", b"col_a,col_b\n", "text/csv")},
        )
        assert empty_csv.status_code == 400
        assert "no usable rows" in empty_csv.json()["detail"]
