# Stock Data Intelligence Dashboard

## Overview

This project is a mini stock data platform built using FastAPI and Python. It fetches real stock market data, processes it, and provides useful insights through APIs and a simple dashboard.

---

## Features

* Fetch stock data using yfinance
* Clean and process data using Pandas
* Calculate metrics like daily return and moving average
* REST APIs using FastAPI
* Simple frontend dashboard
* Stock price prediction using Linear Regression
* Custom Health Score metric

---

## Tech Stack

* Python
* FastAPI
* Pandas, NumPy
* yfinance
* Scikit-learn
* HTML, JavaScript

---

## API Endpoints

* `/companies` → list companies
* `/data/{symbol}` → last 30 days data
* `/summary/{symbol}` → 52-week stats
* `/compare` → compare stocks
* `/predict/{symbol}` → prediction
* `/health/{symbol}` → health score

---

## How to Run

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app:app --reload
```

### Frontend

Open:

```bash
frontend/index.html
```

---

## Learnings

* Worked with real-world financial data
* Built REST APIs using FastAPI
* Implemented basic ML model
* Debugged real environment and data issues

---

## Conclusion

This project demonstrates end-to-end development of a financial data dashboard, covering data processing, backend APIs, and frontend visualization.
