# SHORLESS — API Documentation

Base URL: `/api/v1`  
Interactive Swagger UI: `/docs` · ReDoc: `/redoc`

## Authentication

All protected endpoints expect:

```http
Authorization: Bearer <access_token>
```

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new `CITIZEN` account |
| `POST` | `/auth/login` | Public | Authenticate and receive JWT token |
| `GET` | `/auth/me` | Bearer | Return current user profile |
| `DELETE` | `/auth/me` | Bearer | Soft-delete and anonymize own account |

## Noise Measurements

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/noise/measurements` | Bearer | Save ambient noise estimate (requires `consent_microphone: true`) |
| `GET` | `/noise/measurements` | Bearer | List current user's saved measurements |

## Complaints & Evidence

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/complaints` | Bearer | Submit a complaint (auto-blurs public coords, assigns cluster, refreshes hotspots) |
| `GET` | `/complaints` | Bearer | Paginated list of current user's complaints |
| `GET` | `/complaints/{id}` | Owner / Staff | Complaint details + timeline + signed evidence links |
| `POST` | `/complaints/{id}/evidence` | Owner / Staff | Upload validated audio/image/video evidence |
| `GET` | `/complaints/evidence/{id}/download` | Signed URL | Download evidence with valid HMAC `exp` & `sig` |
| `POST` | `/complaints/{id}/follow-ups` | Owner / Staff | Append follow-up note to complaint timeline |

## Geospatial Maps (Privacy-Preserving)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/map/hotspots` | Public | Aggregated ~300m grid cells & recurring hotspot status |
| `GET` | `/map/complaints` | Public | Blurred coordinates & categories only (zero PII) |
| `GET` | `/map/clusters` | Public | Collective incident clusters |

## AI Audio Intelligence

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/ai/classify` | Optional Bearer | Analyze PCM WAV clip with explicit consent (`consent_audio_analysis=true`) |
| `GET` | `/ai/analyses/{id}` | Public | Retrieve saved analysis record |

## Community & Notifications

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/community/summary` | Public | City-level aggregate stats & initiatives |
| `POST` | `/community/reports` | Bearer | Create a community awareness initiative |
| `POST` | `/community/reports/{id}/support` | Bearer | Support a community initiative |
| `GET` | `/notifications` | Bearer | List current user's notifications |
| `PATCH` | `/notifications/{id}/read` | Bearer | Mark notification as read |

## Administration (Backend RBAC Enforced)

| Method | Endpoint | Roles | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/dashboard` | Staff | Real KPI metrics, trends, and distributions |
| `GET` | `/admin/complaints` | Staff | Searchable/filterable complaint queue |
| `PATCH` | `/admin/complaints/{id}/status` | Staff | Transition complaint status & notify citizen |
| `POST` | `/admin/complaints/{id}/assign` | Mod / Admin | Assign complaint to a partner or staff user |
| `POST` | `/admin/complaints/{id}/notes` | Staff | Add internal administrative note |
| `GET` | `/admin/analytics` | Staff | Hourly & locality distributions |
| `GET` | `/admin/users` | Mod / Admin | List active accounts |
| `GET` | `/admin/audit-logs` | Super Admin | Immutable audit trail |
