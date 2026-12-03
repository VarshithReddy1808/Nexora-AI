
import pandas as pd
import numpy as np
from io import BytesIO


def make_json_safe(value):
    """Convert Pandas and NumPy values into JSON-compatible values."""

    if pd.isna(value):
        return None

    if isinstance(value, np.integer):
        return int(value)

    if isinstance(value, np.floating):
        return float(value)

    if isinstance(value, np.bool_):
        return bool(value)

    if isinstance(value, pd.Timestamp):
        return value.isoformat()

    return value


def analyze_dataset(file_bytes, filename):

    extension = filename.lower().rsplit(".", 1)[-1]

    # Read CSV or Excel file
    if extension == "csv":
        df = pd.read_csv(BytesIO(file_bytes))

    elif extension in ("xlsx", "xls"):
        df = pd.read_excel(BytesIO(file_bytes))

    else:
        raise ValueError("Only CSV and Excel files are supported.")

    if df.empty:
        raise ValueError("The uploaded dataset is empty.")

    # Basic dataset information
    rows, columns = df.shape

    missing_values = df.isnull().sum()

    duplicates = int(df.duplicated().sum())

    # Column information
    column_information = []

    for column in df.columns:

        column_information.append({
            "column": str(column),
            "data_type": str(df[column].dtype),
            "missing_values": int(missing_values[column]),
            "unique_values": int(df[column].nunique(dropna=True))
        })

    # Statistical analysis
    numeric_df = df.select_dtypes(include=np.number)

    statistics = {}

    for column in numeric_df.columns:

        statistics[str(column)] = {
            key: make_json_safe(value)
            for key, value in numeric_df[column].describe().items()
        }

    # First 10 records
    preview = [
        {
            str(key): make_json_safe(value)
            for key, value in record.items()
        }
        for record in df.head(10).to_dict(orient="records")
    ]

    # Final analysis result
    return {
        "filename": filename,
        "total_rows": int(rows),
        "total_columns": int(columns),
        "duplicate_rows": duplicates,
        "total_missing_values": int(missing_values.sum()),
        "columns": column_information,
        "statistics": statistics,
        "preview": preview
    }
