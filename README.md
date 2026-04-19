# Stock Data Intelligence Dashboard

## Overview
Mini financial dashboard built using FastAPI and simple frontend.

## Features
- Stock data collection using yfinance
- Data cleaning using Pandas
- REST APIs
- Chart visualization
- Prediction (Linear Regression)
- Health score metric

## Run

Backend:
cd backend
pip install -r requirements.txt
uvicorn app:app --reload

Frontend:
Open frontend/index.html

## Endpoints
/companies
/data/{symbol}
/summary/{symbol}
/compare
/predict/{symbol}
/health/{symbol}
