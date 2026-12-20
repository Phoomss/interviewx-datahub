"""Offline Stage 3B boundary and frozen-split contracts."""
import hashlib
import importlib
import json
import socket
from types import SimpleNamespace
from unittest.mock import Mock

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from src.config import settings
from src.schemas.training import RunFinetuningRequest
from src.schemas.interview_datasets import DraftInterviewItemRequest
from src.schemas.quality import LanguageValidationRequest
from src.services.training_runner import TrainingRunnerService as Runner


# This executes during collection, before autouse fixtures.
with pytest.raises(RuntimeError, match='Offline tests prohibit'):
    socket.create_connection(('offline.invalid', 443))


@pytest.mark.parametrize('name', ['authentic', 'interview_datasets', 'interview_evaluation', 'parser', 'quality', 'rag_grounding', 'synthetic', 'training'])
@pytest.mark.parametrize('configured,supplied,worker,expected', [
    ('', '', 'worker-test-only', 401), ('   ', '   ', 'worker-test-only', 401),
    ('internal-test-only', '', 'worker-test-only', 401),
    ('internal-test-only', 'bad', 'worker-test-only', 401),
    ('internal-test-only', 'invalid-\u00e9', 'worker-test-only', 401),
    ('internal-test-only', 'worker-test-only', 'worker-test-only', 401),
    ('same-test-only', 'same-test-only', 'same-test-only', 401),
    ('internal-test-only', 'internal-test-only', 'worker-test-only', 200),
])
def test_router_credentials(monkeypatch, name, configured, supplied, worker, expected):
    module = importlib.import_module('src.routers.' + name)
    verify = getattr(module, 'verify_internal_key', None) or module._verify_internal_key
    monkeypatch.setattr(settings, 'internal_service_key', configured)
    monkeypatch.setattr(settings, 'gpu_training_worker_token', worker)
    if expected == 401:
        with pytest.raises(HTTPException) as error:
            verify(supplied)
        assert error.value.status_code == 401
    else:
        assert verify(supplied) is None


def test_missing_http_credential_is_401():
    from src.main import app
    response = TestClient(app).get('/internal/v1/training/providers')
    assert response.status_code == 401


@pytest.mark.parametrize('text,expected', [
    ('Explain database indexing and why it improves lookup performance.', 200),
    ('ข้อความภาษาไทยสำหรับการทดสอบความสอดคล้องของภาษา', 422),
])
def test_draft_validator_request_and_http_outcome(monkeypatch, text, expected):
    from src.routers import interview_datasets as route
    gateway = Mock()
    gateway.has_configured_provider.return_value = True
    gateway.invoke_json.return_value = SimpleNamespace(
        parsed_json={'question_text': text, 'expected_concepts': ['indexing']},
        latency_ms=0, pii_redactions_applied=0, provider='offline', model_name='offline-test', prompt_version='test', prompt_hash='test',
        usage=SimpleNamespace(prompt_tokens=0, completion_tokens=0, total_tokens=0, estimated_usd=0, latency_ms=0))
    monkeypatch.setattr(route.LlmProviderGateway, 'from_settings', lambda: gateway)
    original = route.LanguageConsistencyValidator.validate_text
    calls = []
    def validate(req):
        assert isinstance(req, LanguageValidationRequest)
        calls.append(req)
        return original(req)
    monkeypatch.setattr(route.LanguageConsistencyValidator, 'validate_text', validate)
    from src.main import app
    response = TestClient(app).post('/internal/v1/interview-datasets/draft-item',
        json=DraftInterviewItemRequest(target_family='DS03_QUESTION_BANK', locale='en').model_dump(mode='json'),
        headers={'x-internal-service-key': settings.internal_service_key})
    assert response.status_code == expected, response.text
    assert len(calls) == 1


def split_fixture(monkeypatch, train=None, validation=None):
    train = train if train is not None else [{'messages': [{'role': 'user', 'content': 'Question A'}, {'role': 'assistant', 'content': 'Answer A'}]}]
    validation = validation if validation is not None else [{'messages': [{'role': 'user', 'content': 'Question B'}, {'role': 'assistant', 'content': 'Answer B'}]}]
    files = {}
    splits = {}
    for name, records in [('train', train), ('val', validation)]:
        raw = '\n'.join(json.dumps(record) for record in records).encode()
        path = f'dataset-exports/frozen/splits/{name}.jsonl'
        files[path] = raw
        splits[name] = {'storage_path': path, 'sha256': hashlib.sha256(raw).hexdigest(), 'record_count': len(records)}
    manifest = {'dataset_id': 'frozen', 'dataset_version': 'v1', 'splits': splits}
    files['dataset-exports/frozen/manifest.json'] = json.dumps(manifest).encode()
    reads = []
    def download(path):
        reads.append(path)
        return files[path]
    monkeypatch.setattr(Runner, '_download_dataset_from_minio', download)
    req = RunFinetuningRequest(job_id='test', execution_mode='REAL_TRAINING', dataset_manifest_url='dataset-exports/frozen/manifest.json')
    return req, files, manifest, reads


def test_frozen_splits_never_read_aggregate_or_test(monkeypatch):
    req, files, manifest, reads = split_fixture(monkeypatch)
    raw, evaluation, identity = Runner._load_frozen_training_data(req)
    assert b'Question A' in raw and evaluation[0]['messages'][0]['content'] == 'Question B'
    assert identity['dataset_id'] == 'frozen'
    assert len(reads) == 3 and not any('/test.' in p for p in reads)


