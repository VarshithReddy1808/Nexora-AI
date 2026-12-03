# Nexora AI – Autonomous Business Intelligence and Predictive Analytics Platform

Nexora AI is a full-stack AI-powered business intelligence platform that transforms raw business datasets into meaningful insights, interactive analytics, and sales predictions.

The application combines data processing, machine learning, and generative AI to help users understand business performance and make data-driven decisions.

## Key Features

- **Dataset Upload:** Upload CSV and Excel datasets.
- **Data Profiling:** Automatically examine dataset structure, columns, missing values, and duplicate records.
- **Data Cleaning:** Handle missing values and remove duplicate records.
- **Business Analytics:** Calculate key performance indicators and visualize sales by product and region.
- **Sales Prediction:** Use Machine Learning to generate future sales predictions.
- **AI Business Insights:** Generate business insights and recommendations using a locally hosted Qwen model through Jan AI.
- **Business Reports:** Generate and download business performance reports.
- **Interactive Dashboard:** View business metrics and analytics through a React dashboard.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- Axios
- Recharts
- Lucide React

### Backend
- Python
- FastAPI
- Pandas
- NumPy
- Scikit-learn
- Openpyxl

### Generative AI
- Jan AI
- Qwen3-0.6B local model

## Project Architecture

The application follows a frontend-backend architecture.

1. React provides the user interface.
2. FastAPI handles API requests and application logic.
3. Pandas and NumPy process uploaded datasets.
4. Scikit-learn performs sales prediction.
5. Jan AI connects the application to a locally hosted Qwen model.
6. Processed results are returned to React and displayed on the dashboard.

## Project Structure

```text
Nexora-AI/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   └── services/
│   ├── requirements.txt
│   └── venv/
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── index.html
│
├── data/
│   ├── raw/
│   └── processed/
│
└── README.md
```

## Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Welcome message |
| GET | `/api/health` | Backend health check |
| POST | `/api/data/profile` | Dataset profiling |
| POST | `/api/data/clean` | Dataset cleaning |
| POST | `/api/data/analytics` | Business analytics |
| POST | `/api/data/predict-sales` | Sales prediction |
| POST | `/api/data/insights` | AI business insights |

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Nexora-AI
```

### 2. Backend setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

### 4. AI Insights setup

Install and run Jan AI, download the Qwen3-0.6B model, and start the local API server.

The application uses the local Jan AI API for generating business insights.

## Future Improvements

- Advanced forecasting models.
- Database integration.
- User authentication.
- Cloud deployment.
- More advanced business intelligence features.

## Project Objective

The objective of Nexora AI is to combine Data Analytics, Machine Learning, and Generative AI into one practical business intelligence application.

---

**Project:** Nexora AI  
**Category:** Artificial Intelligence / Data Science / Full-Stack Development  
**Status:** Core application implemented