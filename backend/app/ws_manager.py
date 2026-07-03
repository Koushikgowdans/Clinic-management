import json
from typing import Iterable, Optional
from fastapi import WebSocket


class ConnectionManager:
    """Tracks active websocket clients, each tied to a logged-in user id, so
    notifications can be sent to specific people instead of everyone."""

    def __init__(self):
        self.active_connections: dict[WebSocket, int] = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        self.active_connections[websocket] = user_id

    def disconnect(self, websocket: WebSocket):
        self.active_connections.pop(websocket, None)

    async def send_to_users(self, user_ids: Iterable[Optional[int]], payload: dict):
        """Send `payload` to every open connection belonging to any of `user_ids`
        (None values are ignored, e.g. an unlinked doctor/patient profile)."""
        targets = {uid for uid in user_ids if uid is not None}
        if not targets:
            return
        stale = []
        for ws, uid in list(self.active_connections.items()):
            if uid in targets:
                try:
                    await ws.send_text(json.dumps(payload))
                except Exception:
                    stale.append(ws)
        for ws in stale:
            self.disconnect(ws)


manager = ConnectionManager()
