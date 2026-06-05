# Project Architecture and Flow

This document provides a detailed overview of the CampusConnect project's architecture, its operational flow, and the purpose of each file and directory.

## Project Structure

The project follows a modular structure, separating concerns into different directories.

```
CampusConnect/
├── .env
├── .gitignore
├── main.py
├── requirements.txt
├── app/
│   ├── __init__.py
│   ├── auth.py
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── auth_router.py
│   │   ├── blog_router.py
│   │   ├── page_router.py
│   │   └── user_router.py
│   ├── static/
│   │   ├── css/
│   │   │   └── styles.css
│   │   ├── js/
│   │   │   ├── auth.js
│   │   │   ├── feed.js
│   │   │   ├── main.js
│   │   │   └── profile.js
│   │   └── uploads/
│   └── templates/
│       ├── auth.html
│       ├── base.html
│       ├── index.html
│       └── profile.html
├── database/
│   ├── __init__.py
│   ├── crud.py
│   ├── db.py
│   ├── models.py
│   └── schemas.py
└── documentation/
    ├── ARCHITECTURE.md
    └── QUICKSTART.md
```

## File and Directory Purpose

### Root Directory

*   `.env`: Stores environment variables for the application, such as database connection strings and secret keys. This file should not be committed to version control.
*   `.gitignore`: Specifies files and directories that should be ignored by Git.
*   `main.py`: The main entry point of the application. It initializes the FastAPI app, includes routers, and defines startup and shutdown events.
*   `requirements.txt`: Lists all the Python dependencies required for the project.

### `app/` Directory

This directory contains the core application logic.

*   `__init__.py`: An empty file that marks the `app` directory as a Python package.
*   `auth.py`: Contains authentication-related functions, such as password hashing and token generation.

#### `app/routers/`

This directory contains the API routers, which define the application's endpoints.

*   `__init__.py`: Marks the `routers` directory as a Python package.
*   `auth_router.py`: Defines routes for user authentication, such as login and registration.
*   `blog_router.py`: Defines routes for blog-related operations, such as creating, reading, updating, and deleting blog posts.
*   `page_router.py`: Defines routes for serving HTML pages.
*   `user_router.py`: Defines routes for user-related operations, such as getting user profiles and updating user information.

#### `app/static/`

This directory contains static files that are served directly to the client.

*   `css/`: Contains CSS files for styling the application.
*   `js/`: Contains JavaScript files for client-side interactivity.
*   `uploads/`: A directory for storing user-uploaded files, such as profile pictures.

#### `app/templates/`

This directory contains Jinja2 HTML templates for rendering the application's user interface.

*   `auth.html`: Template for the authentication page.
*   `base.html`: A base template that other templates can extend.
*   `index.html`: Template for the home page.
*   `profile.html`: Template for the user profile page.

### `database/` Directory

This directory contains all database-related files.

*   `__init__.py`: Marks the `database` directory as a Python package.
*   `crud.py`: Contains functions for Create, Read, Update, and Delete (CRUD) operations on the database.
*   `db.py`: Contains functions for connecting to and disconnecting from the MongoDB database.
*   `models.py`: Defines the Pydantic models for the data stored in the database.
*   `schemas.py`: Defines the Pydantic schemas for data validation and serialization.

### `documentation/` Directory

This directory contains project documentation.

*   `ARCHITECTURE.md`: This file, which provides an overview of the project architecture.
*   `QUICKSTART.md`: A guide for setting up and running the project.

## Project Flow

1.  A user sends a request to a specific URL.
2.  The request is received by the FastAPI application in `main.py`.
3.  The request is routed to the appropriate router in the `app/routers/` directory based on the URL.
4.  The router function handles the request, interacting with the database through the `database/crud.py` functions if necessary.
5.  If the request is for an API endpoint, the router returns a JSON response.
6.  If the request is for a web page, the router renders an HTML template from the `app/templates/` directory and returns it as a response.
7.  Static files like CSS and JavaScript are served from the `app/static/` directory.
