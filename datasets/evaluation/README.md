# Evaluation Data Policy

Run `python scripts/prepare_evaluation_data.py` locally to prepare the user-provided message datasets. The generated output is stored under ignored `data/evaluation/` and is labelled `evaluation_only`.

These records may be used for retrieval/fallback evaluation and error analysis. They must not be used to train a model, become authoritative knowledge records, or be presented as verified incidents. Keep any accidental personal information out of reports and logs.
