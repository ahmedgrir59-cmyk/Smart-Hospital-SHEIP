# SHEIP research backend

FastAPI 3.0.0 (application API version) source from the original Real Backend Bridge.
This is a local research prototype; not a clinical decision or emergency dispatch system.

## Architecture

The original engine trains from a local hospital-discharge CSV, using DBSCAN and
fuzzy c-means, SVM, SHAP (with sensitivity fallback), ARIMA-family forecasting,
nearest-neighbor retrieval, and a seven-route decision workflow. Hospital capacity
and readiness are estimates derived from historical records, not live operational
measurements. Dispatch creates an in-memory record; no ambulance provider is connected.
The chat uses deterministic symptom matching plus the prediction pipeline, not an LLM.

## Run locally on Windows

From the repository root, after providing the permitted local dataset described in
[data/README.md](data/README.md):

```cmd
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe run_api.py
```

Swagger: http://127.0.0.1:8000/docs
Health: http://127.0.0.1:8000/health

Startup requires the CSV and trains the engine; source-only installation does not
constitute a functioning demo. Dependency versions are inherited minimums, not a
reproduced lockfile.

## API

- GET `/`, `/health`, `/training/summary`, `/stats`
- POST `/predict`, `/dispatch`, `/agent/chat`
- GET `/patients/{national_id}`, `/hospitals/status`, `/hospitals/nearest`
- GET `/audit/logs`, `/predictions`, `/dashboard`

The patient path accepts known research study IDs, not actual national IDs.
Unknown lookup IDs are rejected. Prediction still uses research-data feature
fallbacks and must not be interpreted as a real patient's clinical risk.

## Frontend status

The public React frontend remains in its original offline demo mode. Its API
service has matching route names, but several responses require adapters (for
example, hospital lists and audit logs are wrapped in objects by this API).
Enabling the API is a separate integration task. This source release does not
claim that the existing demo is connected to the backend.

## Public release scope

The active API and engine are retained; legacy Streamlit dashboards, external
messaging integrations, credentials, datasets and artifacts are not included.
The local listener is restricted to loopback and CORS to the original localhost
development origins. Unknown patient lookups no longer return unrelated records.
No claim of production security or clinical validation is made. Do not expose
this unauthenticated API to a network or use it with real patient data.
