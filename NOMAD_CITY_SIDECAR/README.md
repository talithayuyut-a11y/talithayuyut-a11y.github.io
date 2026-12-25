# Dungeon Lava — separate stateless city presence service
This folder is an independent Node Web Service. It does not import or change the existing multiplayer/auth/save backend. Never configure the existing `dungeon-lava-online` service to point here.

## Render setup
- New Web Service, same GitHub repository, **Root Directory: NOMAD_CITY_SIDECAR**.
- Runtime Node; free instance, no persistent disk, no secret values, no paid addons. Existing server remains untouched. Select same region as old service if available.
- Build Command: `npm ci --omit=dev --ignore-scripts`
- Start Command: `npm start` (runs node start.js)
- Health Check Path: `/healthz`
- Environment: PORT is assigned by Render; no AUTH_SECRET or username/password/token configuration needed. Production code fixes introspection host to `https://dungeon-lava-online.onrender.com/auth/me` and accepted Browser Origin to `https://talithayuyut-a11y.github.io`.
- Do not edit the old service’s config, trigger its deploy/restart, move its root, change account/saves, or apply a blueprint to it. Use a repo commit marked `[skip render]` for old service safety; create the new service manually (confirm old service does not deploy). Treat the free quota as shared across all free instances. Enabling a separate free service can increase shared usage; no guaranteed uptime; cold starts are expected. Do not add a keep-alive to avoid free-sleep limits.

## Frontend enable gate
The separate frontend patch initially contains `const CITY_SIDECAR_ORIGIN_R71=null;` (sidecar disabled). Only after the new service URL and `/healthz` visibly show the exact protocol below, set that single source-level constant to **the actual verified HTTPS Render origin only**, e.g. `const CITY_SIDECAR_ORIGIN_R71='https://YOUR-ACTUAL-SERVICE.onrender.com';`. Do not trust URL/query/localStorage-supplied endpoint values. Do not write the bearer token to logs or test with user’s real account without authorization. The client still verifies health each connection before making WSS connection; if sidecar is unavailable it tries the old verified city capability, otherwise shows unavailable and does not send token to an unverified destination.

Expected HTTP GET /healthz JSON fields:
```
{"ok":true,"service":"Dungeon Lava city presence sidecar","cityPresence":{"version":1,"protocol":"nomad-city-v1","authMode":"upstream-auth-me","partyMode":"none","capacity":64,"totalCapacity":96,"maxNear":12,"realms":["S88","S89","PUBLIC"]}}
```
Health check uses no token; only the actual city join calls original GET /auth/me with the validated bearer. The remote verification host/path are fixed, redirects disallowed, 4-second timeout, response cap. The sidecar never calls any auth write or save endpoint.

## Known limits and security
Only client-reported display positions, no effects on damage/rewards/quests/trading/party. A process-random HMAC derives pseudonyms by realm. Username from the remote verified response is discarded immediately after deriving internal account identity; the token remains only in active socket runtime memory for revalidation and is cleared on disconnect/revocation. No persistent storage; aliases change after sidecar restart. Same account cannot join two realms concurrently; positional data limited to realm and near radius/count cap. No chat or private party membership is shared; no client-claimed party identifier is accepted. Client pauses this public sidecar whenever an existing private party is connected because sidecar cannot verify party membership. The old verified integrated backend remains the only path that can identify same-party duplicate avatars. Origin validation and local fixture tests do not guarantee a bot cannot spoof Origin outside a browser; valid bearer required regardless. Existing old backend may have ephemeral storage/token secret and could lose data on restart; this project does not fix that and must not restart it.
