from app.routes.data_routes import router as data_router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Create the Nexora AI application
app = FastAPI(
    title="Nexora AI",
    description="Autonomous Business Intelligence and Predictive Analytics Platform",
    version="1.0.0"
)

# Allow communication with the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Welcome route
@app.get("/")
def home():
    return {
        "message": "Welcome to Nexora AI!",
        "status": "Backend is running successfully"
    }

# Health check route
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "Nexora AI"
    }    

app.include_router(data_router)
