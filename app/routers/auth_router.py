"""
Authentication Router
Handles user signup, login, and authentication
"""
from fastapi import APIRouter, HTTPException, status, Response
from fastapi.responses import JSONResponse

from database.models import SignupRequest, LoginRequest, TokenResponse, UserProfile, MessageResponse
from app.auth import hash_password, verify_password, create_access_token, get_current_user
from database.crud import create_user, get_user_by_username, get_user_by_email
from fastapi import Depends

router = APIRouter()

@router.post("/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def signup(signup_data: SignupRequest):
    """
    Create a new user account
    """
    # Convert username and email to lowercase
    username_lower = signup_data.username.lower()
    email_lower = signup_data.email.lower()

    # Check if username already exists
    existing_user = get_user_by_username(username_lower)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    # Check if email already exists
    existing_email = get_user_by_email(email_lower)
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Hash password
    password_hash = hash_password(signup_data.password)
    
    # Create user
    user = create_user(
        username=username_lower,
        email=email_lower,
        password_hash=password_hash,
        role=signup_data.role.value,
        university=signup_data.university,
        bio=signup_data.bio or ""
    )
    
    # Create access token
    access_token = create_access_token(data={"sub": user["id"]})
    
    return TokenResponse(
        access_token=access_token,
        user=user
    )

@router.post("/login", response_model=TokenResponse)
async def login(login_data: LoginRequest):
    """
    Login with username and password
    """
    # Get user by username
    user = get_user_by_username(login_data.username)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )
    
    # Verify password
    if not verify_password(login_data.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )
    
    # Create user dict (without password_hash)
    from database.schemas import user_helper
    user_data = user_helper(user)
    
    # Create access token
    access_token = create_access_token(data={"sub": user_data["id"]})
    
    return TokenResponse(
        access_token=access_token,
        user=user_data
    )

@router.get("/me", response_model=UserProfile)
async def get_current_user_profile(current_user: dict = Depends(get_current_user)):
    """
    Get current authenticated user profile
    """
    return current_user

@router.post("/logout", response_model=MessageResponse)
async def logout():
    """
    Logout (client should remove token)
    """
    return MessageResponse(message="Logged out successfully")
