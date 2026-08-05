#!/usr/bin/env python3
"""
Full product seed for SwachhCity (schema: swachhcity).

- Ensures demo admin + citizen accounts (correct bcrypt hashes + phone_number_hash)
- Seeds environmental issues, upvotes, notifications, messages
- Idempotent with --force to reset demo content

Usage:
  python seed_all.py
  python seed_all.py --force
"""
from __future__ import annotations

import argparse
import json
import os
import random
import sys
from datetime import datetime, timezone, timedelta

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from passlib.context import CryptContext
from sqlalchemy import text

from app.core.config import settings
from app.core.db import SessionLocal, create_tables
from app.models.user import User
from app.models.issue import Issue, Upvote, Notification, Message

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ---------------------------------------------------------------------------
# Demo accounts (use these on login screens)
# ---------------------------------------------------------------------------
ADMIN_PASSWORD = "admin123"
CITIZEN_PASSWORD = "password123"

DEMO_USERS = [
    # Admins
    {
        "full_name": "Municipal Commissioner",
        "phone_number": "9876543210",
        "password": ADMIN_PASSWORD,
        "role": "admin",
        "department": "Municipal Corporation",
        "ward": "Ward 1",
        "trust_score": 100.0,
    },
    {
        "full_name": "Solid Waste Management Head",
        "phone_number": "9876543211",
        "password": ADMIN_PASSWORD,
        "role": "admin",
        "department": "Solid Waste Management",
        "ward": "Ward 2",
        "trust_score": 100.0,
    },
    {
        "full_name": "Water Quality Department Head",
        "phone_number": "9876543212",
        "password": ADMIN_PASSWORD,
        "role": "admin",
        "department": "Water Quality Department",
        "ward": "Ward 3",
        "trust_score": 100.0,
    },
    {
        "full_name": "Pollution Control Board Head",
        "phone_number": "9876543213",
        "password": ADMIN_PASSWORD,
        "role": "admin",
        "department": "Pollution Control Board",
        "ward": "Ward 4",
        "trust_score": 100.0,
    },
    {
        "full_name": "Municipal Waste Collection Head",
        "phone_number": "9876543214",
        "password": ADMIN_PASSWORD,
        "role": "admin",
        "department": "Municipal Waste Collection",
        "ward": "Ward 5",
        "trust_score": 100.0,
    },
    # Citizens
    {
        "full_name": "Rajesh Kumar",
        "phone_number": "9876543215",
        "password": CITIZEN_PASSWORD,
        "role": "citizen",
        "department": None,
        "ward": "Ward 1",
        "trust_score": 95.0,
    },
    {
        "full_name": "Priya Sharma",
        "phone_number": "9876543216",
        "password": CITIZEN_PASSWORD,
        "role": "citizen",
        "department": None,
        "ward": "Ward 2",
        "trust_score": 92.0,
    },
    {
        "full_name": "Amit Patel",
        "phone_number": "9876543217",
        "password": CITIZEN_PASSWORD,
        "role": "citizen",
        "department": None,
        "ward": "Ward 3",
        "trust_score": 88.0,
    },
    {
        "full_name": "Sunita Singh",
        "phone_number": "9876543218",
        "password": CITIZEN_PASSWORD,
        "role": "citizen",
        "department": None,
        "ward": "Ward 4",
        "trust_score": 90.0,
    },
    {
        "full_name": "Vikram Mehta",
        "phone_number": "9876543219",
        "password": CITIZEN_PASSWORD,
        "role": "citizen",
        "department": None,
        "ward": "Ward 5",
        "trust_score": 85.0,
    },
]

DEMO_IMAGE_URLS = [
    "https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800&q=80",
    "https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=800&q=80",
    "https://images.unsplash.com/photo-1606761568499-6d2451b23c66?w=800&q=80",
    "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=800&q=80",
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80",
]

