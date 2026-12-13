# TerraOS · TerraPod Hackathon Prototype

A responsive farm command center and universal robot integration demo for TerraPod.

## What is included
- TerraOS dashboard: farm map, field alerts, soil / power indicators, tasks, AI helper and robot panel.
- TerraOS formal field operations console: rover scope, safety boundary and accountable field workflow.
- Universal Device Connector: MQTT/Wi-Fi, serial, Bluetooth, LoRaWAN, ROS, Python, Arduino and REST bridge options.
- Local gateway APIs for robot status, telemetry and commands.

## Run locally

Requirements: Node.js 18+.

```bash
npm start
```

Then open http://127.0.0.1:4180.

## API contract
- `GET /api/v1/robot/status`
- `POST /api/v1/telemetry`
- `POST /api/v1/robot/commands`

Supported demo commands:
- `start_irrigation`
- `run_crop_scan`
- `return_to_base`

See [INTEGRATION.md](INTEGRATION.md) for the connector boundary and [TEAM_READY.md](TEAM_READY.md) for the prepared demo / Q&A.

## Handoff note
The UI and gateway are transport-agnostic. To connect the physical rover, add a small bridge for its existing firmware or control program; no dashboard rewrite is required. Keep E-stop, collision avoidance and motor limits on the rover.
