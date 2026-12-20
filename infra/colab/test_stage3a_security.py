"""Stage 3A CPU-only worker auth and canonical containment tests."""
import ast
import importlib.util
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).parent
spec = importlib.util.spec_from_file_location('stage3a_worker', ROOT / 'gpu_training_worker.py')
worker = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = worker
spec.loader.exec_module(worker)


@pytest.fixture
def client(monkeypatch, tmp_path):
    monkeypatch.setattr(worker, 'GPU_TRAINING_WORKER_TOKEN', 'dedicated-offline-fixture')
    monkeypatch.setattr(worker, 'OUTPUT_DIR', tmp_path / 'outputs')
    worker.OUTPUT_DIR.mkdir()
    monkeypatch.setattr(worker, '_load_training_runtime', lambda: pytest.fail('GPU runtime must not load'))
    return TestClient(worker.app)


@pytest.mark.parametrize('uri', ['gpu-worker://../escape', 'gpu-worker:///tmp/escape', '/tmp/escape', 'file:///tmp/escape'])
def test_evaluate_rejects_traversal_before_gpu_load(client, uri):
    result = client.post('/v1/evaluate', headers={'x-internal-service-key': 'dedicated-offline-fixture'},
                         json={'model_checkpoint_uri': uri})
    assert result.status_code == 422


def test_evaluate_rejects_symlink_escape(client, tmp_path):
    outside = tmp_path / 'outside'
    outside.mkdir()
    link = worker.OUTPUT_DIR / 'linked'
    try:
        link.symlink_to(outside, target_is_directory=True)
    except OSError:
        # Windows junctions exercise the same canonical containment boundary
        # without requiring the symbolic-link privilege.
        import _winapi
        _winapi.CreateJunction(str(outside), str(link))
    result = client.post('/v1/evaluate', headers={'x-internal-service-key': 'dedicated-offline-fixture'},
                         json={'model_checkpoint_uri': f'gpu-worker://{link}'})
    assert result.status_code == 422


def test_in_bounds_missing_checkpoint_preserves_fail_closed_contract(client):
    result = client.post('/v1/evaluate', headers={'x-internal-service-key': 'dedicated-offline-fixture'},
                         json={'model_checkpoint_uri': f'gpu-worker://{worker.OUTPUT_DIR / "missing"}'})
    assert result.status_code == 200
    assert result.json()['execution_mode'] == 'NOT_EVALUATED'
    assert result.json()['overall_quality_pass'] is False


@pytest.mark.parametrize('token', ['backend-internal-offline-fixture', 'wrong', ''])
def test_internal_key_does_not_authenticate_worker(client, token):
    result = client.get('/v1/jobs/offline', headers={'x-internal-service-key': token})
    assert result.status_code == 401


def test_valid_worker_token_and_missing_config(client, monkeypatch):
    headers = {'x-internal-service-key': 'dedicated-offline-fixture'}
    assert client.get('/v1/jobs/offline', headers=headers).status_code == 404
    monkeypatch.setattr(worker, 'GPU_TRAINING_WORKER_TOKEN', '')
    assert client.get('/v1/jobs/offline', headers=headers).status_code == 401


def test_colab_config_has_no_literal_ngrok_credential():
    source = (ROOT / 'interviewx_gpu_training_worker.py').read_text(encoding='utf-8')
    tree = ast.parse('\n'.join(line for line in source.splitlines()
                              if line.startswith('os.environ["NGROK_AUTHTOKEN"]')))
    assignments = [node for node in ast.walk(tree) if isinstance(node, ast.Assign)
                   and any(isinstance(target, ast.Subscript) and isinstance(target.slice, ast.Constant)
                           and target.slice.value == 'NGROK_AUTHTOKEN' for target in node.targets)]
    assert assignments
    assert all(not isinstance(node.value, ast.Constant) for node in assignments)
    notebook = json.loads((ROOT / 'InterviewX_GPU_Training_Worker.ipynb').read_text(encoding='utf-8'))
    for cell in notebook['cells']:
        if cell['cell_type'] == 'code':
            for node in ast.walk(ast.parse('\n'.join(line for line in cell['source']
                    if line.startswith('os.environ["NGROK_AUTHTOKEN"]')))):
                if isinstance(node, ast.Assign) and any(isinstance(t, ast.Subscript)
                        and isinstance(t.slice, ast.Constant) and t.slice.value == 'NGROK_AUTHTOKEN'
                        for t in node.targets):
                    assert not isinstance(node.value, ast.Constant) or node.value.value in ('', 'PASTE_YOUR_NGROK_AUTHTOKEN_HERE')


def test_compose_security_configuration_without_starting_containers():
    if not shutil.which('docker'):
        pytest.skip('Docker Compose CLI required for offline configuration validation')
    repo = ROOT.parents[1]
    env = os.environ.copy()
    for key in ('JWT_SECRET', 'PII_VAULT_MASTER_KEY', 'INTERNAL_SERVICE_KEY', 'REDIS_PASSWORD',
                'MINIO_ROOT_PASSWORD', 'POSTGRES_PASSWORD', 'LLM_API_KEY'):
        env[key] = 'stage3a-offline-config-fixture-00000000000'
    env['GPU_TRAINING_WORKER_TOKEN'] = 'stage3a-offline-worker-distinct-fixture'
    env['GEMINI_API_KEY'] = env['OPENAI_API_KEY'] = ''
    command = ['docker', 'compose', '--env-file', '.env.example', 'config', '--format', 'json']
    result = subprocess.run(command, cwd=repo, env=env, capture_output=True, text=True, check=True)
    services = json.loads(result.stdout)['services']
    assert services['redis']['environment']['REDIS_PASSWORD'] == services['backend']['environment']['REDIS_PASSWORD']
    assert '--requirepass' in ' '.join(services['redis']['command'])
    assert 'REDISCLI_AUTH' in ' '.join(services['redis']['healthcheck']['test'])
    assert 'exit 0' not in ' '.join(services['minio']['healthcheck']['test'])
    assert services['mlflow']['ports'][0]['host_ip'] == '127.0.0.1'
    assert services['ai-service']['environment']['GPU_TRAINING_WORKER_TOKEN'] == env['GPU_TRAINING_WORKER_TOKEN']
    for key in ('JWT_SECRET', 'PII_VAULT_MASTER_KEY', 'INTERNAL_SERVICE_KEY', 'REDIS_PASSWORD'):
        missing = {**env, key: ''}
        assert subprocess.run(command, cwd=repo, env=missing, capture_output=True).returncode != 0
