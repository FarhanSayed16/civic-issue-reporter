import os
from sqlalchemy import create_engine, event, text, MetaData
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.pool import NullPool
from app.core.config import settings


def _normalize_database_url(url: str) -> str:
    """Normalize postgres schemes for SQLAlchemy + psycopg2-binary.

    SQLAlchemy 2.1+ maps bare ``postgresql://`` to the **psycopg v3** dialect
    (``import psycopg``), which is NOT in our requirements. We ship
    ``psycopg2-binary``, so force ``postgresql+psycopg2://``.
    Also strip Prisma-only query keys SQLAlchemy may choke on.
    """
    if not url:
        return url
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://") :]
    # Force psycopg2 driver (matches requirements.txt) — avoids Render crash:
    # ModuleNotFoundError: No module named 'psycopg'
    if url.startswith("postgresql+psycopg://"):
        url = "postgresql+psycopg2://" + url[len("postgresql+psycopg://") :]
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg2://" + url[len("postgresql://") :]
    if "?" in url:
        base, query = url.split("?", 1)
        parts = []
        for part in query.split("&"):
            key = part.split("=", 1)[0].lower()
            if key in ("schema", "pgbouncer", "connection_limit"):
                continue
            parts.append(part)
        url = base + ("?" + "&".join(parts) if parts else "")
    return url


_db_url = _normalize_database_url(settings.DATABASE_URL)

connect_args = {}
engine_kwargs = {
    "echo": False,
    "future": True,
}

if _db_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
elif settings.is_postgres:
    # PgBouncer transaction mode (Supabase :6543): avoid server-side prepared statements
    # and disable SQLAlchemy pooling so connections are not held across requests.
    connect_args = {"options": f"-csearch_path={settings.DB_SCHEMA},public"}
    if "pooler.supabase.com" in _db_url or ":6543" in _db_url:
        engine_kwargs["poolclass"] = NullPool
    else:
        engine_kwargs["pool_pre_ping"] = True

engine = create_engine(_db_url, connect_args=connect_args, **engine_kwargs)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Isolate SwachhCity tables in dedicated schema (not billpush / public app tables)
_metadata = MetaData(schema=settings.DB_SCHEMA if settings.is_postgres else None)
Base = declarative_base(metadata=_metadata)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ensure_schema():
    """Create application schema on Postgres so we never collide with billpush tables."""
    if not settings.is_postgres:
        return
    schema = settings.DB_SCHEMA
    if not schema or schema == "public":
        return
    # Safe schema name (letters, numbers, underscore)
    if not all(c.isalnum() or c == "_" for c in schema):
        raise ValueError(f"Invalid DB_SCHEMA: {schema}")
    with engine.begin() as conn:
        conn.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{schema}"'))
        conn.execute(text(f'SET search_path TO "{schema}", public'))


def create_tables():
    """Create all database tables in the configured schema."""
    from app.models import User, Issue, Upvote  # noqa: F401
    from app.models.issue import Notification, Message  # noqa: F401

    ensure_schema()
    Base.metadata.create_all(bind=engine)

    # Lightweight migrations for SQLite only
    try:
        if settings.DATABASE_URL.startswith("sqlite"):
            with engine.connect() as conn:
                cols = conn.exec_driver_sql("PRAGMA table_info(issues)").fetchall()
                col_names = {c[1] for c in cols}
                if "is_anonymous" not in col_names:
                    conn.exec_driver_sql("ALTER TABLE issues ADD COLUMN is_anonymous BOOLEAN DEFAULT 0")
                if "address_line1" not in col_names:
                    conn.exec_driver_sql("ALTER TABLE issues ADD COLUMN address_line1 VARCHAR(200)")
                if "address_line2" not in col_names:
                    conn.exec_driver_sql("ALTER TABLE issues ADD COLUMN address_line2 VARCHAR(200)")
                if "street" not in col_names:
                    conn.exec_driver_sql("ALTER TABLE issues ADD COLUMN street VARCHAR(100)")
                if "landmark" not in col_names:
                    conn.exec_driver_sql("ALTER TABLE issues ADD COLUMN landmark VARCHAR(100)")
                if "pincode" not in col_names:
                    conn.exec_driver_sql("ALTER TABLE issues ADD COLUMN pincode VARCHAR(20)")
                if "is_verified" not in col_names:
                    conn.exec_driver_sql("ALTER TABLE issues ADD COLUMN is_verified BOOLEAN DEFAULT 1")
                if "severity_score" not in col_names:
                    conn.exec_driver_sql("ALTER TABLE issues ADD COLUMN severity_score FLOAT DEFAULT 0.5")

                user_cols = conn.exec_driver_sql("PRAGMA table_info(users)").fetchall()
                user_col_names = {c[1] for c in user_cols}
                if "profile_picture_url" not in user_col_names:
                    conn.exec_driver_sql(
                        "ALTER TABLE users ADD COLUMN profile_picture_url VARCHAR(500)"
                    )
    except Exception:
        pass