CATEGORIES = [
    "Open Garbage Dump",
    "Plastic Pollution",
    "Open Burning",
    "Water Body Pollution",
    "Construction Waste",
    "Electronic Waste (E-Waste)",
    "Biomedical Waste",
    "Green Space Degradation",
    "Drainage Blockage",
    "Water Pollution / Contaminated Water",
    "Garbage Overflow",
    "Illegal Dumping / Litter",
]

DESCRIPTIONS = [
    "Large open garbage dump site with waste accumulating for weeks, foul smell and health hazards.",
    "Plastic pollution covering the roadside with bags and bottles blocking drains.",
    "Open burning of mixed waste producing toxic smoke near homes.",
    "Pond/lake polluted with floating waste and discolored water.",
    "Construction debris dumped on pedestrian path creating safety risk.",
    "E-waste (batteries, devices) discarded in public area.",
    "Biomedical waste including sharps found near clinic dumpster.",
    "Trees cut and green strip cleared without protection measures.",
    "Blocked drain causing waterlogging and mosquito breeding.",
    "Contaminated water outlet with oily sheen and foul odor.",
    "Municipal bin overflow spreading waste onto the street.",
    "Illegal dumping of household waste on vacant plot overnight.",
]

ADDRESSES = [
    {"line1": "123 MG Road", "line2": "Andheri West", "street": "MG Road", "landmark": "Near Metro Station", "pincode": "400058"},
    {"line1": "456 Linking Road", "line2": "Bandra West", "street": "Linking Road", "landmark": "Near Bandra Station", "pincode": "400050"},
    {"line1": "789 Dadar Station Road", "line2": "Dadar East", "street": "Station Road", "landmark": "Near Dadar Station", "pincode": "400014"},
    {"line1": "321 CST Road", "line2": "Mumbai Central", "street": "CST Road", "landmark": "Near CST Station", "pincode": "400001"},
    {"line1": "654 Thane Station Road", "line2": "Thane West", "street": "Station Road", "landmark": "Near Thane Station", "pincode": "400601"},
    {"line1": "987 Powai Lake Road", "line2": "Powai", "street": "Lake Road", "landmark": "Near IIT Mumbai", "pincode": "400076"},
    {"line1": "147 Juhu Beach Road", "line2": "Juhu", "street": "Beach Road", "landmark": "Near Juhu Beach", "pincode": "400049"},
    {"line1": "258 Worli Sea Face", "line2": "Worli", "street": "Sea Face", "landmark": "Near Worli Fort", "pincode": "400018"},
]


def department_for(category: str) -> str:
    mapping = {
        "Open Garbage Dump": "Municipal Waste Collection",
        "Construction Waste": "Municipal Waste Collection",
        "Plastic Pollution": "Pollution Control Board",
        "Open Burning": "Pollution Control Board",
        "Water Body Pollution": "Pollution Control Board",
        "Electronic Waste (E-Waste)": "Hazardous Waste Management",
        "Biomedical Waste": "Hazardous Waste Management",
        "Green Space Degradation": "Green Space Management",
        "Drainage Blockage": "Waste Water Management",
        "Water Pollution / Contaminated Water": "Water Quality Department",
        "Garbage Overflow": "Solid Waste Management",
        "Illegal Dumping / Litter": "Sanitation Department",
    }
    return mapping.get(category, "Environmental Authority")


