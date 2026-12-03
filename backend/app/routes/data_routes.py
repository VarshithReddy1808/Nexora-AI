
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.data_profiler import analyze_dataset
from app.services.data_cleaner import clean_dataset
import pandas as pd
import httpx
from io import BytesIO
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import numpy as np

router = APIRouter(
    prefix="/api/data",
    tags=["Data Analytics"]
)

MAX_FILE_SIZE = 10 * 1024 * 1024


# ----------------------------------
# 1. DATASET PROFILING API
# ----------------------------------

@router.post("/profile")
async def profile_dataset(file: UploadFile = File(...)):

    filename = file.filename or ""

    if not filename.lower().endswith((".csv", ".xlsx", ".xls")):
        raise HTTPException(
            status_code=400,
            detail="Upload a CSV or Excel file."
        )

    try:
        file_bytes = await file.read()

        if len(file_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="File size must be below 10 MB."
            )

        if not file_bytes:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        result = analyze_dataset(file_bytes, filename)

        return {
            "success": True,
            "message": "Dataset analyzed successfully.",
            "data": result
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to analyze dataset: {str(error)}"
        )


# ----------------------------------
# 2. AUTOMATED DATA CLEANING API
# ----------------------------------

@router.post("/clean")
async def clean_uploaded_dataset(file: UploadFile = File(...)):

    filename = file.filename or ""

    if not filename.lower().endswith((".csv", ".xlsx", ".xls")):
        raise HTTPException(
            status_code=400,
            detail="Upload a CSV or Excel file."
        )

    try:
        file_bytes = await file.read()

        if len(file_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="File size must be below 10 MB."
            )

        if not file_bytes:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        result = clean_dataset(file_bytes, filename)

        df = result.pop("cleaned_dataframe")

        cleaned_data = df.to_dict(orient="records")

        return {
            "success": True,
            "message": "Dataset cleaned successfully.",
            "cleaning_summary": result,
            "cleaned_data": cleaned_data
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to clean dataset: {str(error)}"
        )


# ----------------------------------
# 3. BUSINESS ANALYTICS API
# ----------------------------------

@router.post("/analytics")
async def analyze_business_data(file: UploadFile = File(...)):

    filename = file.filename or ""

    if not filename.lower().endswith((".csv", ".xlsx", ".xls")):
        raise HTTPException(
            status_code=400,
            detail="Upload a CSV or Excel file."
        )

    try:
        file_bytes = await file.read()

        if len(file_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="File size must be below 10 MB."
            )

        if not file_bytes:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        if filename.lower().endswith(".csv"):
            df = pd.read_csv(BytesIO(file_bytes))
        else:
            df = pd.read_excel(BytesIO(file_bytes))

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="Uploaded dataset is empty."
            )

        numeric_columns = df.select_dtypes(
            include="number"
        ).columns.tolist()

        return {
            "success": True,
            "total_rows": int(len(df)),
            "total_columns": int(len(df.columns)),
            "numeric_columns": numeric_columns,
            "total_sales": (
                float(df["Sales"].sum())
                if "Sales" in df.columns else None
            ),
            "average_sales": (
                float(df["Sales"].mean())
                if "Sales" in df.columns else None
            ),
            "sales_by_product": (
                df.groupby("Product")["Sales"].sum().to_dict()
                if {"Product", "Sales"}.issubset(df.columns)
                else {}
            ),
            "sales_by_region": (
                df.groupby("Region")["Sales"].sum().to_dict()
                if {"Region", "Sales"}.issubset(df.columns)
                else {}
            )
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to analyze business data: {str(error)}"
        )


# ----------------------------------
# 4. AI SALES PREDICTION API
# ----------------------------------

