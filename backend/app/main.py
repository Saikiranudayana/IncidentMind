import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routes import incidents, memory, health, demo

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("IncidentMind")

# Create database tables automatically on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="IncidentMind API",
    description="Hindsight-Powered Incident Response Agent Backend",
    version="1.0.0"
)

# Enable CORS for local frontend development (Vite default port 5173, etc.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(incidents.router)
app.include_router(memory.router)
app.include_router(health.router)
app.include_router(demo.router)

@app.get("/")
def root():
    return {
        "app": "IncidentMind API",
        "version": "1.0.0",
        "description": "Hindsight-Powered Incident Response Agent",
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
