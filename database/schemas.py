"""
Database Document Schemas and Helper Functions
"""
from datetime import datetime
from typing import Optional, List
from bson import ObjectId

def user_helper(user: dict) -> dict:
    """Convert MongoDB user document to dictionary"""
    if not user:
        return None
    return {
        "id": str(user["_id"]),
        "username": user["username"],
        "email": user["email"],
        "role": user["role"],
        "university": user["university"],
        "bio": user.get("bio", ""),
        "avatar_path": user.get("avatar_path"),
        "followers": user.get("followers", []),
        "following": user.get("following", []),
        "followers_count": len(user.get("followers", [])),
        "following_count": len(user.get("following", [])),
        "created_at": user.get("created_at", datetime.utcnow()),
        "updated_at": user.get("updated_at", datetime.utcnow()),
    }

def blog_helper(blog: dict, current_user_id: Optional[str] = None) -> dict:
    """Convert MongoDB blog document to dictionary"""
    if not blog:
        return None
    
    blog_dict = {
        "id": str(blog["_id"]),
        "title": blog["title"],
        "content": blog["content"],
        "images": blog.get("images", []),
        "author_id": str(blog["author_id"]),
        "author_username": blog["author_username"],
        "author_role": blog["author_role"],
        "author_university": blog["author_university"],
        "section": blog["section"],
        "likes": blog.get("likes", []),
        "likes_count": len(blog.get("likes", [])),
        "created_at": blog.get("created_at", datetime.utcnow()),
        "updated_at": blog.get("updated_at", datetime.utcnow()),
    }
    
    # Add user-specific fields if current_user_id provided
    if current_user_id:
        blog_dict["is_liked"] = ObjectId(current_user_id) in blog.get("likes", [])
        blog_dict["is_owner"] = str(blog["author_id"]) == current_user_id
    
    return blog_dict

def comment_helper(comment: dict, current_user_id: Optional[str] = None) -> dict:
    """Convert MongoDB comment document to dictionary"""
    if not comment:
        return None
    
    comment_dict = {
        "id": str(comment["_id"]),
        "blog_id": str(comment["blog_id"]),
        "author_id": str(comment["author_id"]),
        "author_username": comment["author_username"],
        "text": comment["text"],
        "created_at": comment.get("created_at", datetime.utcnow()),
    }
    
    if current_user_id:
        comment_dict["is_owner"] = str(comment["author_id"]) == current_user_id
    
    return comment_dict

# User document schema
def create_user_document(username: str, email: str, password_hash: str, 
                        role: str, university: str, bio: str = "") -> dict:
    """Create a new user document"""
    return {
        "username": username.lower(),
        "email": email.lower(),
        "password_hash": password_hash,
        "role": role,
        "university": university,
        "bio": bio,
        "avatar_path": None,
        "followers": [],
        "following": [],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }

# Blog document schema
def create_blog_document(title: str, content: str, author_id: ObjectId,
                        author_username: str, author_role: str,
                        author_university: str, section: str,
                        images: List[str] = None) -> dict:
    """Create a new blog document"""
    return {
        "title": title,
        "content": content,
        "images": images or [],
        "author_id": author_id,
        "author_username": author_username,
        "author_role": author_role,
        "author_university": author_university,
        "section": section,
        "likes": [],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }

# Comment document schema
def create_comment_document(blog_id: ObjectId, author_id: ObjectId,
                           author_username: str, text: str) -> dict:
    """Create a new comment document"""
    return {
        "blog_id": blog_id,
        "author_id": author_id,
        "author_username": author_username,
        "text": text,
        "created_at": datetime.utcnow(),
    }
