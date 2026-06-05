"""
Database Connection Module
Handles MongoDB connection and provides database instance
"""
from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.database import Database
from pymongo.errors import ConnectionFailure
import os
from dotenv import load_dotenv

load_dotenv()

# MongoDB configuration
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "campusconnect")

# Global database instance
_db_client: MongoClient = None
_database: Database = None

def connect_to_mongo():
    """Establish connection to MongoDB"""
    global _db_client, _database
    
    try:
        _db_client = MongoClient(MONGODB_URI)
        # Verify connection
        _db_client.admin.command('ping')
        _database = _db_client[DATABASE_NAME]
        
        # Create indexes for better performance
        create_indexes()
        
        return _database
    except ConnectionFailure as e:
        print(f"❌ Failed to connect to MongoDB: {e}")
        raise

def get_database() -> Database:
    """Get database instance"""
    global _database
    if _database is None:
        connect_to_mongo()
    return _database

def close_mongo_connection():
    """Close MongoDB connection"""
    global _db_client
    if _db_client:
        _db_client.close()

def create_indexes():
    """Create database indexes for optimization"""
    db = get_database()
    
    # Users collection indexes
    db.users.create_index([("username", ASCENDING)], unique=True)
    db.users.create_index([("email", ASCENDING)], unique=True)
    db.users.create_index([("university", ASCENDING)])
    db.users.create_index([("role", ASCENDING)])
    
    # Blogs collection indexes
    db.blogs.create_index([("author_id", ASCENDING)])
    db.blogs.create_index([("section", ASCENDING)])
    db.blogs.create_index([("author_university", ASCENDING)])
    db.blogs.create_index([("created_at", DESCENDING)])
    db.blogs.create_index([
        ("section", ASCENDING),
        ("author_university", ASCENDING),
        ("created_at", DESCENDING)
    ])
    
    # Comments collection indexes
    db.comments.create_index([("blog_id", ASCENDING)])
    db.comments.create_index([("author_id", ASCENDING)])
    db.comments.create_index([("created_at", DESCENDING)])
