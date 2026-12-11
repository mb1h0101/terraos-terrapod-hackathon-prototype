# TerraPod team-ready brief

## What we can already show
1. A TerraOS command center matching the supplied dark dashboard direction: map, field status, sensors, energy, tasks, robot panel, AI assistant and mission actions.
2. A TerraPod student-prototype view explaining the rover, system boundary, and hackathon demo flow.
3. A universal device connector view that supports MQTT/Wi-Fi, serial, Bluetooth, LoRaWAN, ROS, Python, Arduino or REST bridges without redesigning the dashboard.
4. A working local gateway: status, telemetry, and three mission commands.

## Questions the team is likely to ask — prepared answers
- **Can it connect to our robot?** Yes. The dashboard integrates with one normalized gateway contract; only a connector is adapted to their current robot software or transport.
- **Must we rebuild our firmware?** No. A bridge can translate existing commands/telemetry into the contract.
- **What can the website show?** Position/route, battery, operating mode, soil/crop readings, irrigation status, solar/power and missions.
- **What can it command?** Demo commands are irrigation, crop scan and return-to-base. New safe mission names can be added in the connector.
- **What happens if connection drops?** UI shows connector status; the rover keeps local safety, emergency-stop and motion control. The dashboard never bypasses these controls.
- **Can we use it in the hackathon?** Yes. Demo mode can use the test telemetry button if the physical robot is not ready; a real bridge can replace it without changing the UI.
- **What is still needed to control the physical rover?** Access to its existing command/telemetry interface or source code, so the small bridge can be mapped. No UI redesign or new product discovery is required.

## Demo script
1. Open dashboard and point out Field D alert.
2. Click the AI assistant prompt: it explains the threshold.
3. Open Device Connector and show supported integration choices.
4. Send Test telemetry; dashboard updates TP-01.
5. Dispatch irrigation; status and rover location update.
6. Open Student Prototype to explain scope and safety boundary.
