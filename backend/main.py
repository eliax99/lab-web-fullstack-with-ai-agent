import os
import asyncio
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# -------------------
# CORS
# -------------------
ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------
# AUTH (demo)
# -------------------
security = HTTPBearer()
DEMO_TOKEN = os.getenv("DEMO_TOKEN", "demo-token-12345")


def get_current_user(creds: HTTPAuthorizationCredentials = Depends(security)):
    if creds.credentials != DEMO_TOKEN:
        raise HTTPException(status_code=401, detail="Token inválido")
    return {"user": "demo"}


# -------------------
# MODELOS
# -------------------
class ChatInput(BaseModel):
    message: str
    session_id: str


# -------------------
# AGENTE MOCK (SUSTITUIR POR LANGGRAPH D1)
# -------------------
class FakeAgent:
    async def astream(self, inputs, config=None):
        text = f"Respuesta del agente a: {inputs['messages'][0]['content']}"
        for word in text.split():
            await asyncio.sleep(0.15)
            yield {"messages": [{"content": word + " "}]}


agente = FakeAgent()


# -------------------
# ENDPOINT STREAMING
# -------------------
@app.post("/api/chat/stream")
async def chat_stream(body: ChatInput, user=Depends(get_current_user)):
    async def generar():
        async for chunk in agente.astream(
            {"messages": [{"role": "user", "content": body.message}]},
            config={"configurable": {"thread_id": body.session_id}},
        ):
            if "messages" in chunk:
                content = chunk["messages"][-1].get("content", "")
                if content:
                    safe = content.replace("\n", "\\n")
                    yield f"data: {safe}\n\n"

        yield "data: [DONE]\n\n"

    return StreamingResponse(
        generar(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


# -------------------
# HEALTHCHECK
# -------------------
@app.get("/health")
def health():
    return {"status": "ok"}