import yfinance as yf
import pandas as pd

def fetch_stock_data(symbol):
    try:
        df = yf.download(symbol + ".NS", period="1y", progress=False)

        if df.empty:
            # fallback to global ticker (without .NS)
            df = yf.download(symbol, period="1y", progress=False)

        df.reset_index(inplace=True)
        df.dropna(inplace=True)

        if isinstance(df.columns, pd.MultiIndex):
            df.columns = [col[0] for col in df.columns]

        df["Daily Return"] = (df["Close"] - df["Open"]) / df["Open"]
        df["7MA"] = df["Close"].rolling(7).mean()

        return df

    except Exception as e:
        print("Error fetching:", symbol, e)
        return pd.DataFrame()