def upsert_users(db) -> dict[str, User]:
    """Create or reset demo users by phone. Returns phone -> User."""
    by_phone: dict[str, User] = {}
    for spec in DEMO_USERS:
        user = db.query(User).filter(User.phone_number == spec["phone_number"]).first()
        pwd_hash = pwd_ctx.hash(spec["password"])
        phone_hash = pwd_ctx.hash(spec["phone_number"])
        if user:
            user.full_name = spec["full_name"]
            user.password_hash = pwd_hash
            user.phone_number_hash = phone_hash
            user.role = spec["role"]
            user.department = spec["department"]
            user.ward = spec["ward"]
            user.trust_score = spec["trust_score"]
            user.is_active = True
            print(f"  updated user {spec['phone_number']} ({spec['role']})")
        else:
            user = User(
                full_name=spec["full_name"],
                phone_number=spec["phone_number"],
                phone_number_hash=phone_hash,
                password_hash=pwd_hash,
                role=spec["role"],
                department=spec["department"],
                ward=spec["ward"],
                trust_score=spec["trust_score"],
                is_active=True,
            )
            db.add(user)
            print(f"  created user {spec['phone_number']} ({spec['role']})")
        by_phone[spec["phone_number"]] = user
    db.commit()
    for phone in list(by_phone.keys()):
        by_phone[phone] = db.query(User).filter(User.phone_number == phone).first()
    return by_phone


def clear_content(db):
    """Remove issues and related rows (keeps users). Safe for reseed."""
    schema = settings.DB_SCHEMA if settings.is_postgres else None
    print("Clearing upvotes / messages / notifications / issues ...")
    # ORM deletes in FK-safe order
    db.query(Upvote).delete()
    db.query(Message).delete()
    db.query(Notification).delete()
    db.query(Issue).delete()
    db.commit()
    if schema:
        # Reset serials so IDs stay clean (optional)
        for table in ("upvotes", "messages", "notifications", "issues"):
            try:
                db.execute(text(f'ALTER SEQUENCE IF EXISTS "{schema}"."{table}_id_seq" RESTART WITH 1'))
            except Exception:
                pass
        db.commit()


def seed_issues(db, by_phone: dict[str, User], n_issues: int = 36):
    citizens = [u for u in by_phone.values() if u.role == "citizen"]
    admins = [u for u in by_phone.values() if u.role == "admin"]
    admin_by_dept = {a.department: a for a in admins if a.department}

    base_lat, base_lng = 19.0760, 72.8777
    statuses = ["new", "in_progress", "resolved"]
    priorities = ["high", "medium", "low"]
    issues: list[Issue] = []

    for i in range(n_issues):
        category = CATEGORIES[i % len(CATEGORIES)]
        dept = department_for(category)
        reporter = citizens[i % len(citizens)]
        # map loosely to an admin
        assigned = None
        for key, admin in admin_by_dept.items():
            if key and key.split()[0].lower() in dept.lower():
                assigned = admin
                break
        if assigned is None:
            assigned = admins[i % len(admins)]

        created_at = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(days=random.randint(0, 25), hours=random.randint(0, 20))
        addr = ADDRESSES[i % len(ADDRESSES)]
        status = statuses[i % len(statuses)]
        media = random.sample(DEMO_IMAGE_URLS, k=min(2, len(DEMO_IMAGE_URLS)))

        issue = Issue(
            reporter_id=reporter.id,
            category=category,
            description=DESCRIPTIONS[i % len(DESCRIPTIONS)],
            status=status,
            priority=priorities[i % len(priorities)],
            severity_score=round(random.uniform(0.4, 0.95), 2),
            lat=base_lat + random.uniform(-0.08, 0.08),
            lng=base_lng + random.uniform(-0.08, 0.08),
            media_urls=json.dumps(media),
            is_anonymous=False,
            is_verified=True,
            assigned_department=dept,
            assigned_admin_id=assigned.id if status != "new" else assigned.id,
            address_line1=addr["line1"],
            address_line2=addr["line2"],
            street=addr["street"],
            landmark=addr["landmark"],
            pincode=addr["pincode"],
            upvote_count=0,
            internal_notes="Seeded demo issue" if status != "new" else None,
            created_at=created_at,
            updated_at=created_at + timedelta(hours=random.randint(1, 48)),
        )
        db.add(issue)
        issues.append(issue)

    db.commit()
    for issue in issues:
        db.refresh(issue)

    # Upvotes
    upvote_n = 0
    for issue in issues:
        voters = random.sample(citizens, k=min(random.randint(1, 3), len(citizens)))
        for u in voters:
            if u.id == issue.reporter_id:
                continue
            db.add(Upvote(user_id=u.id, issue_id=issue.id, created_at=issue.created_at + timedelta(minutes=30)))
            upvote_n += 1
            issue.upvote_count = (issue.upvote_count or 0) + 1
    db.commit()

    # Notifications for citizens + admins
    notif_n = 0
    for issue in issues[:20]:
        db.add(
            Notification(
                user_id=issue.reporter_id,
                issue_id=issue.id,
                type="status_update",
                message=f"Your report #{issue.id} is marked {issue.status}.",
                read=False,
                created_at=issue.updated_at,
            )
        )
        if issue.assigned_admin_id:
            db.add(
                Notification(
                    user_id=issue.assigned_admin_id,
                    issue_id=issue.id,
                    type="assignment",
                    message=f"Issue #{issue.id} assigned to your department ({issue.assigned_department}).",
                    read=False,
                    created_at=issue.created_at,
                )
            )
            notif_n += 2
        else:
            notif_n += 1
    db.commit()

    # A few chat messages
    msg_n = 0
    for issue in issues[:12]:
        if not issue.assigned_admin_id:
            continue
        db.add(
            Message(
                issue_id=issue.id,
                sender_id=issue.reporter_id,
                message="Please look into this soon. The smell is worsening.",
                is_admin_message=False,
                created_at=issue.created_at + timedelta(hours=2),
            )
        )
        db.add(
            Message(
                issue_id=issue.id,
                sender_id=issue.assigned_admin_id,
                message="Team assigned. Cleanup is scheduled this week.",
                is_admin_message=True,
                created_at=issue.created_at + timedelta(hours=5),
            )
        )
        msg_n += 2
    db.commit()

    return len(issues), upvote_n, notif_n, msg_n


