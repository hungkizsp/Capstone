import os
from fastapi import FastAPI

app = FastAPI(title="UP2D-RA AI Worker", version="0.1.0")


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "up2d-ra-ai-worker",
        "data_root_configured": bool(os.getenv("DATA_ROOT")),
    }
