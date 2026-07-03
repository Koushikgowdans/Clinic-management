from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, Depends
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from ..database import get_db
from ..auth import SECRET_KEY, ALGORITHM, get_user_by_email
from ..ws_manager import manager

router = APIRouter()


@router.websocket("/ws/notifications")
async def websocket_endpoint(websocket: WebSocket, token: str = Query(None), db: Session = Depends(get_db)):
    # WebSocket handshakes can't carry custom Authorization headers from the
    # browser, so the JWT is passed as a query param instead: ?token=...
    user = None
    if token:
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            email = payload.get("sub")
            if email:
                user = get_user_by_email(db, email)
        except JWTError:
            user = None

    if not user:
        await websocket.close(code=4401)  # policy violation / unauthenticated
        return

    await manager.connect(websocket, user.id)
    try:
        while True:
            # Client doesn't need to send anything; keep the connection alive.
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
