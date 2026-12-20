"""Explicit offline test plugin: -p stage3a_offline, PYTHONPATH=tests;.

Disables dotenv before application imports and denies real network sockets.
Only Stage 3A verification uses this plugin; broader test policy is Stage 3B.
"""
import os
import socket
import threading
from pathlib import Path

from pydantic_settings.sources import DotEnvSettingsSource


_local = threading.local()
_connect = socket.socket.connect
_socketpair = socket.socketpair


def _deny_network(sock, address):
    # Windows implements socketpair with a loopback connection for asyncio's
    # private wake-up pipe. Permit that operation only, never client traffic.
    if getattr(_local, 'socketpair', False):
        return _connect(sock, address)
    raise AssertionError('Stage 3A offline verification forbids network connections')


def _private_socketpair(*args, **kwargs):
    _local.socketpair = True
    try:
        return _socketpair(*args, **kwargs)
    finally:
        _local.socketpair = False


def pytest_configure(config):
    DotEnvSettingsSource.__call__ = lambda self: {}
    for name in ('GEMINI_API_KEY', 'OPENAI_API_KEY', 'GPU_TRAINING_WORKER_URL'):
        os.environ[name] = ''
    os.environ['INTERNAL_SERVICE_KEY'] = 'stage3a-offline-internal-fixture'
    os.environ['GPU_TRAINING_WORKER_TOKEN'] = 'stage3a-offline-worker-fixture'
    os.environ['LLM_BASE_URL'] = 'http://offline.invalid/v1'
    os.environ['LLM_API_KEY'] = 'offline-fixture'
    socket.socket.connect = _deny_network
    socket.socket.connect_ex = _deny_network
    socket.socketpair = _private_socketpair


def pytest_collection_modifyitems(items):
    # Optional read-only corpus location for an isolated worktree where raw
    # datasets are intentionally absent. Tests keep their in-memory S3 adapter.
    raw_root = os.environ.get('STAGE3A_AUTHENTIC_RAW_ROOT')
    if raw_root:
        path = Path(raw_root).resolve(strict=True)
        for item in items:
            if item.module.__name__.endswith('test_authentic_pipeline_m3'):
                item.module.RAW_ROOT = path
