from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import media

app = FastAPI(title="Media Downloader API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(media.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
