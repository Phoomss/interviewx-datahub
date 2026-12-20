"""Reproduce the authorized isolated smoke test without exposing credentials.

Uses only an existing redis:7-alpine image; never starts the project Compose
stack, mounts data, or connects to preserved services. Run from repo root.
"""
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import sys
import uuid

root = Path(__file__).resolve().parents[5]
evidence = Path(__file__).resolve().parent
name = 'interviewx-stage3a-redis-smoke-' + uuid.uuid4().hex[:12]
password = secrets.token_hex(32)
env = {**os.environ, 'REDIS_PASSWORD': password}


def docker(*args):
    result = subprocess.run(['docker', *args], env=env, capture_output=True, text=True, timeout=30)
    if result.returncode:
        raise RuntimeError('Isolated Redis Docker operation failed: ' + args[0])
    return result.stdout.strip()


try:
    docker('image', 'inspect', 'redis:7-alpine')
    docker('run', '--detach', '--rm', '--pull', 'never', '--name', name,
           '--publish', '127.0.0.1::6379', '--env', 'REDIS_PASSWORD',
           '--tmpfs', '/data:rw,noexec,nosuid,size=64m',
           'redis:7-alpine', 'sh', '-c',
           'exec redis-server --save "" --appendonly no --requirepass "$REDIS_PASSWORD"')
    binding = docker('port', name, '6379/tcp')
    port = binding.rsplit(':', 1)[1]
    inspected = json.loads(docker('inspect', name))[0]
    assert not any(m['Type'] in ('volume', 'bind') for m in inspected['Mounts'])
    assert '/data' in inspected['HostConfig']['Tmpfs']
    assert inspected['HostConfig']['PortBindings']['6379/tcp'][0]['HostIp'] == '127.0.0.1'
    run_env = {**os.environ, 'STAGE3A_REDIS_SMOKE_PORT': port,
               'STAGE3A_REDIS_SMOKE_PASSWORD': password, 'NODE_ENV': 'test'}
    result = subprocess.run([shutil.which('bun.cmd') or 'bun', 'test', 'src/queue/queue.service.spec.ts'],
                            cwd=root / 'apps/backend', env=run_env,
                            capture_output=True, text=True, timeout=40)
    output = result.stdout + result.stderr
    if password in output:
        raise RuntimeError('Smoke credential disclosure detected; output withheld')
    (evidence / 'redis-smoke.txt').write_text(output + '\nEXIT_CODE=' + str(result.returncode) + '\n', encoding='utf-8')
    print(output)
    if result.returncode:
        raise RuntimeError('Isolated Redis smoke test failed; see sanitized evidence')
finally:
    cleanup = subprocess.run(['docker', 'stop', name], env=env, capture_output=True, text=True, timeout=30)
    remaining = subprocess.run(['docker', 'ps', '-aq', '--filter', 'name=^/' + name + '$'],
                               env=env, capture_output=True, text=True, timeout=30)
    if remaining.returncode or remaining.stdout.strip():
        raise RuntimeError('Disposable Redis cleanup requires attention: ' + name)
    print('DISPOSABLE_REDIS_REMOVED=True; PERSISTENT_VOLUMES_USED=False; IMAGE_PULLED=False')
