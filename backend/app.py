from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from data_fetch import fetch_stock_data
from utils import predict, health_score

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

import threading

companies = ["AAPL", "MSFT", "TSLA", "NVDA", "RELIANCE", "INFY"]
data_store = {}

def load_company_data(c):
    try:
        data_store[c] = fetch_stock_data(c)
    except Exception:
        data_store[c] = None

threads = []
for c in companies:
    t = threading.Thread(target=load_company_data, args=(c,))
    threads.append(t)
    t.start()

for t in threads:
    t.join()

@app.get("/")
def home():
    return {"status":"running"}

@app.get("/companies")
def get_companies():
    return companies

@app.get("/data/{symbol}")
def get_data(symbol:str, days:int=30):
    df = data_store.get(symbol.upper())
    if df is None:
        return {"error":"data not found"}
    import numpy as np
    df_tail = df.tail(days).replace({np.nan: None})
    return df_tail.to_dict(orient="records")

@app.get("/summary/{symbol}")
def summary(symbol:str):
    df = data_store.get(symbol.upper())
    if df is None:
        return {"error":"data not found"}
    return {
        "52_week_high": float(df["High"].max()),
        "52_week_low": float(df["Low"].min()),
        "average_close": float(df["Close"].mean())
    }

@app.get("/compare")
def compare(symbol1:str, symbol2:str):
    df1 = data_store.get(symbol1.upper())
    df2 = data_store.get(symbol2.upper())
    if df1 is None or df2 is None:
        return {"error":"invalid symbols"}
    return {
        symbol1: float(df1["Close"].iloc[-1]),
        symbol2: float(df2["Close"].iloc[-1])
    }

@app.get("/predict/{symbol}")
def pred(symbol:str):
    df = data_store.get(symbol.upper())
    if df is None:
        return {"error":"data not found"}
    return {"prediction": predict(df)}

@app.get("/health/{symbol}")
def health(symbol:str):
    df = data_store.get(symbol.upper())
    if df is None:
        return {"error":"data not found"}
    return {"health_score": health_score(df)}
