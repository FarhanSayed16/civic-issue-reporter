# Demo login credentials (seeded into Supabase schema `swachhcity`)

## Admins (password for all: `admin123`)

| Name | Phone | Department |
|------|-------|------------|
| Municipal Commissioner | **9876543210** | Municipal Corporation |
| Solid Waste Management Head | 9876543211 | Solid Waste Management |
| Water Quality Department Head | 9876543212 | Water Quality Department |
| Pollution Control Board Head | 9876543213 | Pollution Control Board |
| Municipal Waste Collection Head | 9876543214 | Municipal Waste Collection |

## Citizens (password for all: `password123`)

| Name | Phone |
|------|-------|
| Rajesh Kumar | **9876543215** |
| Priya Sharma | 9876543216 |
| Amit Patel | 9876543217 |
| Sunita Singh | 9876543218 |
| Vikram Mehta | 9876543219 |

## Quick pick for demos

- **Admin login:** phone `9876543210` / password `admin123`
- **Citizen login:** phone `9876543215` / password `password123`

## Reseed command

```powershell
cd d:\civic-issue-reporter\civic_issue_backend
$env:PYTHONPATH = "d:\civic-issue-reporter\civic_issue_backend"
C:\Users\farha\AppData\Local\Programs\Python\Python312\python.exe seed_all.py --force
```
