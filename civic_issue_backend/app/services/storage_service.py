import os
import uuid
from datetime import datetime, timezone, timedelta
from urllib.parse import quote
from typing import Optional

from app.core.config import settings

try:
    import boto3  # type: ignore
    from botocore.client import Config  # type: ignore
except Exception:
    boto3 = None
    Config = None

try:
    import cloudinary  # type: ignore
    import cloudinary.uploader  # type: ignore
except Exception:
    cloudinary = None


class StorageService:
    """Local | S3/MinIO | Cloudinary storage.

    Cloudinary uploads go through backend ``upload_bytes`` (secrets stay server-side).
    Assets are stored under ``CLOUDINARY_FOLDER`` (default: swachhcity).
    """

    def __init__(self):
        self.bucket = os.getenv(
            "S3_BUCKET",
            settings.S3_BUCKET if hasattr(settings, "S3_BUCKET") else "civic-issues",
        )
        self.endpoint_url = os.getenv("S3_ENDPOINT_URL", "")
        self.region_name = os.getenv("S3_REGION", "us-east-1")
        self.access_key = os.getenv("AWS_ACCESS_KEY_ID", "")
        self.secret_key = os.getenv("AWS_SECRET_ACCESS_KEY", "")
        self.provider = (
            os.getenv("STORAGE_PROVIDER", settings.STORAGE_PROVIDER) or "local"
        ).lower()
        self.cloudinary_folder = getattr(settings, "CLOUDINARY_FOLDER", "swachhcity") or "swachhcity"

        if self.provider == "cloudinary" and cloudinary is not None:
            cloud_name = settings.CLOUDINARY_CLOUD_NAME or os.getenv("CLOUDINARY_NAME", "")
            api_key = settings.CLOUDINARY_API_KEY
            api_secret = settings.CLOUDINARY_API_SECRET
            if cloud_name and api_key and api_secret:
                cloudinary.config(
                    cloud_name=cloud_name,
                    api_key=api_key,
                    api_secret=api_secret,
                    secure=True,
                )

    def generate_presigned_upload(self, filename: str):
        expiry = 300
        now = datetime.now(timezone.utc).replace(tzinfo=None)

        if self.provider in ("minio", "s3") and boto3 is not None and self.access_key and self.secret_key:
            try:
                s3 = boto3.client(
                    "s3",
                    endpoint_url=self.endpoint_url or None,
                    region_name=self.region_name,
                    aws_access_key_id=self.access_key,
                    aws_secret_access_key=self.secret_key,
                    config=Config(signature_version="s3v4") if Config else None,
                )
                key = f"uploads/{filename}"
                upload_url = s3.generate_presigned_url(
                    ClientMethod="put_object",
                    Params={
                        "Bucket": self.bucket,
                        "Key": key,
                        "ContentType": "application/octet-stream",
                    },
                    ExpiresIn=expiry,
                )
                public_url = self._build_public_url(key)
                return {
                    "url": upload_url,
                    "expires_in": expiry,
                    "generated_at": now,
                    "expires_at": now + timedelta(seconds=expiry),
                    "public_url": public_url,
                    "provider": self.provider,
                }
            except Exception:
                pass

        base = (getattr(settings, "API_PUBLIC_URL", None) or "http://localhost:8585").rstrip("/")
        safe_name = quote(filename)

        if self.provider == "cloudinary":
            # Client PUTs file body to backend; backend streams to Cloudinary.
            upload_url = f"{base}/issues/upload/{safe_name}"
            return {
                "url": upload_url,
                "expires_in": expiry,
                "generated_at": now,
                "expires_at": now + timedelta(seconds=expiry),
                "public_url": "",
                "provider": "cloudinary",
            }

        # Local disk (dev / demo)
        upload_url = f"{base}/issues/upload/{safe_name}"
        public_url = f"{base}/static/uploads/{safe_name}"
        return {
            "url": upload_url,
            "expires_in": expiry,
            "generated_at": now,
            "expires_at": now + timedelta(seconds=expiry),
            "public_url": public_url,
            "provider": "local",
        }

    def upload_bytes(self, data: bytes, filename: str, content_type: Optional[str] = None) -> str:
        """Upload raw bytes; returns public HTTPS URL."""
        if self.provider == "cloudinary":
            return self._upload_cloudinary(data, filename)
        if self.provider in ("minio", "s3") and boto3 is not None:
            return self._upload_s3(data, filename, content_type)
        return self._upload_local(data, filename)

    def _upload_cloudinary(self, data: bytes, filename: str) -> str:
        if cloudinary is None:
            raise RuntimeError("cloudinary package not installed")
        if not settings.CLOUDINARY_CLOUD_NAME:
            raise RuntimeError("CLOUDINARY_CLOUD_NAME not configured")

        public_id = f"{self.cloudinary_folder}/{uuid.uuid4().hex}_{os.path.basename(filename)}"
        # strip extension from public_id for cloudinary
        if "." in public_id:
            public_id = public_id.rsplit(".", 1)[0]

        result = cloudinary.uploader.upload(
            data,
            public_id=public_id,
            folder=None,  # already in public_id
            resource_type="auto",
            overwrite=False,
        )
        return result.get("secure_url") or result.get("url")

    def _upload_s3(self, data: bytes, filename: str, content_type: Optional[str] = None) -> str:
        s3 = boto3.client(
            "s3",
            endpoint_url=self.endpoint_url or None,
            region_name=self.region_name,
            aws_access_key_id=self.access_key,
            aws_secret_access_key=self.secret_key,
            config=Config(signature_version="s3v4") if Config else None,
        )
        key = f"uploads/{uuid.uuid4().hex}_{filename}"
        extra = {}
        if content_type:
            extra["ContentType"] = content_type
        s3.put_object(Bucket=self.bucket, Key=key, Body=data, **extra)
        return self._build_public_url(key)

    def _upload_local(self, data: bytes, filename: str) -> str:
        upload_dir = os.path.join("static", "uploads")
        os.makedirs(upload_dir, exist_ok=True)
        safe = f"{uuid.uuid4().hex}_{os.path.basename(filename)}"
        path = os.path.join(upload_dir, safe)
        with open(path, "wb") as f:
            f.write(data)
        base = (getattr(settings, "API_PUBLIC_URL", None) or "http://localhost:8585").rstrip("/")
        return f"{base}/static/uploads/{safe}"

    def _build_public_url(self, key: str) -> str:
        if self.endpoint_url:
            base = self.endpoint_url.rstrip("/")
            return f"{base}/{self.bucket}/{key}"
        return f"https://{self.bucket}.s3.{self.region_name}.amazonaws.com/{key}"
