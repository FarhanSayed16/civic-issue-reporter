#!/usr/bin/env python3
"""
Database initialization entrypoint.

Default: create tables only (no wipe).
Full demo seed (wipes content when --force):
  python seed_all.py --force
  python init_db.py --force
"""
import subprocess
import sys
import os


def init_database(force: bool = False):
    if not force:
        # Safe path: schema only
        from app.core.db import create_tables

        create_tables()
        print("Tables ensured. For demo users/issues run: python seed_all.py --force")
        return

    script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "seed_all.py")
    args = [sys.executable, script, "--force"]
    print("Running full seed via seed_all.py --force ...")
    result = subprocess.run(args, cwd=os.path.dirname(script))
    if result.returncode != 0:
        raise SystemExit(result.returncode)


if __name__ == "__main__":
    force = "--force" in sys.argv or "-f" in sys.argv
    init_database(force=force)
