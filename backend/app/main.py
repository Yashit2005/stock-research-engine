from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from .models import AgentEvent
from .orchestrator import run_analysis

app = FastAPI(title="Multi-Agent Stock Research Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.websocket("/ws/analyze/{ticker}")
async def analyze_ws(websocket: WebSocket, ticker: str):
    await websocket.accept()

    async def on_event(agent: str, status: str, message: str, data: dict | None):
        event = AgentEvent(agent=agent, status=status, message=message, data=data)
        await websocket.send_json({"type": "agent_event", "payload": event.model_dump()})

    try:
        result = await run_analysis(ticker, on_event)
        await websocket.send_json({"type": "result", "payload": result.model_dump()})
    except Exception as exc:
        await websocket.send_json({"type": "error", "payload": {"message": str(exc)}})
    finally:
        try:
            await websocket.close()
        except RuntimeError:
            pass
