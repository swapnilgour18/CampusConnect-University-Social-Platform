"""
CRUD Operations for Database
Centralized database operations for users, blogs, and comments
"""
from datetime import datetime
from typing import Optional, List, Dict
from bson import ObjectId
from pymongo.database import Database

from database.db import get_database
from database.schemas import (
    user_helper, blog_helper, comment_helper,
    create_user_document, create_blog_document, create_comment_document
)

# ========== User CRUD ==========

def create_user(username: str, email: str, password_hash: str,
                role: str, university: str, bio: str = "") -> dict:
    """Create a new user"""
    db = get_database()
    
    user_doc = create_user_document(
        username.lower(), email.lower(), password_hash, role, university, bio
    )
    result = db.users.insert_one(user_doc)
    
    user_doc["_id"] = result.inserted_id
    return user_helper(user_doc)

def get_user_by_username(username: str) -> Optional[dict]:
    """Get user by username"""
    db = get_database()
    user = db.users.find_one({"username": username.lower()})
    return user

def get_user_by_email(email: str) -> Optional[dict]:
    """Get user by email"""
    db = get_database()
    user = db.users.find_one({"email": email.lower()})
    return user

def get_user_by_id(user_id: str) -> Optional[dict]:
    """Get user by ID"""
    db = get_database()
    user = db.users.find_one({"_id": ObjectId(user_id)})
    return user_helper(user) if user else None

def update_user(user_id: str, update_data: dict) -> Optional[dict]:
    """Update user profile"""
    db = get_database()
    
    update_data["updated_at"] = datetime.utcnow()
    
    db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": update_data}
    )
    
    return get_user_by_id(user_id)

def follow_user(follower_id: str, following_id: str) -> bool:
    """Follow a user"""
    db = get_database()
    
    follower_oid = ObjectId(follower_id)
    following_oid = ObjectId(following_id)
    
    # Add to follower's following list
    db.users.update_one(
        {"_id": follower_oid},
        {"$addToSet": {"following": following_oid}}
    )
    
    # Add to following's followers list
    db.users.update_one(
        {"_id": following_oid},
        {"$addToSet": {"followers": follower_oid}}
    )
    
    return True

def unfollow_user(follower_id: str, following_id: str) -> bool:
    """Unfollow a user"""
    db = get_database()
    
    follower_oid = ObjectId(follower_id)
    following_oid = ObjectId(following_id)
    
    # Remove from follower's following list
    db.users.update_one(
        {"_id": follower_oid},
        {"$pull": {"following": following_oid}}
    )
    
    # Remove from following's followers list
    db.users.update_one(
        {"_id": following_oid},
        {"$pull": {"followers": follower_oid}}
    )
    
    return True

def is_following(follower_id: str, following_id: str) -> bool:
    """Check if follower is following the user"""
    db = get_database()
    
    user = db.users.find_one({
        "_id": ObjectId(following_id),
        "followers": ObjectId(follower_id)
    })
    
    return user is not None

# ========== Blog CRUD ==========

def create_blog(title: str, content: str, author_id: str,
                author_username: str, author_role: str,
                author_university: str, section: str,
                images: List[str] = None) -> dict:
    """Create a new blog post"""
    db = get_database()
    
    blog_doc = create_blog_document(
        title, content, ObjectId(author_id),
        author_username, author_role, author_university,
        section, images
    )
    
    result = db.blogs.insert_one(blog_doc)
    blog_doc["_id"] = result.inserted_id
    
    return blog_helper(blog_doc, author_id)

def get_blog_by_id(blog_id: str, current_user_id: Optional[str] = None) -> Optional[dict]:
    """Get blog by ID"""
    db = get_database()
    blog = db.blogs.find_one({"_id": ObjectId(blog_id)})
    return blog_helper(blog, current_user_id) if blog else None

