# SHORLESS — Security & Privacy

1. **Authentication & Password Hashing:** Passwords hashed with `bcrypt` (12 rounds). Stateless JWT (`HS256`, configurable secret and expiration).
2. **Backend RBAC:** Enforced via FastAPI dependencies (`require_roles`). Unauthorized access returns `403 Forbidden` regardless of frontend state.
3. **Geospatial Privacy:** Exact coordinates are stored privately. Public map endpoints (`/map/complaints`, `/map/hotspots`) snap coordinates onto a ~300m grid and omit all PII (`user_id`, email, name).
4. **Evidence Protection:** Files are validated by extension, MIME type, and size limit (`MAX_UPLOAD_MB`), saved under UUID filenames outside public web roots, checked against path traversal, and served only via expiring HMAC-SHA256 signed URLs.
5. **Explicit Consent Gates:** Microphone logging, raw audio evidence upload, and AI audio classification all reject requests lacking explicit consent flags (`400 Bad Request`).
6. **Data Retention & Deletion:** Raw audio evidence defaults to a 30-day retention expiry (`RAW_AUDIO_RETENTION_DAYS`). Users can deactivate and anonymize their own account via `DELETE /api/v1/auth/me`.
7. **Rate Limiting & CORS:** Sliding-window per-IP rate limiting middleware (`429 Too Many Requests`) and explicit origin allow-list via `CORS_ORIGINS`.
8. **Audit Logging:** Registrations, complaint creations, evidence uploads, status changes, assignments, and self-deletions are recorded in `audit_logs`.
