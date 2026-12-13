# TerraOS Delivery Status

## Completed mechanisms
- Public TerraOS field operations console
- Hardware-neutral telemetry endpoint (`POST /api/v1/telemetry`)
- Command request endpoint (`POST /api/v1/robot/commands`)
- Event history endpoint with date filters (`GET /api/v1/history?from=YYYY-MM-DD&to=YYYY-MM-DD`)
- CSV export (`GET /api/v1/export.csv`)
- Server-Sent Events real-time feed (`GET /api/v1/stream`)
- Persistent selectable field-site registry and surveyed boundary save API (`GET` / `POST` `/api/v1/sites`)
- Actual University of Mauritius Réduit base map, street/satellite switch, map expansion, and boundary drawing workflow
- Cloud persistence adapter prepared for Supabase (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`)
- Integration and handoff page (`/handoff.html`)

## Activates after rover connection
- Physical telemetry: rover controller posts measured data to `/api/v1/telemetry`.
- Physical commands: rover bridge consumes approved command requests and controls motors/pump/navigation locally.
- Live display: web client subscribes to `/api/v1/stream`; MQTT may bridge rover-to-cloud in the field.

## Safety boundary
Local emergency stop, collision avoidance, motor-driver interlocks, and pump safety remain on the physical rover controller.
