# TerraPod Universal Integration Contract

The dashboard only uses this stable API. A robot-specific connector translates its native transport into this contract.

## Dashboard API
- GET /api/v1/robot/status → normalized robot state.
- POST /api/v1/robot/commands with { "command": "start_irrigation" | "run_crop_scan" | "return_to_base" } → command request.
- POST /api/v1/telemetry → connector sends normalized telemetry, e.g. { "battery": 78, "activity": "Patrolling Field A", "position": "32%" }.

## Connector boundary
The connector can be changed without changing the dashboard:
- MQTT / Wi-Fi: subscribe to robot telemetry and publish commands.
- Serial / USB / Bluetooth: local gateway translates bytes into this API.
- LoRa / LoRaWAN: gateway decodes uplinks and posts telemetry; queues downlinks.
- Existing ROS / Python / Arduino control program: a small bridge invokes the existing commands and calls this API.

Safety-critical drive, collision avoidance, emergency stop, and limits remain on the robot. The dashboard requests a mission; it must never bypass local safety control.
