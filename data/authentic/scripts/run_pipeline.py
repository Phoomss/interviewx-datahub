#!/usr/bin/env python3
"""Single-command reproducible runner for InterviewX DataHub Authentic Data Collection Pipeline."""

from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent


def run_step(script: str, extra_args: list[str] | None = None) -> None:
    cmd = [sys.executable, str(SCRIPTS_DIR / script)] + (extra_args or [])
    print(f"\n>>> Running: {' '.join(cmd)}")
    subprocess.run(cmd, check=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run full reproducible authentic data pipeline.")
    parser.add_argument("--include-auxiliary-anthropic", action="store_true")
    parser.add_argument("--force-download", action="store_true")
    args = parser.parse_args()

    collect_args: list[str] = []
    if args.include_auxiliary_anthropic:
        collect_args.append("--include-auxiliary-anthropic")
    if args.force_download:
        collect_args.append("--force")

    run_step("generate_manifests.py")
    run_step("collect.py", collect_args)
    run_step("checksums.py")
    run_step("checksums.py", ["--verify"])
    run_step("normalize.py")
    run_step("validate.py")
    print("\n=== FULL AUTHENTIC DATA PIPELINE COMPLETED & VERIFIED ===")


if __name__ == "__main__":
    main()
