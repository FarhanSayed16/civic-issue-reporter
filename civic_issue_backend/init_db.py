#!/usr/bin/env python3
"""
Database initialization entrypoint.

Prefer full seed with demo logins + issues:
  python seed_all.py --force

This script delegates to seed_all for a complete product dataset.
"""
import subprocess
import sys
import os

def init_database(force: bool = True):
    script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "seed_all.py")
    args = [sys.executable, script]
    if force:
        args.append("--force")
    print("Running full seed via seed_all.py ...")
    result = subprocess.run(args, cwd=os.path.dirname(script))
    if result.returncode != 0:
        raise SystemExit(result.returncode)


if __name__ == "__main__":
    force = "--force" in sys.argv or "-f" in sys.argv
    # Default force=True when run directly so empty DBs always get fixable credentials
    init_database(force=True if force or len(sys.argv) == 1 else False)