def verify_passwords(db):
    print("\nVerifying password hashes...")
    ok = True
    for spec in DEMO_USERS:
        user = db.query(User).filter(User.phone_number == spec["phone_number"]).first()
        if not user or not pwd_ctx.verify(spec["password"], user.password_hash):
            print(f"  FAIL {spec['phone_number']}")
            ok = False
        else:
            print(f"  OK   {spec['phone_number']} / {spec['password']}")
    return ok


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Clear issues/related rows and reseed")
    parser.add_argument("--issues", type=int, default=36, help="Number of issues to create")
    args = parser.parse_args()

    print(f"Seeding SwachhCity (schema={settings.DB_SCHEMA}, postgres={settings.is_postgres})")
    create_tables()
    db = SessionLocal()
    try:
        print("Upserting users...")
        by_phone = upsert_users(db)

        issue_count = db.query(Issue).count()
        if args.force or issue_count == 0:
            if issue_count > 0:
                clear_content(db)
            print(f"Seeding {args.issues} issues + related data...")
            n_iss, n_up, n_notif, n_msg = seed_issues(db, by_phone, args.issues)
        else:
            print(f"Issues already present ({issue_count}). Use --force to reseed content.")
            n_iss = issue_count
            n_up = db.query(Upvote).count()
            n_notif = db.query(Notification).count()
            n_msg = db.query(Message).count()

        if not verify_passwords(db):
            raise SystemExit(1)

        print("\n========== SEED COMPLETE ==========")
        print(f"Users:          {db.query(User).count()}")
        print(f"Issues:         {n_iss}")
        print(f"Upvotes:        {n_up}")
        print(f"Notifications:  {n_notif}")
        print(f"Messages:       {n_msg}")
        print("\nLOGIN CREDENTIALS")
        print("  Admin:   phone 9876543210  password admin123")
        print("  Citizen: phone 9876543215  password password123")
        print("  (Other admins 9876543211-14 / admin123)")
        print("  (Other citizens 9876543216-19 / password123)")
        print("===================================\n")
    except Exception as e:
        db.rollback()
        print(f"SEED ERROR: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
