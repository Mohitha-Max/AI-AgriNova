"""Train a crop recommendation model from a CSV dataset.

Expected columns: nitrogen, phosphorus, potassium, temperature, humidity,
ph, rainfall, label
"""
from pathlib import Path
import argparse
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split


def train(dataset: Path, output: Path):
    data = pd.read_csv(dataset)
    target = data.pop("label")
    x_train, x_test, y_train, y_test = train_test_split(data, target, test_size=0.2, random_state=42, stratify=target)
    model = RandomForestClassifier(n_estimators=300, random_state=42, class_weight="balanced")
    model.fit(x_train, y_train)
    print(classification_report(y_test, model.predict(x_test)))
    output.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({"model": model, "features": list(data.columns)}, output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("dataset", type=Path)
    parser.add_argument("--output", type=Path, default=Path("models/crop_recommendation.joblib"))
    args = parser.parse_args()
    train(args.dataset, args.output)
