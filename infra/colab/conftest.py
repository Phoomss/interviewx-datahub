"""Colab CPU tests use explicit worker credentials and deny outbound sockets."""
import socket
import threading
import pytest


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


@pytest.fixture(autouse=True)
def isolated_worker(monkeypatch, request):
    worker = getattr(request.module, "worker", None)
    if worker is not None:
        monkeypatch.setattr(worker, "GPU_TRAINING_WORKER_TOKEN", "stage3b-colab-test-only")
    monkeypatch.setattr(socket.socket, "connect", _connect)
    monkeypatch.setattr(socket.socket, "connect_ex", _connect_ex)
    monkeypatch.setattr(socket, "create_connection", _deny_network)
    monkeypatch.setattr(socket, "socketpair", _socketpair)
