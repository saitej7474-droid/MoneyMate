# MoneyMate – Personal Finance Tracker

## About the Project

MoneyMate is a personal finance management web application built using Django, HTML, CSS, and JavaScript.

It helps users manage their income and expenses, organize transactions into categories, and monitor their financial activity through a dashboard.

## Features

- User registration and login
- Session-based authentication
- Create, view, update, and delete categories
- Create, view, update, and delete transactions
- User-specific transaction and category management
- Dashboard displaying:
  - Total income
  - Total expenses
  - Current balance
  - Total transactions
  - Recent transactions
- Logout functionality

## Technologies Used

**Backend**
- Python
- Django
- SQLite

**Frontend**
- HTML
- CSS
- JavaScript

**Tools**
- VS Code
- Git
- GitHub
- Postman

## Project Structure

```text
MoneyMate/
├── Finance/
├── accounts/
├── categories/
├── transactions/
├── templates/
├── static/
│   ├── css/
│   └── js/
├── manage.py
├── requirements.txt
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project directory

```bash
cd MoneyMate
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

### 4. Activate the virtual environment

Windows PowerShell:

```powershell
.\venv\Scripts\Activate
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Apply database migrations

```bash
python manage.py migrate
```

### 7. Run the development server

```bash
python manage.py runserver
```

Open the application at:

http://127.0.0.1:8000/

## API Endpoints

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/register/` | Register a user |
| POST | `/api/login/` | Login |
| POST | `/api/logout/` | Logout |

### Categories

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/categories/` | Create category |
| GET | `/api/categories/list/` | Get categories |
| PUT | `/api/categories/<id>/update/` | Update category |
| DELETE | `/api/categories/<id>/delete/` | Delete category |

### Transactions

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/transactions/` | Create transaction |
| GET | `/api/transactions/list/` | Get transactions |
| PUT | `/api/transactions/<id>/update/` | Update transaction |
| DELETE | `/api/transactions/<id>/delete/` | Delete transaction |
| GET | `/api/transactions/dashboard/` | Get dashboard data |

## Future Improvements

- Monthly income and expense reports
- Transaction filtering by date and category
- Charts and financial analytics
- Export transactions to CSV or PDF

## Author

Developed as a personal learning project to practise Django backend development, API development, frontend integration, and Git/GitHub.
