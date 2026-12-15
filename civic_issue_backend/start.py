#!/usr/bin/env python3
"""
Startup script for SwachhCity backend (local demo).
Does not wipe/reseed the DB on every start — run seed_all.py --force when needed.
"""
import sys
import os
import subprocess


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except AttributeError:
        pass

    print("Starting SwachhCity backend...")

    if not os.path.exists("app/main.py"):
        print("Please run this script from the civic_issue_backend directory")
        sys.exit(1)

    # Ensure tables exist without force-reseeding demo data
    print("Ensuring database tables...")
    try:
        from app.core.db import create_tables

        create_tables()
        print("Database tables OK")
    except Exception as e:
        print(f"Database init note: {e}")
        print("Continuing anyway...")

    print("Starting web server...")
    print("API:        http://localhost:8585")
    print("API Docs:   http://localhost:8585/docs")
    print("Health:     http://localhost:8585/health")
    print("Web app:    http://localhost:5173  (npm run dev in frontend/apps/web)")
    print()
    print("Demo credentials (after: python seed_all.py --force):")
    print("  Admin:   Phone 9876543210 | Password admin123")
    print("  Citizen: Phone 9876543215 | Password password123")
    print()
    print("Press Ctrl+C to stop the server")
    print()

    try:
        subprocess.run(
            [
                sys.executable,
                "-m",
                "uvicorn",
                "app.main:app",
                "--reload",
                "--port",
                "8585",
                "--host",
                "0.0.0.0",
            ]
        )
    except KeyboardInterrupt:
        print("\nServer stopped.")
    except Exception as e:
        print(f"Error starting server: {e}")


if __name__ == "__main__":
    main()
