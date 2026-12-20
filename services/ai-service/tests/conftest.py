"""Offline test boundary: no dotenv credentials and no outbound sockets."""
import os
import socket
import threading
from unittest.mock import patch

import pytest
from pydantic_settings.sources import DotEnvSettingsSource

# Apply before test-module imports, including module-level settings snapshots.
_DOTENV = patch.object(DotEnvSettingsSource, "__call__", lambda self: {})
_DOTENV.start()
for name in ("GEMINI_API_KEY", "OPENAI_API_KEY", "GPU_TRAINING_WORKER_URL", "LLM_API_KEY"):
    os.environ[name] = ""
os.environ["INTERNAL_SERVICE_KEY"] = "stage3b-internal-test-only"
os.environ["GPU_TRAINING_WORKER_TOKEN"] = "stage3b-worker-test-only"


_PAIR_CONTEXT = threading.local()
_CONNECT = socket.socket.connect
_CONNECT_EX = socket.socket.connect_ex
_SOCKETPAIR = socket.socketpair


def _socketpair(*args, **kwargs):
    # Windows asyncio uses socketpair internally; this is not an outbound client.
    _PAIR_CONTEXT.active = True
    try:
        return _SOCKETPAIR(*args, **kwargs)
    finally:
        _PAIR_CONTEXT.active = False


def _connect(sock, address):
    if getattr(_PAIR_CONTEXT, "active", False):
        return _CONNECT(sock, address)
    return _deny_network()


def _connect_ex(sock, address):
    if getattr(_PAIR_CONTEXT, "active", False):
        return _CONNECT_EX(sock, address)
    return _deny_network()


def _deny_network(*args, **kwargs):
    raise RuntimeError("Offline tests prohibit outbound socket connections")


# Install before pytest imports test modules; fixtures alone miss collection.
socket.socket.connect = _connect
socket.socket.connect_ex = _connect_ex
socket.create_connection = _deny_network
socket.socketpair = _socketpair


@pytest.fixture(autouse=True)
def offline_network(monkeypatch):
    monkeypatch.setattr(socket.socket, "connect", _connect)
    monkeypatch.setattr(socket.socket, "connect_ex", _connect_ex)
    monkeypatch.setattr(socket, "create_connection", _deny_network)
    monkeypatch.setattr(socket, "socketpair", _socketpair)
