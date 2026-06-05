"""
Blog Router
Handles blog CRUD operations, likes, and comments
"""
from fastapi import APIRouter, HTTPException, status, Depends, UploadFile, File, Form
from typing import Optional, List
import os
import shutil
from pathlib import Path
import uuid

from database.models import (
    BlogCreate, BlogUpdate, BlogResponse, BlogListResponse,
    BlogDetailResponse, CommentCreate, CommentResponse, MessageResponse
)
from app.auth import get_current_user, get_current_user_optional
from database.crud import (
    create_blog, get_blog_by_id, get_blogs, update_blog,
    delete_blog, like_blog, create_comment, get_comments_by_blog,
    get_comment_by_id, delete_comment, get_blog_comments_count
)

router = APIRouter()

# Upload configuration
UPLOAD_DIR = Path("app/static/uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

def save_upload_file(upload_file: UploadFile) -> str:
    """Save uploaded file and return path"""
    # Validate file extension
    file_ext = Path(upload_file.filename).suffix.lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type not allowed. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )
    
    # Generate unique filename
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = UPLOAD_DIR / unique_filename
    
    # Save file
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)
    
    # Return relative path for web access
    return f"/static/uploads/{unique_filename}"

@router.get("", response_model=BlogListResponse)
async def get_blog_feed(
    section: Optional[str] = None,
    university: Optional[str] = None,
    author_id: Optional[str] = None,
    page: int = 1,
    limit: int = 10,
    current_user: dict = Depends(get_current_user_optional)
):
    """
    Get paginated blog feed with optional filters
    """
    current_user_id = current_user["id"] if current_user else None
    
    blogs, total = get_blogs(
        section=section,
        university=university,
        author_id=author_id,
        page=page,
        limit=limit,
        current_user_id=current_user_id
    )
    
    # Add comment counts
    for blog in blogs:
        blog["comments_count"] = get_blog_comments_count(blog["id"])
    
    has_more = (page * limit) < total
    
    return BlogListResponse(
        blogs=blogs,
        total=total,
        page=page,
        limit=limit,
        has_more=has_more
    )

@router.get("/{blog_id}", response_model=BlogDetailResponse)
async def get_blog_detail(
    blog_id: str,
    current_user: dict = Depends(get_current_user_optional)
):
    """
    Get blog details with comments
    """
    current_user_id = current_user["id"] if current_user else None
    
    blog = get_blog_by_id(blog_id, current_user_id)
    if not blog:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Blog not found"
        )
    
    # Get comments
    comments = get_comments_by_blog(blog_id, current_user_id)
    
    # Add comment count
    blog["comments_count"] = len(comments)
    
    return BlogDetailResponse(blog=blog, comments=comments)

@router.post("", response_model=BlogResponse, status_code=status.HTTP_201_CREATED)
async def create_blog_post(
    title: str = Form(...),
    content: str = Form(...),
    section: str = Form(...),
    images: List[UploadFile] = File(default=[]),
    current_user: dict = Depends(get_current_user)
):
    """
    Create a new blog post with optional images
    """
    # Save uploaded images
    image_paths = []
    for image in images:
        if image.filename:  # Check if file was actually uploaded
            image_path = save_upload_file(image)
            image_paths.append(image_path)
    
    # Create blog
    blog = create_blog(
        title=title,
        content=content,
        author_id=current_user["id"],
        author_username=current_user["username"],
        author_role=current_user["role"],
        author_university=current_user["university"],
        section=section,
        images=image_paths
    )
    
    blog["comments_count"] = 0
    return blog

@router.put("/{blog_id}", response_model=BlogResponse)
async def update_blog_post(
    blog_id: str,
    blog_data: BlogUpdate,
    current_user: dict = Depends(get_current_user)
):
    """
    Update a blog post (owner only)
    """
    # Get existing blog
    blog = get_blog_by_id(blog_id, current_user["id"])
    if not blog:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Blog not found"
        )
    
    # Check ownership
    if blog["author_id"] != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this blog"
        )
    
    # Update blog
    update_data = blog_data.dict(exclude_unset=True)
    if update_data:
        updated_blog = update_blog(blog_id, update_data)
        updated_blog["comments_count"] = get_blog_comments_count(blog_id)
        return updated_blog
    
    return blog

@router.delete("/{blog_id}", response_model=MessageResponse)
async def delete_blog_post(
    blog_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Delete a blog post (owner only)
    """
    # Get existing blog
    blog = get_blog_by_id(blog_id, current_user["id"])
    if not blog:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Blog not found"
        )
    
    # Check ownership
    if blog["author_id"] != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this blog"
        )
    
    # Delete blog images
    for image_path in blog.get("images", []):
        try:
            file_path = Path("app") / image_path.lstrip("/")
            if file_path.exists():
                file_path.unlink()
        except:
            pass
    
    # Delete blog
    delete_blog(blog_id)
    
    return MessageResponse(message="Blog deleted successfully")

@router.post("/{blog_id}/like", response_model=MessageResponse)
async def toggle_like_blog(
    blog_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Toggle like on a blog post
    """
    result = like_blog(blog_id, current_user["id"])
    
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Blog not found"
        )
    
    message = "Liked" if result["liked"] else "Unliked"
    return MessageResponse(message=f"{message} successfully")

@router.post("/{blog_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
async def add_comment(
    blog_id: str,
    comment_data: CommentCreate,
    current_user: dict = Depends(get_current_user)
):
    """
    Add a comment to a blog post
    """
    # Check if blog exists
    blog = get_blog_by_id(blog_id)
    if not blog:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Blog not found"
        )
    
    # Create comment
    comment = create_comment(
        blog_id=blog_id,
        author_id=current_user["id"],
        author_username=current_user["username"],
        text=comment_data.text
    )
    
    return comment

@router.delete("/comments/{comment_id}", response_model=MessageResponse)
async def delete_comment_endpoint(
    comment_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Delete a comment (owner only)
    """
    # Get comment
    comment = get_comment_by_id(comment_id)
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found"
        )
    
    # Check ownership
    if str(comment["author_id"]) != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this comment"
        )
    
    # Delete comment
    delete_comment(comment_id)
    
    return MessageResponse(message="Comment deleted successfully")
