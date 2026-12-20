"""CPU-only profile propagation with isolated storage and mocked worker transport."""
import copy
import hashlib
import json
from unittest.mock import Mock

import pytest
from pydantic import ValidationError

from src.config import settings
from src.schemas.base_models import DEFAULT_BASE_MODEL
from src.schemas.training import RunFinetuningRequest
from src.services.training_runner import TrainingRunnerService as Runner


def metadata(mode="DRY_RUN"):
    return {
        "schema_version": "1.0.0", "profile_status": "AVAILABLE",
        "experiment_profile": {"schema_version": "1.0.0", "sha256": "a" * 64, "profile": {
            "id": "isolated-profile", "version": "1", "status": "ACTIVE", "targetRole": "backend_developer",
            "experienceLevel": "Entry", "language": "en", "competencyCategories": ["api"], "questionCategories": ["technical"],
            "rubricVersion": "fixture-rubric", "trainingObjective": "Fixture tuning", "evaluationObjective": "Fixture holdout",
            "eligibilityRules": {"syntheticOnly": True, "datasetTypes": ["interview_question"]},
        }},
        "dataset": None, "model": {"id": DEFAULT_BASE_MODEL}, "seed": 42,
        "execution_mode": mode, "effective_configuration_status": "AWAITING_WORKER",
    }


def test_dry_run_preserves_profile_without_worker_or_metrics(monkeypatch):
    submit = Mock(side_effect=AssertionError("Dry run must never submit a worker job"))
    monkeypatch.setattr(Runner, "_submit_to_gpu_worker", submit)
    identity = metadata()
    result = Runner.execute_finetuning(RunFinetuningRequest(job_id="fixture-profile", experiment_metadata=identity))
    assert result.final_metrics["experiment_metadata"] == identity
    assert result.final_metrics["trained"] is False
    assert result.checkpoint_uri is None and result.training_steps == []
    submit.assert_not_called()
    identity["experiment_profile"]["profile"]["language"] = "mixed"
    assert RunFinetuningRequest(job_id="bilingual-fixture", experiment_metadata=identity).experiment_metadata == identity


@pytest.mark.parametrize("authorized", [False, True])
def test_profiled_dry_run_http_contract(authorized):
    from fastapi.testclient import TestClient
    from src.main import app
    headers = {"x-internal-service-key": settings.internal_service_key} if authorized else {}
    response = TestClient(app).post("/internal/v1/training/run-finetuning",
        json={"job_id": "fixture-http", "experiment_metadata": metadata()}, headers=headers)
    assert response.status_code == (200 if authorized else 401)
    if authorized:
        body = response.json()
        assert body["checkpoint_uri"] is None
        assert body["final_metrics"]["experiment_metadata"] == metadata()
        assert body["final_metrics"]["trained"] is False


@pytest.mark.parametrize("change", ["model", "mode", "seed", "availability", "secret", "profile-secret"])
def test_metadata_validation_fails_closed(change):
    identity = metadata()
    if change == "model":
        identity["model"]["id"] = "unknown/model"
    elif change == "mode":
        identity["execution_mode"] = "REAL_TRAINING"
    elif change == "seed":
        identity["seed"] = 17
    elif change == "availability":
        identity["profile_status"] = "UNAVAILABLE"
    elif change == "secret":
        identity["api_key"] = "fixture-only"
    else:
        identity["experiment_profile"]["profile"]["api_key"] = "fixture-only"
    with pytest.raises(ValidationError):
        RunFinetuningRequest(job_id="invalid", experiment_metadata=identity)


def frozen_fixture(monkeypatch, mismatch=False):
    identity = metadata("REAL_TRAINING")
    train = [{"messages": [{"role": "user", "content": "Fixture question"}, {"role": "assistant", "content": "Fixture answer"}]}]
    validation = [{"messages": [{"role": "user", "content": "Held-out fixture question"}, {"role": "assistant", "content": "Held-out fixture answer"}]}]
    files, splits = {}, {}
    for name, records in [("train", train), ("val", validation)]:
        path = f"dataset-exports/fixture/splits/{name}.jsonl"
        raw = json.dumps(records[0]).encode()
        files[path] = raw
        splits[name] = {"storage_path": path, "record_count": 1, "sha256": hashlib.sha256(raw).hexdigest()}
    manifest = {"dataset_id": "fixture", "dataset_version": "v1", "freeze_status": "FROZEN", "splits": splits,
                "experiment_profile": copy.deepcopy(identity["experiment_profile"])}
    if mismatch:
        manifest["experiment_profile"]["profile"]["rubricVersion"] = "another-fixture"
    raw = json.dumps(manifest).encode()
    files["dataset-exports/fixture/manifest.json"] = raw
    monkeypatch.setattr(Runner, "_download_dataset_from_minio", lambda path: files[path])
    req = RunFinetuningRequest(job_id="fixture", execution_mode="REAL_TRAINING", dataset_id="fixture",
        dataset_manifest_url="dataset-exports/fixture/manifest.json", dataset_manifest_sha256=hashlib.sha256(raw).hexdigest(),
        experiment_metadata=identity)
    return req, files


def test_frozen_profile_mismatch_rejects_before_worker_submission(monkeypatch):
    req, _ = frozen_fixture(monkeypatch, mismatch=True)
    with pytest.raises(ValueError, match="profile mismatch"):
        Runner._load_frozen_training_data(req)


def test_profile_requires_pinned_dataset_manifest(monkeypatch):
    req, _ = frozen_fixture(monkeypatch)
    req.dataset_manifest_sha256 = None
    with pytest.raises(ValueError, match="pinned dataset manifest"):
        Runner._load_frozen_training_data(req)


def test_frozen_profile_and_separate_validation_reach_mocked_worker(monkeypatch):
    req, _ = frozen_fixture(monkeypatch)
    monkeypatch.setattr(settings, "gpu_training_worker_url", "https://fixture-worker.invalid")
    calls = []
    class Response:
        def __enter__(self): return self
        def __exit__(self, *args): return False
        def read(self): return json.dumps({"provider_job_id": "fixture", "status": "RUNNING"}).encode()
    def transport(request, **kwargs):
        calls.append(json.loads(request.data))
        assert request.headers["X-internal-service-key"] == settings.gpu_training_worker_token
        return Response()
    monkeypatch.setattr("urllib.request.urlopen", transport)
    result = Runner.execute_finetuning(req)
    assert result.final_metrics["provider_job_id"] == "fixture"
    assert calls[0]["experiment_metadata"] == req.experiment_metadata
    assert len(calls[0]["eval_records"]) == 1
    assert calls[0]["dataset_identity"]["manifest_sha256"] == req.dataset_manifest_sha256
    assert calls[0]["dataset_records"] != calls[0]["eval_records"]
    assert result.checkpoint_uri is None
