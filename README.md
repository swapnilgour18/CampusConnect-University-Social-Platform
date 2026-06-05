# CampusConnect: University Social Platform

**CampusConnect** is a comprehensive social platform designed specifically for university communities. It allows students and faculty to connect, share ideas through blogs, engage in discussions, and foster a sense of community within their institution.

Using a modern web architecture, the system provides user authentication, blog creation with image uploads, interactive commenting, and a responsive frontend interface. Users can filter content by university or specific sections, making it easier to find relevant information and connect with peers.

---

## Technology Stack & Tools Used

### Backend Engine
- **FastAPI**: Modern, fast, high-performance web framework for Python.
- **MongoDB**: NoSQL document database for flexible and scalable storage of users, blogs, and comments.
- **PyMongo**: Python driver for MongoDB integration.
- **Pydantic**: Data validation and settings management using Python type annotations.
- **JWT (python-jose) & bcrypt**: Secure user authentication and password hashing.
- **Uvicorn**: High-performance ASGI server for running the FastAPI application.

### Frontend Interface
- **HTML / CSS**: For standard page structures and custom styling.
- **Jinja2 Templates**: Server-side template rendering to generate dynamic web pages.
- **Static Assets**: Serving of images, CSS, and user uploads.

---

## Features & Functionalities Implemented

### 1. User Authentication & Authorization
- **Secure Registration & Login**: Password hashing and JWT-based session management.
- **Role-based Access**: Differentiates between regular users, authors, and potentially admins.

### 2. Blog Publishing System
- **Rich Content Creation**: Users can create blogs containing text and image uploads.
- **Categorization**: Blogs can be assigned to specific sections and tagged by university.
- **Media Management**: Secure handling and local storage of user-uploaded images.

### 3. Community Engagement
- **Interactive Commenting**: Users can add, view, and delete comments on individual blog posts.
- **Like System**: Toggle likes on blog posts to show appreciation.
- **Personalized Feeds**: Paginated blog feeds with filtering options by section, university, or author.

### 4. Database Persistence & Storage
- **MongoDB Integration**: Efficiently stores documents for `users`, `blogs`, and `comments`.
- **Optimized Queries**: Utilizes database indexes for faster retrieval of feeds and comments.

---

## Directory Structure

```
CampusConnect/
├── main.py                         # FastAPI main entrypoint (handles routes/server)
├── requirements.txt                # Project python dependencies
├── .env                            # Environment secrets configuration (MongoDB URI)
├── .gitignore                      # Git ignore file
├── documentation/
│   └── QUICKSTART.md               # Quick setup instructions
│
├── app/
│   ├── routers/                    # API endpoints (auth, blogs, users, pages)
│   ├── static/                     # Web Assets (CSS, JS, Uploads)
│   ├── templates/                  # Jinja2 HTML Templates (index, auth, profile)
│   └── __init__.py                 
│
└── database/
    ├── db.py                       # MongoDB setup and connection manager
    ├── models.py                   # Pydantic data schemas
    ├── crud.py                     # Database operations for users, blogs, comments
    └── schemas.py                  
```

---

## Installation & Execution Guide

Follow these steps to set up and run the project locally on your machine.

### Prerequisites
- **Python 3.11** (or compatible 3.x version) installed.
- **MongoDB** database service installed and running locally, or a MongoDB Atlas cluster.

---

### Step 1: Clone or Open the Project
Open your terminal or terminal application in the workspace root directory:
```bash
cd CampusConnect
```

---

### Step 2: Set Up Database (MongoDB)
1. Ensure your local MongoDB instance is running (usually on `localhost:27017`).
2. Alternatively, you can use a cloud MongoDB Atlas instance.

---

### Step 3: Configure Environment Variables
Create a file named `.env` in the root of your project directory and add the following config details:
```env
# MongoDB database connection string
MONGODB_URI=mongodb://localhost:27017
DATABASE_NAME=campusconnect

# JWT Secret Key for Authentication
SECRET_KEY=your_secret_key_here
```
*(Replace the values with your actual configuration if different).*

---

### Step 4: Set Up Virtual Environment (Optional but Recommended)
If using Conda:
```bash
conda create -p venvConda python=3.11.9 -y
conda activate ./venvConda
```

### Step 5: Install Dependencies
Run the command below to install all necessary Python libraries:
```bash
pip install -r requirements.txt
```

---

### Step 6: Start the Application Server
Run the FastAPI application with Uvicorn:
```bash
uvicorn main:app --reload
```
You will see output in the terminal showing that the database was successfully initialized and the FastAPI server is running.

---

### Step 7: Access the System
Open your web browser and navigate to the local endpoints:
- **Web Frontend Application**: [http://localhost:8000](http://localhost:8000) 
- **Interactive REST API Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs) 
- **Application Health Check**: [http://localhost:8000/health](http://localhost:8000/health)

---

## Troubleshooting & Notes

- **Database Connection Failure**: Verify that MongoDB is running on port `27017` and that the `MONGODB_URI` in `.env` is correct.
- **Environment Not Activated**: Ensure your Conda or Python virtual environment is activated before running `pip install` or `uvicorn`.
