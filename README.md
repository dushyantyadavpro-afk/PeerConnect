# PeerConnect — Collaborative Study Hub
Student: Dushyant Yadav. Add verified group member names, SAP IDs and actual contributions before submission.

## Run
Serve this folder with VS Code Live Server or `python3 -m http.server 8000`, then open localhost:8000. Internet is needed for the Trystero module and signaling. Open on two devices using the deployed HTTPS URL, enter different names and the same room/password, and send messages.

## Design and course problems
- Late joiners: exchange bounded history on peer connection.
- Refresh: localStorage stores room-specific history (not encrypted at rest).
- Ordering: Lamport counter and deterministic ID tie-break.
- Duplicates: Map keyed by unique message ID.
- Malicious input: validate fields, bound message count and text length, render with textContent. This is not comprehensive abuse protection.
- Strangers: optional Trystero room password; use unpredictable room codes.

## Libraries
Trystero 0.26.0 via esm.run, WebRTC and library-provided public signaling/STUN infrastructure. No application backend. Strict networks may block connections; try a hotspot. No custom TURN fallback. Display names are not authenticated. History is limited to 1000 messages per room.

## Test checklist (not yet executed)
Two devices exchange messages; refresh and check history; join late and check history; reconnect and check duplicates; send simultaneous messages and compare order; send literal HTML and verify plain text; test mobile layout. Record actual results and screenshots.

## Submission
Fork https://github.com/Yogeshrathia07/P2P_App once per group. Add three group members as collaborators. Place these files under submissions/<group-name>/ only. Each member must make their own genuine commits. Enable Pages from main / root. Open a PR to upstream main with group name, project title, member names/SAP IDs and live link. Add screenshots and at least five actual development problems with causes, attempted fixes and final solutions; do not invent these. This starter has not been tested with live peers.