def get_blogs(section: Optional[str] = None, university: Optional[str] = None,
              author_id: Optional[str] = None, page: int = 1, limit: int = 10,
              current_user_id: Optional[str] = None) -> tuple:
    """Get paginated blogs with filters"""
    db = get_database()
    
    # Build query
    query = {}
    if section and section != "all":
        query["section"] = section
    if university:
        query["author_university"] = university
    if author_id:
        query["author_id"] = ObjectId(author_id)
    
    # Get total count
    total = db.blogs.count_documents(query)
    
    # Get paginated results
    skip = (page - 1) * limit
    blogs = db.blogs.find(query).sort("created_at", -1).skip(skip).limit(limit)
    
    blog_list = [blog_helper(blog, current_user_id) for blog in blogs]
    
    return blog_list, total

def update_blog(blog_id: str, update_data: dict) -> Optional[dict]:
    """Update blog post"""
    db = get_database()
    
    update_data["updated_at"] = datetime.utcnow()
    
    db.blogs.update_one(
        {"_id": ObjectId(blog_id)},
        {"$set": update_data}
    )
    
    return get_blog_by_id(blog_id)

def delete_blog(blog_id: str) -> bool:
    """Delete blog post and its comments"""
    db = get_database()
    
    # Delete blog
    result = db.blogs.delete_one({"_id": ObjectId(blog_id)})
    
    # Delete associated comments
    db.comments.delete_many({"blog_id": ObjectId(blog_id)})
    
    return result.deleted_count > 0

def like_blog(blog_id: str, user_id: str) -> dict:
    """Toggle like on a blog"""
    db = get_database()
    
    user_oid = ObjectId(user_id)
    blog = db.blogs.find_one({"_id": ObjectId(blog_id)})
    
    if not blog:
        return None
    
    # Check if already liked
    if user_oid in blog.get("likes", []):
        # Unlike
        db.blogs.update_one(
            {"_id": ObjectId(blog_id)},
            {"$pull": {"likes": user_oid}}
        )
        liked = False
    else:
        # Like
        db.blogs.update_one(
            {"_id": ObjectId(blog_id)},
            {"$addToSet": {"likes": user_oid}}
        )
        liked = True
    
    # Get updated blog
    updated_blog = get_blog_by_id(blog_id, user_id)
    return {"blog": updated_blog, "liked": liked}

# ========== Comment CRUD ==========

def create_comment(blog_id: str, author_id: str,
                   author_username: str, text: str) -> dict:
    """Create a comment on a blog"""
    db = get_database()
    
    comment_doc = create_comment_document(
        ObjectId(blog_id), ObjectId(author_id),
        author_username, text
    )
    
    result = db.comments.insert_one(comment_doc)
    comment_doc["_id"] = result.inserted_id
    
    return comment_helper(comment_doc, author_id)

def get_comments_by_blog(blog_id: str, current_user_id: Optional[str] = None) -> List[dict]:
    """Get all comments for a blog"""
    db = get_database()
    
    comments = db.comments.find({"blog_id": ObjectId(blog_id)}).sort("created_at", -1)
    return [comment_helper(comment, current_user_id) for comment in comments]

def get_comment_by_id(comment_id: str) -> Optional[dict]:
    """Get comment by ID"""
    db = get_database()
    comment = db.comments.find_one({"_id": ObjectId(comment_id)})
    return comment

def delete_comment(comment_id: str) -> bool:
    """Delete a comment"""
    db = get_database()
    result = db.comments.delete_one({"_id": ObjectId(comment_id)})
    return result.deleted_count > 0

def get_blog_comments_count(blog_id: str) -> int:
    """Get comment count for a blog"""
    db = get_database()
    return db.comments.count_documents({"blog_id": ObjectId(blog_id)})

def get_user_blogs_count(user_id: str) -> int:
    """Get blog count for a user"""
    db = get_database()
    return db.blogs.count_documents({"author_id": ObjectId(user_id)})
