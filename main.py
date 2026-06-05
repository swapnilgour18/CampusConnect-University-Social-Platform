"""
CampusConnect - Main Application Entry Point
FastAPI application with router registration and configuration
"""
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path

from app.routers import auth_router, blog_router, user_router, page_router
from database.db import connect_to_mongo, close_mongo_connection

# Create FastAPI app
app = FastAPI(
    title="CampusConnect",
    description="A social platform for university communities",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# Setup Jinja2 templates
templates = Jinja2Templates(directory="app/templates")

# Event handlers
@app.on_event("startup")
async def startup_db_client():
    """Connect to MongoDB on startup"""
    connect_to_mongo()
    print("Connected to MongoDB")
    print("CampusConnect is running at http://localhost:8000")

@app.on_event("shutdown")
async def shutdown_db_client():
    """Close MongoDB connection on shutdown"""
    close_mongo_connection()
    print("👋 Disconnected from MongoDB")

# Include routers
app.include_router(auth_router.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(user_router.router, prefix="/api/users", tags=["Users"])
app.include_router(blog_router.router, prefix="/api/blogs", tags=["Blogs"])
app.include_router(page_router.router, tags=["Pages"])

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "CampusConnect"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
