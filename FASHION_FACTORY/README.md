# FASHION FACTORY - E-Commerce Boutique App

A full-stack e-commerce web application built with Python Flask, MySQL, and Docker.

## 🛠 Tools Used in This Project

| Tool | Purpose | Version |
|------|---------|---------|
| **Python** | Backend programming language | 3.11 |
| **Flask** | Web framework for REST API | 3.0.3 |
| **MySQL** | Relational database | 8.0 |
| **Docker** | Containerization | 24.x |
| **Docker Compose** | Multi-container orchestration | v2.x |
| **HTML5/CSS3/JS** | Frontend (no framework) | - |
| **JWT (PyJWT)** | User authentication tokens | 2.8.0 |
| **bcrypt** | Password hashing | 4.1.2 |
| **Flask-MySQLdb** | MySQL adapter for Flask | 2.0.0 |
| **VS Code** | Code editor on Windows | Latest |
| **Git** | Version control | Latest |

---

## 📁 Project Structure

```
FASHION_FACTORY/
├── backend/
│   └── app.py              # Flask application (all API routes)
├── static/
│   ├── css/
│   │   └── style.css       # All styles
│   ├── js/
│   │   └── app.js          # Frontend JavaScript
│   └── images/             # Product images (add your own)
│       ├── men/
│       │   ├── clothing/
│       │   └── accessories/
│       ├── women/
│       │   ├── clothing/
│       │   └── accessories/
│       └── kids/
│           └── clothing/
├── templates/
│   └── index.html          # Single page frontend
├── init.sql                # Database schema + sample data
├── requirements.txt        # Python dependencies
├── Dockerfile              # Container build instructions
├── docker-compose.yml      # Multi-container config
└── .gitignore
```

---

## 🚀 How to Run on Windows (VS Code + Docker Desktop)

### Step 1 — Install Required Tools

1. **VS Code**: https://code.visualstudio.com/download
2. **Docker Desktop**: https://www.docker.com/products/docker-desktop
3. **Git**: https://git-scm.com/download/win

### Step 2 — Install VS Code Extensions

Open VS Code → Extensions (Ctrl+Shift+X) → Install:
- **Docker** (by Microsoft)
- **Python** (by Microsoft)

### Step 3 — Clone the Project

Open VS Code Terminal (Ctrl+`) and run:

```bash
git clone https://github.com/sadhvi27-srs/internshipproject.git
cd internshipproject
```

### Step 4 — Start Docker Desktop

- Open Docker Desktop from Start Menu
- Wait until it shows "Docker Desktop is running" in the taskbar

### Step 5 — Run the Project

In VS Code Terminal:

```bash
docker compose up -d --build
```

This will:
- Build the Flask app container
- Pull MySQL 8.0 image
- Create the database and insert sample data
- Start both containers

### Step 6 — Open the App

Visit: **http://localhost:5001**

---

## 📦 Useful Docker Commands

```bash
# Start the project
docker compose up -d --build

# Stop the project
docker compose down

# View logs
docker compose logs -f web

# Check running containers
docker compose ps

# Access MySQL database
docker exec -it internshipproject-db-1 mysql -u root -prootpassword ecommerce

# Inside MySQL — check products
SELECT * FROM products LIMIT 5;
SELECT * FROM users;
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/register | Register new user |
| POST | /api/login | Login, returns JWT token |
| GET | /api/products | Get all products |
| GET | /api/products?category=Men | Filter by category |
| GET | /api/cart | Get cart (auth required) |
| POST | /api/cart | Add to cart (auth required) |
| DELETE | /api/cart/{id} | Remove from cart |
| POST | /api/orders | Place order (auth required) |
| GET | /api/orders | View orders (auth required) |

---

## 🖼 Adding Product Images

Place your product images inside `static/images/` following this pattern:
- Men's clothing → `static/images/men/clothing/filename.jpg`
- Women's clothing → `static/images/women/clothing/filename.jpg`
- Kids' clothing → `static/images/kids/clothing/filename.jpg`

Then update `image_url` in `init.sql` or directly in MySQL.

---

## 🔧 Tech Stack Summary

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (Single Page Application)
- **Backend**: Python Flask (REST API)
- **Database**: MySQL 8.0
- **Auth**: JWT tokens + bcrypt password hashing
- **DevOps**: Docker + Docker Compose
- **Deployment options**: Local machine (Docker Desktop) or AWS EC2
