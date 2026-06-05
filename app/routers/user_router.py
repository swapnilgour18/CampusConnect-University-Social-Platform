"""
User Router
Handles user profile operations and follow/unfollow
"""
from fastapi import APIRouter, HTTPException, status, Depends
from bson import ObjectId

from database.models import UserProfile, MessageResponse
from app.auth import get_current_user
from database.crud import (
    get_user_by_id, follow_user, unfollow_user,
    is_following, get_blogs, get_user_blogs_count,
    get_user_by_username
)

router = APIRouter()

@router.get("/{user_id}", response_model=UserProfile)
async def get_user_profile(user_id: str, current_user: dict = Depends(get_current_user)):
    """
    Get user profile by ID
    """
    user = get_user_by_id(user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Add blog count
    user["blogs_count"] = get_user_blogs_count(user_id)
    
    # Check if current user is following this user
    if current_user["id"] != user_id:
        user["is_following"] = is_following(current_user["id"], user_id)
    
    return user

@router.get("/username/{username}", response_model=UserProfile)
async def get_user_profile_by_username(username: str, current_user: dict = Depends(get_current_user)):
    """
    Get user profile by username
    """
    user_doc = get_user_by_username(username)
    
    if not user_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    from database.schemas import user_helper
    user = user_helper(user_doc)
    
    # Add blog count
    user["blogs_count"] = get_user_blogs_count(user["id"])
    
    # Check if current user is following this user
    if current_user["id"] != user["id"]:
        user["is_following"] = is_following(current_user["id"], user["id"])
    
    return user

@router.post("/{user_id}/follow", response_model=MessageResponse)
async def toggle_follow(user_id: str, current_user: dict = Depends(get_current_user)):
    """
    Follow or unfollow a user
    """
    # Check if trying to follow self
    if current_user["id"] == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot follow yourself"
        )
    
    # Check if user exists
    target_user = get_user_by_id(user_id)
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Check if already following
    if is_following(current_user["id"], user_id):
        # Unfollow
        unfollow_user(current_user["id"], user_id)
        return MessageResponse(message="Unfollowed successfully", success=True)
    else:
        # Follow
        follow_user(current_user["id"], user_id)
        return MessageResponse(message="Followed successfully", success=True)
