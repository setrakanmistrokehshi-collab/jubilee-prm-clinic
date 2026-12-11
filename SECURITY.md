# Security policy

## Implemented controls

- Helmet CSP, HSTS, frame denial, nosniff, referrer policy and permissions policy.
- Exact frontend origin allowlist with credentials; unknown origins are rejected.
- Production HTTPS enforcement and secure HttpOnly cookies.
- JOSE HS256 sessions with issuer, expiry, unique `jti`, token version, logout revocation, and 7-day maximum lifetime.
- Argon2id password hashing with 64 MiB memory, cost 3, parallelism 4, password complexity, 5-attempt account lockout, and generic login failures.
- Backend RBAC for `admin`, `doctor`, `receptionist`, and `nurse`.
- Authentication is enforced by every protected router; public exceptions are limited to login, health, and signature-verified WhatsApp webhooks.
- Doctor records are scoped to their assigned clinician, and doctor/nurse patient updates are limited to permitted clinical fields.
- Zod validation, strict unknown-field rejection, Mongo sanitization, HTML sanitization, and bounded inputs.
- AES-256-GCM encryption for patient phone/email with an HMAC phone search hash.
- Immutable AuditLog records for sensitive reads/writes, exports, payment, and administration.
- Soft-delete patient records and minimize API responses through pagination and projections.
- WhatsApp HMAC-SHA256 signature verification, inbound message dedupe, template allowlist, phone validation, and send/broadcast limits.
- Global API, login, WhatsApp send, broadcast, and search rate limits.
- PDF and Excel-compatible report exports without unsafe HTML.
- No secrets in frontend code or browser storage.

## Secret rotation

1. Generate a new secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` (use 32 bytes for encryption).
2. Set the new value in the hosting provider, deploy, and invalidate all sessions by incrementing user `tokenVersion` when rotating `JWT_SECRET`.
3. For `ENCRYPTION_KEY`, perform a controlled re-encryption migration before retiring the old key; do not overwrite encrypted patient fields.
4. Rotate Meta tokens/app secrets in Meta, update the provider environment, and verify signed webhook delivery.
5. Revoke old credentials and inspect provider/API logs for unexpected use.

## OWASP ZAP

Run a baseline scan against staging, authenticate a test account, run an authenticated active scan, then rerun the baseline. Test only synthetic records. Expected result: zero High and zero Medium findings. Any finding must be triaged with evidence and fixed or formally accepted by the owner.

## Operational limits

This application provides technical safeguards but is not a healthcare compliance certification. Before real clinical use, complete jurisdiction-specific privacy, retention, consent, incident response, access review, business-associate/vendor, backup, disaster recovery, and clinical governance assessments.
