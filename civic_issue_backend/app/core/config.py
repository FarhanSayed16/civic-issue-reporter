import os
from typing import List

# Support pydantic v1 (BaseSettings in pydantic) and v2 (pydantic-settings)
_PYDANTIC_V2 = False
_ConfigDict = None
try:
    from pydantic_settings import BaseSettings  # pydantic v2
    from pydantic import ConfigDict as _ConfigDict

    _PYDANTIC_V2 = True
except ImportError:
    try:
        from pydantic import BaseSettings  # pydantic v1
    except ImportError as e:
        raise ImportError(
            "Install pydantic<2 or pydantic-settings. "
            "Preferred: pip install -r requirements.txt"
        ) from e

# Optional dotenv import - not required if .env file is not used
try:
    from dotenv import load_dotenv
    DOTENV_AVAILABLE = True
except ImportError:
    DOTENV_AVAILABLE = False

    def load_dotenv(path):
        pass  # No-op if dotenv is not installed

# Load environment variables from .env file
# Get the directory where this config.py file is located
config_dir = os.path.dirname(os.path.abspath(__file__))
# Go up two levels to reach the backend root (app/core -> app -> civic_issue_backend)
project_root = os.path.dirname(os.path.dirname(config_dir))
env_path = os.path.join(project_root, ".env")

if DOTENV_AVAILABLE:
    load_dotenv(env_path)


def get_obfuscated_encryption_key():
    """Get the obfuscated encryption key"""
    try:
        from .key_manager import get_encryption_key
        return get_encryption_key()
    except Exception:
        return os.getenv("ENCRYPTION_KEY", "")


def _env_bool(name: str, default: str = "false") -> bool:
    return os.getenv(name, default).lower() in ("1", "true", "yes", "on")


def _parse_cors_origins() -> List[str]:
    raw = os.getenv("CORS_ORIGINS", "")
    defaults = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]
    if not raw.strip():
        return defaults
    origins = [o.strip() for o in raw.split(",") if o.strip()]
    # Always allow local dev hosts unless PRODUCTION requires only explicit list
    if os.getenv("APP_ENV", "development").lower() != "production":
        for d in defaults:
            if d not in origins:
                origins.append(d)
    return origins


class Settings(BaseSettings):
    APP_ENV: str = "development"
    DB_SCHEMA: str = "swachhcity"
    DATABASE_URL: str = "sqlite:///./civic_issues.db"
    DIRECT_URL: str = ""
    REDIS_URL: str = ""
    S3_BUCKET: str = "civic-issues"
    SECRET_KEY: str = "supersecret"
    ALGORITHM: str = "HS256"
    ENCRYPTION_KEY: str = ""
    YOLO_MODEL_PATH: str = "models/yolo/best.pt"
    AI_ENABLE_AUTOTAG: bool = False
    HCAPTCHA_SECRET_KEY: str = ""
    HCAPTCHA_SITE_KEY: str = ""
    DEMO_MODE: bool = False
    STORAGE_PROVIDER: str = "local"
    API_PUBLIC_URL: str = "http://localhost:8585"
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""
    CLOUDINARY_FOLDER: str = "swachhcity"
    # Keep as plain string so pydantic does not JSON-parse comma lists
    CORS_ORIGINS_RAW: str = ""

    if _PYDANTIC_V2:
        model_config = _ConfigDict(
            env_file=env_path,
            case_sensitive=False,
            extra="ignore",
        )
    else:

        class Config:
            env_file = env_path
            case_sensitive = False
            extra = "ignore"

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        # Prefer dotenv values with explicit bool/list handling that BaseSettings can mangle
        self.DATABASE_URL = os.getenv("DATABASE_URL", self.DATABASE_URL)
        self.DIRECT_URL = os.getenv("DIRECT_URL", self.DIRECT_URL)
        self.DB_SCHEMA = os.getenv("DB_SCHEMA", self.DB_SCHEMA)
        self.APP_ENV = os.getenv("APP_ENV", self.APP_ENV)
        self.SECRET_KEY = os.getenv("SECRET_KEY", self.SECRET_KEY)
        self.ALGORITHM = os.getenv("ALGORITHM", self.ALGORITHM)
        self.DEMO_MODE = _env_bool("DEMO_MODE", "false")
        self.AI_ENABLE_AUTOTAG = _env_bool("AI_ENABLE_AUTOTAG", "false")
        self.STORAGE_PROVIDER = (
            os.getenv("STORAGE_PROVIDER", self.STORAGE_PROVIDER) or "local"
        ).lower()
        self.API_PUBLIC_URL = (
            os.getenv("API_PUBLIC_URL", self.API_PUBLIC_URL) or "http://localhost:8585"
        ).rstrip("/")
        self.CLOUDINARY_CLOUD_NAME = os.getenv(
            "CLOUDINARY_CLOUD_NAME",
            os.getenv("CLOUDINARY_NAME", self.CLOUDINARY_CLOUD_NAME),
        )
        self.CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY", self.CLOUDINARY_API_KEY)
        self.CLOUDINARY_API_SECRET = os.getenv(
            "CLOUDINARY_API_SECRET",
            os.getenv("CLOUDINARY_SECRET_KEY", self.CLOUDINARY_API_SECRET),
        )
        self.CLOUDINARY_FOLDER = os.getenv("CLOUDINARY_FOLDER", self.CLOUDINARY_FOLDER)
        self.REDIS_URL = os.getenv("REDIS_URL", self.REDIS_URL)
        self.S3_BUCKET = os.getenv(
            "S3_BUCKET", os.getenv("S3_BUCKET_NAME", self.S3_BUCKET)
        )
        self.ENCRYPTION_KEY = get_obfuscated_encryption_key() or os.getenv(
            "ENCRYPTION_KEY", self.ENCRYPTION_KEY
        )
        object.__setattr__(self, "CORS_ORIGINS", _parse_cors_origins())

    @property
    def is_production(self) -> bool:
        return self.APP_ENV.lower() == "production"

    @property
    def is_postgres(self) -> bool:
        url = (self.DATABASE_URL or "").lower()
        return (
            url.startswith("postgresql")
            or url.startswith("postgres")
            or "+psycopg" in url
        )


settings = Settings()
