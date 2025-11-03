# Django backend for Crowdsourced Civic Issue Reporting

This folder contains a Django REST Framework backend configured to work with the existing React (Vite + Tailwind) frontend.

Features included:
- JWT authentication (SimpleJWT)
- CORS enabled for development
- Issue and Comment models (with ImageField uploads)
- Media serving in DEBUG for development

Quick start (Windows / PowerShell):

1. Create and activate a virtual environment
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies
```powershell
pip install -r requirements.txt
```

3. Configure the database (MySQL). You can set environment variables or edit `backend/settings.py`:
- MYSQL_DATABASE
- MYSQL_USER
- MYSQL_PASSWORD
- MYSQL_HOST
- MYSQL_PORT

For local development you can also use sqlite3 by adjusting `DATABASES` in `backend/settings.py`.

4. Run migrations and create a superuser
```powershell
python manage.py migrate
python manage.py createsuperuser
```

5. Run the development server
```powershell
python manage.py runserver
```

API endpoints
- `POST /api/register/` — register a new user
- `POST /api/token/` — obtain JWT (username & password)
- `POST /api/token/refresh/` — refresh token
- `GET /api/issues/` — list issues
- `POST /api/issues/` — create issue (authenticated)
- `GET /api/issues/{id}/` — retrieve
- `PUT/PATCH /api/issues/{id}/` — update (permissions apply)
- `POST /api/issues/{id}/comment/` — add comment via viewset action
- `GET /api/issues/{id}/comments/` — list comments for an issue

Frontend note
Point your frontend requests at `http://localhost:8000/api/` (or change host/port as needed). Make sure to send Authorization: `Bearer <access_token>` for protected endpoints.
