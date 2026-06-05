"""
Page Router
Serves HTML pages using Jinja2 templates
"""
from fastapi import APIRouter, Request, Depends
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse

from app.auth import get_current_user_optional

router = APIRouter()
templates = Jinja2Templates(directory="app/templates")

@router.get("/", response_class=HTMLResponse)
async def home_page(request: Request):
    """
    Home page with blog feed
    """
    return templates.TemplateResponse("index.html", {"request": request})

@router.get("/login", response_class=HTMLResponse)
async def login_page(request: Request):
    """
    Login and signup page
    """
    return templates.TemplateResponse("auth.html", {"request": request})

@router.get("/profile/{username}", response_class=HTMLResponse)
async def profile_page(request: Request, username: str):
    """
    User profile page
    """
    return templates.TemplateResponse("profile.html", {
        "request": request,
        "username": username
    })
