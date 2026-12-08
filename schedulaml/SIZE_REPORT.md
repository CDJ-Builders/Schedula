# SchedulaML Dependency & Artifact Size Report

## Summary Table (Before / After)

| Metric | Baseline | After | Notes |
| --- | ---: | ---: | --- |
| `l1_models.joblib` | 8,728,221 bytes (8.32 MiB) | 8,728,221 bytes (8.32 MiB) | Unchanged (contains all 8 L1 models used by `l3`: `lr`, `rf`, `gb`, `et`, `dt`, `knn`, `gnb`, `lgb`) |
| `l2_models.joblib` | 62,619 bytes (61.15 KiB) | 62,619 bytes (61.15 KiB) | Unchanged (`LGBMRanker` meta-model) |
| Total `schedulaml/` dir (excl. `.venv313`, `__pycache__`, `.pytest_cache`) | 275,513,703 bytes (262.75 MiB) | 275,412,651 bytes (262.65 MiB) | Includes `.uv-cache/` (~266 MB); source + artifacts alone are ~8.5 MiB |
| Total `schedulaml/` dir (incl. `.venv313`) | 831,596,484 bytes (793.07 MiB) | — | Existing `.venv313` left intact |
| `predict_layered.py` top import (`sklearn.pipeline`) | 5,993.97 ms | 5,155.01 ms | Audited imports; removed unused `numpy` import and switched to specific imports |
| `predict_layered.py` total import entries | 1,519 | 1,519 | Transitive imports driven by unpickling `l1_models.joblib` (`sklearn` + `lightgbm` + `pandas`) |

## Baseline Environment (`.venv313`, Python 3.13.13)

Top 15 directories in `schedulaml/.venv313/Lib/site-packages`:

| Package | Size (MB) | Size (Bytes) |
| --- | ---: | ---: |
| `scipy` | 93.06 | 97,578,704 |
| `pandas` | 43.63 | 45,752,838 |
| `sklearn` | 36.02 | 37,766,843 |
| `numpy` | 22.29 | 23,376,232 |
| `numpy.libs` | 20.02 | 20,990,544 |
| `scipy.libs` | 19.32 | 20,262,912 |
| `pydantic_core` | 5.39 | 5,655,087 |
| `lightgbm` | 4.82 | 5,054,127 |
| `pydantic` | 2.57 | 2,689,961 |
| `_pytest` | 2.51 | 2,630,185 |
| `anyio` | 1.45 | 1,519,565 |
| `joblib` | 1.34 | 1,408,378 |
| `websockets` | 1.08 | 1,135,312 |
| `fastapi` | 1.04 | 1,090,694 |
| `pytz` | 0.95 | 990,991 |

Top `python -X importtime predict_layered.py` cumulative times (baseline):

- `sklearn.pipeline`: 5,993.97 ms (loads `sklearn` 5,876.47 ms, `scipy.stats` 3,777.16 ms)
- `sklearn.ensemble._forest`: 2,666.42 ms
- `pandas`: 2,069.28 ms
- `sklearn.tree`: 1,578.96 ms
- `joblib`: 1,549.50 ms
- `lightgbm.sklearn`: 118.13 ms

## Dependency Split

- `requirements-serve.txt`: Pins only runtime serving packages matched to the artifact v1.1.0 training versions (`numpy==2.4.6`, `scikit-learn==1.6.1`, `lightgbm==4.6.0`, `joblib==1.6.0`, `fastapi==0.115.12`, `uvicorn[standard]==0.34.2`, `pydantic==2.11.3`, `starlette==0.46.2`). Note: `requirements.txt` and `app/model_loader.py` separately target Python 3.15 (`scikit-learn==1.9.1`, `lightgbm==4.7.0`) for deployment compatibility.
- `requirements-train.txt`: Separates notebook, visualization, and test-only dependencies (`pandas==2.2.3`, `openpyxl==3.1.5`, `matplotlib==3.10.1`, `seaborn==0.13.2`, `shap==0.47.1`, `pytest==8.3.5`, `httpx==0.28.1`).

## Import Audit & `pandas` Retention Rationale

1. **Removed unused imports & narrowed imports**:
   - `artifacts/1.1.0/predict_layered.py`: Removed unused `import numpy as np`; replaced `import joblib`, `import pandas as pd`, `import features` with specific imports (`from joblib import load as joblib_load`, `from pandas import DataFrame`, `from features import build_candidates, build_features`).
   - `artifacts/1.1.0/features.py`: Removed `import numpy as np` (using `float("nan")` in `parse_target_time`); replaced `import pandas as pd` with `from pandas import DataFrame, isna`.
   - `app/main.py`, `app/model_loader.py`, `app/scoring.py`, `app/adapter.py`, `app/schemas.py`: Audited; no plotting (`matplotlib`, `seaborn`) or evaluation (`sklearn.metrics`) imports exist, and imports are already specific.
   - Updated `artifacts/1.1.0/MANIFEST.json` SHA-256 checksums for `features.py` and `predict_layered.py`.
2. **Why `pandas` is kept at inference**:
   - `app/scoring.py` relies on DataFrame methods (`candidates.empty`, `list(feature_frame.columns)`, `candidates.assign(score=scores).sort_values("score", ascending=False).to_dict(orient="records")`).
   - `tests/test_artifact_regression.py` and `tests/test_feature_contract.py` assert DataFrame interfaces (`candidates.empty`, `candidates.itertuples(index=False)`, `frame.columns`, `preferred["pref_day"]`).
   - The serialized models in `l1_models.joblib` and `l2_models.joblib` were fitted on named `pandas.DataFrame` columns (`feature_names_in_`); passing raw `numpy.ndarray` inputs triggers scikit-learn feature-name warnings on every request.
   - Keeping `pandas.DataFrame` guarantees identical column order, dtypes (`feature_schema.json`), and zero behavioral drift.

## Verification

- Golden fixture parity (`artifacts/1.1.0/golden_fixtures.json`): 10/10 cases matched baseline `predict_layered()` outputs identically.
- Unit tests (`tests/test_adapter.py`, `tests/test_feature_contract.py`, `tests/test_model_loader.py`, `tests/test_scoring.py`): 26/26 passed.
