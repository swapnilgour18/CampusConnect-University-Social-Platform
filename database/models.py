"""
Pydantic Models for Request/Response Validation
"""
from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List
from datetime import datetime
from enum import Enum

class RoleEnum(str, Enum):
    """User role enumeration"""
    STUDENT = "student"
    FACULTY = "faculty"
    CLUB = "club"

class SectionEnum(str, Enum):
    """Blog section enumeration"""
    STUDENT = "student"
    FACULTY = "faculty"
    CLUB = "club"
    GLOBAL = "global"

# ========== Auth Models ==========

class SignupRequest(BaseModel):
    """User signup request"""
    username: str = Field(..., min_length=3, max_length=30)
    email: EmailStr
    password: str = Field(..., min_length=8)
    role: RoleEnum
    university: str = Field(..., min_length=2)
    bio: Optional[str] = None
    
    @validator('username')
    def username_alphanumeric(cls, v):
        if not v.replace('_', '').replace('-', '').isalnum():
            raise ValueError('Username must be alphanumeric (with _ or - allowed)')
        return v.lower()
    
    @validator('password')
    def password_strength(cls, v):
        import re
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one number')
        if not re.search(r'[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]', v):
            raise ValueError('Password must contain at least one special character (!@#$%^&*...)')
        return v

class LoginRequest(BaseModel):
    """User login request"""
    username: str
    password: str

class TokenResponse(BaseModel):
    """JWT token response"""
    access_token: str
    token_type: str = "bearer"
    user: dict

# ========== User Models ==========

class UserProfile(BaseModel):
    """Public user profile"""
    id: str
    username: str
    email: str
    role: str
    university: str
    bio: Optional[str] = None
    avatar_path: Optional[str] = None
    followers_count: int = 0
    following_count: int = 0
    blogs_count: int = 0
    created_at: datetime
    is_following: Optional[bool] = None

class UserUpdate(BaseModel):
    """User profile update"""
    bio: Optional[str] = None
    university: Optional[str] = None

# ========== Blog Models ==========

class BlogCreate(BaseModel):
    """Create blog request"""
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1)
    section: SectionEnum

class BlogUpdate(BaseModel):
    """Update blog request"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = None
    section: Optional[SectionEnum] = None

class BlogResponse(BaseModel):
    """Blog response"""
    id: str
    title: str
    content: str
    images: List[str] = []
    author_id: str
    author_username: str
    author_role: str
    author_university: str
    section: str
    likes_count: int = 0
    comments_count: int = 0
    created_at: datetime
    updated_at: datetime
    is_liked: Optional[bool] = None
    is_owner: Optional[bool] = None

class BlogListResponse(BaseModel):
    """Paginated blog list response"""
    blogs: List[BlogResponse]
    total: int
    page: int
    limit: int
    has_more: bool

# ========== Comment Models ==========

class CommentCreate(BaseModel):
    """Create comment request"""
    text: str = Field(..., min_length=1, max_length=1000)

class CommentResponse(BaseModel):
    """Comment response"""
    id: str
    blog_id: str
    author_id: str
    author_username: str
    text: str
    created_at: datetime
    is_owner: Optional[bool] = None

class BlogDetailResponse(BaseModel):
    """Blog detail with comments"""
    blog: BlogResponse
    comments: List[CommentResponse]

# ========== General Response Models ==========

class MessageResponse(BaseModel):
    """Generic message response"""
    message: str
    success: bool = True

class ErrorResponse(BaseModel):
    """Error response"""
    detail: str
    success: bool = False