@pytest.mark.parametrize('failure', ['hash', 'count', 'path', 'missing-val', 'empty-splits', 'other-export'])
def test_corrupt_frozen_manifest_fails_closed(monkeypatch, failure):
    req, files, manifest, reads = split_fixture(monkeypatch)
    if failure == 'hash': manifest['splits']['train']['sha256'] = '0' * 64
    elif failure == 'count': manifest['splits']['train']['record_count'] = 2
    elif failure == 'path': manifest['splits']['train']['storage_path'] = 'dataset-exports/frozen/splits/test.jsonl'
    elif failure == 'empty-splits': manifest['splits'] = {}
    elif failure == 'other-export': manifest['splits']['train']['storage_path'] = 'dataset-exports/other/splits/train.jsonl'
    else: del manifest['splits']['val']
    files[req.dataset_manifest_url] = json.dumps(manifest).encode()
    with pytest.raises(ValueError): Runner._load_frozen_training_data(req)


def test_empty_train_rejected_and_empty_validation_warned(monkeypatch):
    req, *_ = split_fixture(monkeypatch, train=[])
    with pytest.raises(ValueError, match='empty'): Runner._load_frozen_training_data(req)
    req, *_ = split_fixture(monkeypatch, validation=[])
    _, evaluation, identity = Runner._load_frozen_training_data(req)
    assert not evaluation and 'empty' in identity['split_warning']


def test_cross_split_leakage_rejected(monkeypatch):
    record = [{'messages': [{'role': 'user', 'content': 'Identical'}, {'role': 'assistant', 'content': 'Identical answer'}]}]
    req, *_ = split_fixture(monkeypatch, train=record, validation=record)
    with pytest.raises(ValueError, match='leakage'): Runner._load_frozen_training_data(req)


def test_legacy_exports_report_the_missing_validation_split(monkeypatch):
    raw = b'{"messages":[{"role":"user","content":"Q"},{"role":"assistant","content":"A"}]}'
    monkeypatch.setattr(Runner, '_download_dataset_from_minio', lambda path: raw)
    req = RunFinetuningRequest(job_id='legacy', dataset_storage_path='dataset-exports/legacy.jsonl')
    loaded, evaluation, identity = Runner._load_frozen_training_data(req)
    assert loaded == raw and not evaluation and 'Legacy export' in identity['split_warning']


def test_revisions_and_validation_reach_the_worker_without_credentials(monkeypatch):
    import urllib.request
    from src.schemas.base_models import MODEL_COMPATIBILITY_REGISTRY, CLOUD_MODEL_VERIFICATION
    assert set(MODEL_COMPATIBILITY_REGISTRY) == set(Runner.get_providers_status().supported_models[i]['id'] for i in range(7, 12))
    assert set(CLOUD_MODEL_VERIFICATION.values()) == {'UNVERIFIED'}
    revision = 'a' * 40
    req = RunFinetuningRequest(job_id='test', model_revision=revision, tokenizer_revision=revision)
    monkeypatch.setattr(settings, 'gpu_training_worker_url', 'http://worker.invalid')
    captured = []
    class Response:
        def __enter__(self): return self
        def __exit__(self, *args): pass
        def read(self): return b'{"status":"QUEUED"}'
    def send(request, **kwargs):
        captured.append(json.loads(request.data))
        assert request.get_header('X-internal-service-key') == settings.gpu_training_worker_token
        return Response()
    monkeypatch.setattr(urllib.request, 'urlopen', send)
    records = [{'messages': [{'role': 'user', 'content': 'Question'}, {'role': 'assistant', 'content': 'Answer'}]}]
    Runner._submit_to_gpu_worker(req, json.dumps(records).encode(), Runner.generate_peft_config(req),
        {'dataset_id': 'frozen'}, [{'messages': [{'role': 'user', 'content': 'Validation'}, {'role': 'assistant', 'content': 'Evaluation'}]}])
    payload = captured[0]
    assert payload['model_revision'] == revision and payload['tokenizer_revision'] == revision
    assert len(payload['eval_records']) == 1 and payload['dataset_identity']['dataset_id'] == 'frozen'
    assert settings.gpu_training_worker_token not in json.dumps(payload)


def test_gpu_training_compatibility_rejects_unsupported_configuration():
    for changes in [{'method': 'FULL'}, {'hyperparameters': {'quantization': 'none'}}]:
        with pytest.raises(ValueError, match='QLoRA'):
            Runner.generate_peft_config(RunFinetuningRequest(job_id='invalid', **changes))


@pytest.mark.parametrize('failure', ['manifest-hash', 'identity', 'not-frozen'])
def test_frozen_export_identity_is_bound_to_the_request(monkeypatch, failure):
    req, files, manifest, _ = split_fixture(monkeypatch)
    if failure == 'manifest-hash': req.dataset_manifest_sha256 = '0' * 64
    elif failure == 'identity': req.dataset_id = 'different-export'
    else:
        manifest['freeze_status'] = 'DRAFT'
        files[req.dataset_manifest_url] = json.dumps(manifest).encode()
    with pytest.raises(ValueError): Runner._load_frozen_training_data(req)
