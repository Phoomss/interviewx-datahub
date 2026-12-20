from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.config import settings
from src.routers import (
    authentic,
    health,
    interview_datasets,
    interview_evaluation,
    parser,
    quality,
    rag_grounding,
    stage4_evaluation,
    synthetic,
    training,
)

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Internal AI and Document Processing Service for InterviewX DataHub",
)

allowed_origins = [
    o.strip() for o in settings.cors_allowed_origins.split(",") if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type", "x-internal-service-key", "Authorization"],
)

app.include_router(health.router)
app.include_router(parser.router)
app.include_router(synthetic.router)
app.include_router(training.router)
app.include_router(authentic.router)
app.include_router(quality.router)
app.include_router(interview_datasets.router)
app.include_router(interview_evaluation.router)
app.include_router(rag_grounding.router)
app.include_router(stage4_evaluation.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("src.main:app", host="0.0.0.0", port=settings.port, reload=True)