@router.post("/predict-sales")
async def predict_sales(file: UploadFile = File(...)):

    filename = file.filename or ""

    if not filename.lower().endswith((".csv", ".xlsx", ".xls")):
        raise HTTPException(
            status_code=400,
            detail="Upload a CSV or Excel file."
        )

    try:
        file_bytes = await file.read()

        if len(file_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="File size must be below 10 MB."
            )

        if not file_bytes:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        if filename.lower().endswith(".csv"):
            df = pd.read_csv(BytesIO(file_bytes))
        else:
            df = pd.read_excel(BytesIO(file_bytes))

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="Uploaded dataset is empty."
            )

        if "Sales" not in df.columns:
            raise HTTPException(
                status_code=400,
                detail="Dataset must contain a Sales column."
            )

        sales = pd.to_numeric(
            df["Sales"],
            errors="coerce"
        ).dropna()

        if len(sales) < 3:
            raise HTTPException(
                status_code=400,
                detail="At least 3 valid sales records are required."
            )

        X = np.arange(len(sales)).reshape(-1, 1)
        y = sales.to_numpy()

        # Evaluate model using historical test data

        split_index = min(
            max(2, int(len(X) * 0.7)),
            len(X) - 1
        )

        X_train = X[:split_index]
        X_test = X[split_index:]

        y_train = y[:split_index]
        y_test = y[split_index:]

        evaluation_model = LinearRegression()
        evaluation_model.fit(X_train, y_train)

        test_predictions = evaluation_model.predict(X_test)

        mae = mean_absolute_error(
            y_test,
            test_predictions
        )

        mse = mean_squared_error(
            y_test,
            test_predictions
        )

        r2 = (
            r2_score(y_test, test_predictions)
            if len(y_test) >= 2 else None
        )

        # Train final model using all available records

        model = LinearRegression()
        model.fit(X, y)

        # Predict sales for the next 7 records

        future_days = np.arange(
            len(sales),
            len(sales) + 7
        ).reshape(-1, 1)

        predictions = model.predict(future_days)

        return {
            "success": True,
            "model": "Linear Regression",
            "historical_records": int(len(sales)),
            "model_evaluation": {
                "mae": round(float(mae), 2),
                "mse": round(float(mse), 2),
                "r2_score": (
                    round(float(r2), 4)
                    if r2 is not None else None
                )
            },
            "predictions": [
                {
                    "day": f"Day {i + 1}",
                    "predicted_sales": round(float(value), 2)
                }
                for i, value in enumerate(predictions)
            ]
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to predict sales: {str(error)}"
        )

@router.post("/insights")
async def generate_business_insights(file: UploadFile = File(...)):
    filename = file.filename.lower()

    if not filename.endswith((".csv", ".xlsx", ".xls")):
        raise HTTPException(
            status_code=400,
            detail="Upload a CSV or Excel file."
        )

    try:
        file_bytes = await file.read()

        if not file_bytes:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty."
            )

        if len(file_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail="File size exceeds 10 MB."
            )

        if filename.endswith(".csv"):
            df = pd.read_csv(BytesIO(file_bytes))
        else:
            df = pd.read_excel(BytesIO(file_bytes))

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="The dataset has no records."
            )

        dataset_summary = {
            "rows": len(df),
            "columns": list(df.columns),
            "numeric_summary": df.describe().round(2).to_dict(),
            "categorical_summary": {
                column: df[column].value_counts().head(5).to_dict()
                for column in df.select_dtypes(include=["object", "category"]).columns
            }
        }

        prompt = f"""
You are Nexora AI, an expert business data analyst.

Analyze the following dataset summary:
{dataset_summary}

Provide:
1. Three important business insights.
2. Important trends or patterns.
3. Potential business risks.
4. Three practical recommendations.

Use simple language.
Use only the supplied data.
Do not invent facts or numbers.
"""

        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                "http://127.0.0.1:1337/v1/chat/completions",
                json={
                    "model": "Qwen3-0_6B-Q8_0",
                    "messages": [
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    "temperature": 0.2,
                    "max_tokens": 1000
                }
            )

        response.raise_for_status()
        result = response.json()

        insights = result["choices"][0]["message"]["content"]

        return {
            "success": True,
            "model": "Qwen3-0.6B",
            "insights": insights
        }

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="Jan AI took too long to respond."
        )

    except httpx.HTTPStatusError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Jan AI returned an error: {error.response.text}"
        )

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to generate insights: {str(error)}"
        )    

    
         


    
