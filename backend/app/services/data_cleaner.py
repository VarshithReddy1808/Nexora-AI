
import pandas as pd
import numpy as np
from io import BytesIO


def clean_dataset(file_bytes, filename):

    extension = filename.lower().rsplit(".", 1)[-1]

    # Read the uploaded dataset
    if extension == "csv":
        df = pd.read_csv(BytesIO(file_bytes))

    elif extension in ("xlsx", "xls"):
        df = pd.read_excel(BytesIO(file_bytes))

    else:
        raise ValueError("Only CSV and Excel files are supported.")

    if df.empty:
        raise ValueError("The uploaded dataset is empty.")

    # Record original dataset information
    original_rows = len(df)
    missing_before = int(df.isnull().sum().sum())
    duplicates_removed = int(df.duplicated().sum())

    # Remove duplicate rows
    df = df.drop_duplicates().copy()

    # Fill missing values
    for column in df.columns:

        if pd.api.types.is_numeric_dtype(df[column]):

            median_value = df[column].median()

            if pd.isna(median_value):
                df[column] = df[column].fillna(0)
            else:
                df[column] = df[column].fillna(median_value)

        else:
            df[column] = df[column].fillna("Unknown")

    # Cleaning summary
    missing_after = int(df.isnull().sum().sum())

    return {
        "cleaned_dataframe": df,
        "original_rows": original_rows,
        "remaining_rows": len(df),
        "duplicates_removed": duplicates_removed,
        "missing_values_before": missing_before,
        "missing_values_after": missing_after
    }
