import numpy as np
from sklearn.linear_model import LinearRegression

def predict(df):
    df = df.tail(30)

    X = np.arange(len(df)).reshape(-1, 1)
    y = df["Close"].values.astype(float)

    model = LinearRegression()
    model.fit(X, y)

    pred = model.predict([[len(df) + 1]])

    return float(pred.flatten()[0])


def health_score(df):
    recent = df.tail(7)

    avg_return = float(recent["Daily Return"].mean())
    volatility = float(recent["Daily Return"].std())
    trend = float(recent["Close"].iloc[-1] - recent["Close"].iloc[0])

    score = (avg_return * 50) + (trend * 0.1) - (volatility * 20)

    if score > 2:
        return "Excellent"
    elif score > 0:
        return "Good"
    elif score > -2:
        return "Neutral"
    elif score > -5:
        return "Weak"
    else:
        return "Poor"