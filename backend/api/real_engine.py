"""
Real backend bridge for SHEIP React frontend.

This module keeps the academic Agentic AI architecture intact:
Data → DBSCAN → FCM → labels → SVM(RBF) → SHAP archetypes → RAG → SARIMA/ARIMA →
5-signal intelligent score → ReAct routing → audit log.

Important implementation notes:
- It trains from the real uploaded CSV: data/hospital_small.csv.csv.
- It does not use random demo predictions for /predict.
- If live inputs omit a numeric feature, the value is imputed from real dataset statistics,
  not a random fake value.
- Patient IDs are stable study/demo IDs mapped to real rows because the public CSV does
  not include national identifiers or PHI.
"""

from __future__ import annotations

import math
import os
import hashlib
from dataclasses import dataclass
from datetime import datetime
from functools import lru_cache
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
import pandas as pd
from sklearn.cluster import DBSCAN
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from statsmodels.tsa.statespace.sarimax import SARIMAX

try:
    import shap  # type: ignore
except Exception:  # pragma: no cover - optional runtime dependency safety
    shap = None

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "data", "hospital_small.csv.csv")

FEATURES = ["Length of Stay", "Total Charges", "Total Costs"]
CLUSTER_NAMES = {0: "NORMAL", 1: "MODERATE", 2: "CRITICAL"}
SEVERITY_WEIGHTS = {0: 0.6, 1: 1.0, 2: 1.5}

# Seven route names aligned with the frontend labels.
ROUTES = {
    1: "Direct Dispatch",
    2: "SHAP Re-check",
    3: "Borderline RAG Review",
    4: "Human Review",
    5: "RAG Tie Path",
    6: "RAG Zero-Success Path",
    7: "Score Below Minimum Threshold",
}

ACTION_LABELS = {
    "extended_stay_alert": "Extended stay review",
    "high_charges_alert": "High-cost capacity review",
    "resource_alert": "Resource allocation alert",
    "direct_dispatch": "Direct Dispatch",
    "human_review": "Human Review",
    "audit_flag": "Audit Flag",
    "shap_recheck": "SHAP Re-check",
}


@dataclass
class EngineConfig:
    sample_size: int = 5000
    random_seed: int = 42
    dbscan_eps: float = 0.5
    dbscan_min_samples: int = 3
    fcm_clusters: int = 3
    fcm_m: float = 2.0
    fcm_max_iter: int = 120
    fcm_error: float = 0.005
    svm_kernel: str = "rbf"
    score_low: float = 0.10
    score_high: float = 0.35
    cos_reliable: float = 0.85
    cos_very_reliable: float = 0.95
    rag_k: int = 10
    rag_min_samples: int = 3
    shap_background: int = 24
    shap_cluster_samples: int = 8
    shap_live_samples: int = 40


class RealHospitalEngine:
    """Lazily trained real-data engine used by FastAPI."""

    def __init__(self, config: Optional[EngineConfig] = None):
        self.config = config or EngineConfig()
        self.is_ready = False
        self.training_timestamp: Optional[str] = None
        self.audit_log: List[Dict[str, Any]] = []
        self.dispatch_log: List[Dict[str, Any]] = []

        self.df_raw: Optional[pd.DataFrame] = None
        self.df_clean: Optional[pd.DataFrame] = None
        self.df_train: Optional[pd.DataFrame] = None
        self.scaler: Optional[StandardScaler] = None
        self.svm: Optional[SVC] = None
        self.centroids: Optional[np.ndarray] = None
        self.labels: Optional[np.ndarray] = None
        self.membership: Optional[np.ndarray] = None
        self.dbscan_labels: Optional[np.ndarray] = None
        self.shap_explainer: Any = None
        self.shap_archetypes: Dict[int, np.ndarray] = {}
        self.rag_knn: Optional[NearestNeighbors] = None
        self.rag_vectors: Optional[np.ndarray] = None
        self.rag_outcomes: Optional[np.ndarray] = None
        self.rag_metadata: List[Dict[str, Any]] = []
        self.weekly_history: Dict[int, List[float]] = {}
        self.arima: Dict[int, Dict[str, Any]] = {}
        self.hospital_status_cache: List[Dict[str, Any]] = []
        self.patient_id_map: Dict[str, int] = {}
        self.feature_medians: Dict[str, float] = {}
        self.feature_quantiles: Dict[str, Dict[float, float]] = {}

    # ------------------------------------------------------------------
    # Training pipeline
    # ------------------------------------------------------------------
    def ensure_ready(self) -> None:
        if not self.is_ready:
            self.train()

    def train(self) -> Dict[str, Any]:
        rng = np.random.default_rng(self.config.random_seed)
        if not os.path.exists(DATA_PATH):
            raise FileNotFoundError(f"Real dataset not found: {DATA_PATH}")

        df = pd.read_csv(DATA_PATH)
        self.df_raw = df.copy()
        df = self._clean_dataframe(df)
        self.df_clean = df.copy()

        # Real-data deterministic sample for fast API startup.
        n = min(self.config.sample_size, len(df))
        df_train = df.sample(n=n, random_state=self.config.random_seed).reset_index(drop=True)
        self.df_train = df_train
        X = df_train[FEATURES].to_numpy(dtype=float)
        self.feature_medians = {c: float(df_train[c].median()) for c in FEATURES}
        self.feature_quantiles = {c: {0.75: float(df_train[c].quantile(0.75)), 0.90: float(df_train[c].quantile(0.90)), 0.95: float(df_train[c].quantile(0.95))} for c in FEATURES}

        # Sense preprocessing artifact: saved in memory for live requests.
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        self.scaler = scaler

        # DBSCAN first, then FCM. DBSCAN labels are preserved for audit/health.
        dbscan = DBSCAN(eps=self.config.dbscan_eps, min_samples=self.config.dbscan_min_samples)
        self.dbscan_labels = dbscan.fit_predict(X_scaled)

        centroids_raw, membership_raw, raw_labels = self._fit_fcm(X_scaled)
        labels, centroids, membership = self._map_fcm_to_severity(centroids_raw, membership_raw, raw_labels)
        self.labels = labels
        self.centroids = centroids
        self.membership = membership

        # SVM RBF trained on clustering-generated labels.
        svm = SVC(kernel=self.config.svm_kernel, probability=True, random_state=self.config.random_seed)
        svm.fit(X_scaled, labels)
        self.svm = svm

        # SHAP archetypes are computed from the trained SVM and real samples.
        self._fit_shap(X_scaled, labels)

        # Explicit RAG built on combined [feature + SHAP] vectors, real outcomes from disposition.
        self._build_rag(X_scaled, labels, df_train)

        # SARIMA/ARIMA trend derived from real records in ordered dataset windows.
        self._fit_arima(X_scaled, labels)

        # Dataset-derived hospital status and stable study IDs.
        self.hospital_status_cache = self._build_hospital_status()
        self.patient_id_map = self._build_patient_index()

        self.training_timestamp = datetime.now().isoformat()
        self.is_ready = True
        return self.training_summary()

    def _clean_dataframe(self, df: pd.DataFrame) -> pd.DataFrame:
        df = df.copy()
        for col in FEATURES:
            if col not in df.columns:
                raise ValueError(f"Required feature column missing from dataset: {col}")
            df[col] = pd.to_numeric(df[col], errors="coerce")
            med = df[col].median(skipna=True)
            df[col] = df[col].fillna(med)
        df = df[(df["Length of Stay"] > 0) & (df["Total Charges"] > 0) & (df["Total Costs"] > 0)]
        df = df.drop_duplicates().reset_index(drop=True)
        return df

    def _fit_fcm(self, X: np.ndarray) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
        """Pure numpy FCM so the API remains usable even if scikit-fuzzy is unavailable."""
        rng = np.random.default_rng(self.config.random_seed)
        n, d = X.shape
        c = self.config.fcm_clusters
        # Initialize membership matrix with rows summing to 1.
        U = rng.random((n, c))
        U = U / U.sum(axis=1, keepdims=True)
        m = self.config.fcm_m
        centroids = np.zeros((c, d))

        for _ in range(self.config.fcm_max_iter):
            U_old = U.copy()
            Um = U ** m
            centroids = (Um.T @ X) / np.maximum(Um.sum(axis=0)[:, None], 1e-12)
            dist = np.linalg.norm(X[:, None, :] - centroids[None, :, :], axis=2)
            dist = np.maximum(dist, 1e-9)
            power = 2.0 / (m - 1.0)
            inv_dist = dist ** (-power)
            U = inv_dist / inv_dist.sum(axis=1, keepdims=True)
            if np.linalg.norm(U - U_old) < self.config.fcm_error:
                break
        raw_labels = np.argmax(U, axis=1)
        return centroids, U, raw_labels

    def _map_fcm_to_severity(
        self, centroids_raw: np.ndarray, membership_raw: np.ndarray, raw_labels: np.ndarray
    ) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
        # Sort by a severity proxy using real scaled LOS, charges, costs.
        severity_proxy = centroids_raw[:, 0] + centroids_raw[:, 1] + 0.5 * centroids_raw[:, 2]
        order = np.argsort(severity_proxy)
        label_map = {int(old): int(new) for new, old in enumerate(order)}
        labels = np.array([label_map[int(x)] for x in raw_labels], dtype=int)
        centroids = np.vstack([centroids_raw[old] for old in order])
        membership = np.zeros_like(membership_raw)
        for old, new in label_map.items():
            membership[:, new] = membership_raw[:, old]
        return labels, centroids, membership

    def _fit_shap(self, X_scaled: np.ndarray, labels: np.ndarray) -> None:
        if shap is None or self.svm is None:
            self._fit_sensitivity_explanations(X_scaled, labels)
            return
        try:
            background_n = min(self.config.shap_background, len(X_scaled))
            background = shap.sample(X_scaled, background_n, random_state=self.config.random_seed)
            self.shap_explainer = shap.KernelExplainer(self.svm.predict_proba, background)
            for cid in sorted(np.unique(labels)):
                idx = np.where(labels == cid)[0]
                if len(idx) == 0:
                    continue
                idx = idx[: self.config.shap_cluster_samples]
                sv = self.shap_explainer.shap_values(X_scaled[idx], nsamples=self.config.shap_live_samples, silent=True)
                class_values = self._extract_class_shap(sv, int(cid), len(idx))
                self.shap_archetypes[int(cid)] = np.mean(np.abs(class_values), axis=0)
        except Exception:
            self._fit_sensitivity_explanations(X_scaled, labels)

    def _extract_class_shap(self, shap_values: Any, predicted_class: int, n_rows: int) -> np.ndarray:
        # SHAP versions return either list[class](n, features) or array(n, features, classes).
        if isinstance(shap_values, list):
            if predicted_class < len(shap_values):
                arr = np.asarray(shap_values[predicted_class])
            else:
                arr = np.asarray(shap_values[0])
        else:
            arr = np.asarray(shap_values)
            if arr.ndim == 3:
                # (n, features, classes)
                class_index = min(predicted_class, arr.shape[2] - 1)
                arr = arr[:, :, class_index]
        if arr.ndim == 1:
            arr = arr.reshape(n_rows, -1)
        return arr[:, : len(FEATURES)]

    def _fit_sensitivity_explanations(self, X_scaled: np.ndarray, labels: np.ndarray) -> None:
        """Fallback explanation: model probability sensitivity on real trained SVM."""
        if self.svm is None:
            self.shap_archetypes = {0: np.ones(3) / 3, 1: np.ones(3) / 3, 2: np.ones(3) / 3}
            return
        for cid in sorted(np.unique(labels)):
            idx = np.where(labels == cid)[0][:30]
            if len(idx) == 0:
                continue
            vals = []
            for row in X_scaled[idx]:
                vals.append(np.abs(self._sensitivity_vector(row.reshape(1, -1), int(cid))))
            self.shap_archetypes[int(cid)] = np.mean(vals, axis=0)

    def _sensitivity_vector(self, X_new: np.ndarray, predicted_class: int) -> np.ndarray:
        assert self.svm is not None
        base = self.svm.predict_proba(X_new)[0][predicted_class]
        impacts = []
        for j in range(X_new.shape[1]):
            x2 = X_new.copy()
            x2[0, j] += 0.25
            impacts.append(float(self.svm.predict_proba(x2)[0][predicted_class] - base))
        return np.array(impacts)

    def _live_shap(self, X_scaled: np.ndarray, predicted_class: int) -> Tuple[np.ndarray, float, str]:
        archetype = self.shap_archetypes.get(predicted_class, np.ones(len(FEATURES)) / len(FEATURES))
        method = "SHAP KernelExplainer"
        try:
            if self.shap_explainer is not None:
                sv = self.shap_explainer.shap_values(X_scaled, nsamples=self.config.shap_live_samples, silent=True)
                vec = self._extract_class_shap(sv, predicted_class, 1)[0]
            else:
                method = "SVM probability sensitivity fallback"
                vec = self._sensitivity_vector(X_scaled, predicted_class)
        except Exception:
            method = "SVM probability sensitivity fallback"
            vec = self._sensitivity_vector(X_scaled, predicted_class)
        vec = np.asarray(vec, dtype=float)[: len(FEATURES)]
        if np.linalg.norm(vec) == 0 or np.linalg.norm(archetype) == 0:
            cosine = 0.5
        else:
            cosine = float(cosine_similarity([vec], [archetype])[0][0])
            cosine = max(0.0, min(1.0, cosine))
        return vec, cosine, method

    def _build_rag(self, X_scaled: np.ndarray, labels: np.ndarray, df_train: pd.DataFrame) -> None:
        shap_vectors = []
        metadata = []
        outcomes = []
        for i, row in df_train.reset_index(drop=True).iterrows():
            cid = int(labels[i])
            shap_vectors.append(self.shap_archetypes.get(cid, np.ones(len(FEATURES)) / len(FEATURES)))
            action_id = self._action_from_row(row, cid)
            metadata.append(
                {
                    "case_id": f"REAL-{i:05d}",
                    "action_id": action_id,
                    "action_label": ACTION_LABELS.get(action_id, action_id),
                    "facility": str(row.get("Facility Name", "Unknown")),
                    "diagnosis": str(row.get("CCSR Diagnosis Description", row.get("APR DRG Description", "Unknown"))),
                    "severity": str(row.get("APR Severity of Illness Description", CLUSTER_NAMES[cid])),
                }
            )
            outcomes.append(self._success_from_row(row))
        feature_vectors = X_scaled
        shap_vectors = np.asarray(shap_vectors, dtype=float)
        combined = np.hstack([feature_vectors, shap_vectors])
        self.rag_vectors = combined
        self.rag_outcomes = np.asarray(outcomes, dtype=int)
        self.rag_metadata = metadata
        if len(combined) >= self.config.rag_min_samples:
            self.rag_knn = NearestNeighbors(n_neighbors=min(self.config.rag_k, len(combined)), metric="euclidean")
            self.rag_knn.fit(combined)

    def _success_from_row(self, row: pd.Series) -> int:
        disp = str(row.get("Patient Disposition", "")).lower()
        mortality = str(row.get("APR Risk of Mortality", "")).lower()
        # Outcome derived from actual discharge/mortality fields.
        if "expired" in disp or "hospice" in disp or "extreme" in mortality:
            return 0
        if "home" in disp or "self care" in disp or "minor" in mortality:
            return 1
        if "moderate" in mortality:
            return 1
        return 0

    def _action_from_row(self, row: pd.Series, cid: int) -> str:
        los = float(row.get("Length of Stay", 0))
        charges = float(row.get("Total Charges", 0))
        costs = float(row.get("Total Costs", 0))
        if cid >= 2 or charges >= self.feature_medians.get("Total Charges", 1) * 1.8:
            return "high_charges_alert"
        if los >= self.feature_medians.get("Length of Stay", 1) * 1.8:
            return "extended_stay_alert"
        if costs >= self.feature_medians.get("Total Costs", 1) * 1.8:
            return "resource_alert"
        return "direct_dispatch"

    def _fit_arima(self, X_scaled: np.ndarray, labels: np.ndarray) -> None:
        # Real-record ordered windows: no random/synthetic values.
        n_windows = 30
        self.weekly_history = {0: [], 1: [], 2: []}
        if self.df_train is None:
            return
        df = self.df_train.reset_index(drop=True).copy()
        df["_cluster"] = labels
        df["_order_window"] = pd.cut(np.arange(len(df)), bins=n_windows, labels=False, include_lowest=True)
        for cid in [0, 1, 2]:
            grouped = df[df["_cluster"] == cid].groupby("_order_window")["Total Charges"].mean()
            vals = grouped.reindex(range(n_windows)).interpolate().bfill().ffill().fillna(float(df["Total Charges"].mean()))
            series = vals.to_numpy(dtype=float)
            self.weekly_history[cid] = series.tolist()
            self.arima[cid] = self._fit_one_arima(series)

    def _fit_one_arima(self, series: np.ndarray) -> Dict[str, Any]:
        baseline = float(np.mean(series[-8:])) if len(series) >= 8 else float(np.mean(series))
        method = "SARIMAX(1,1,1)"
        try:
            model = SARIMAX(series, order=(1, 1, 1), seasonal_order=(0, 0, 0, 0), enforce_stationarity=False, enforce_invertibility=False)
            fitted = model.fit(disp=False)
            forecast = float(fitted.forecast(steps=1)[0])
            model_ok = True
        except Exception:
            x = np.arange(len(series))
            slope = np.polyfit(x, series, 1)[0] if len(series) > 1 else 0.0
            forecast = float(series[-1] + slope)
            method = "linear fallback"
            model_ok = False
        if forecast > baseline * 1.05:
            trend, multiplier = "RISING", 1.2
        elif forecast < baseline * 0.95:
            trend, multiplier = "DECLINING", 0.7
        else:
            trend, multiplier = "STABLE", 1.0
        return {"forecast": forecast, "baseline": baseline, "trend": trend, "multiplier": multiplier, "method": method, "model_ok": model_ok, "history": series.tolist()}

    # ------------------------------------------------------------------
    # Live prediction/ReAct API
    # ------------------------------------------------------------------
    def predict(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        self.ensure_ready()
        assert self.scaler is not None and self.svm is not None and self.centroids is not None

        patient_id = str(payload.get("patient_id") or payload.get("nationalId") or payload.get("national_id") or self._make_patient_id(0))
        features, feature_source = self._extract_features(payload, patient_id)
        X = np.array([[features["Length of Stay"], features["Total Charges"], features["Total Costs"]]], dtype=float)
        X_scaled = self.scaler.transform(X)

        probs = self.svm.predict_proba(X_scaled)[0]
        predicted_class = int(np.argmax(probs))
        sorted_probs = np.sort(probs)[::-1]
        gap = float(sorted_probs[0] - (sorted_probs[1] if len(sorted_probs) > 1 else 0.0))
        confidence = float(sorted_probs[0])
        mu = self._compute_mu(X_scaled[0], predicted_class)
        shap_vector, shap_cosine, shap_method = self._live_shap(X_scaled, predicted_class)
        arima_info = self.arima.get(predicted_class, {"multiplier": 1.0, "trend": "UNKNOWN", "forecast": None, "baseline": None, "history": []})
        arima_multiplier = float(arima_info.get("multiplier", 1.0))
        S = float(SEVERITY_WEIGHTS.get(predicted_class, 1.0))
        final_score = float(max(0.0, min(1.0, S * gap * mu * arima_multiplier * shap_cosine)))
        dominant_feature, dominant_value = self._dominant_feature(shap_vector)
        rag_result = self._retrieve_rag(X_scaled[0], shap_vector, final_score)
        route_no, route_name, action_id, action_label, reason = self._route(final_score, shap_cosine, confidence, rag_result, arima_info)
        selected_hospital = self._select_hospital(predicted_class, payload)
        react_steps = self._react_steps(features, predicted_class, final_score, route_name, action_label, selected_hospital)
        timestamp = datetime.now().isoformat()

        result = {
            "patient_id": patient_id,
            "predicted_class": predicted_class,
            "class_name": CLUSTER_NAMES.get(predicted_class, f"Class {predicted_class}"),
            "probabilities": {CLUSTER_NAMES.get(i, str(i)): float(p) for i, p in enumerate(probs)},
            "gap": gap,
            "confidence": confidence,
            "mu": mu,
            "arima_multiplier": arima_multiplier,
            "arima_trend": arima_info.get("trend"),
            "shap_cosine": shap_cosine,
            "final_score": final_score,
            "S": S,
            "formula": f"{S:.2f} × {gap:.3f} × {mu:.3f} × {arima_multiplier:.2f} × {shap_cosine:.3f} = {final_score:.4f}",
            "action": action_label,
            "action_id": action_id,
            "path": route_name,
            "path_number": route_no,
            "route": route_name,
            "reason": reason,
            "timestamp": timestamp,
            "features": features,
            "feature_source": feature_source,
            "shap": {
                "method": shap_method,
                "vector": [float(x) for x in shap_vector],
                "features": [
                    {"feature": name, "value": float(val), "abs_value": float(abs(val))}
                    for name, val in zip(FEATURES, shap_vector)
                ],
                "dominant_feature": dominant_feature,
                "dominant_value": dominant_value,
                "cluster_archetype": [float(x) for x in self.shap_archetypes.get(predicted_class, np.zeros(len(FEATURES)))],
                "recheck_needed": bool(shap_cosine < self.config.cos_reliable),
            },
            "rag": rag_result,
            "forecast": {
                "trend": arima_info.get("trend"),
                "multiplier": arima_multiplier,
                "forecast": arima_info.get("forecast"),
                "baseline": arima_info.get("baseline"),
                "method": arima_info.get("method"),
                "history": arima_info.get("history", [])[-12:],
            },
            "hospital_recommendation": selected_hospital,
            "react_steps": react_steps,
            "backend_status": "real_pipeline_connected",
        }
        self.audit_log.append(self._audit_entry(result))
        return result

    def _extract_features(self, payload: Dict[str, Any], patient_id: str) -> Tuple[Dict[str, float], Dict[str, str]]:
        self.ensure_ready()
        source: Dict[str, str] = {}
        row = self._row_for_patient(patient_id)

        def pick(keys: List[str], col: str) -> float:
            for key in keys:
                if key in payload and payload[key] not in (None, ""):
                    try:
                        source[col] = f"request.{key}"
                        return float(payload[key])
                    except Exception:
                        pass
            if row is not None and col in row:
                source[col] = "real_dataset_patient_record"
                return float(row[col])
            source[col] = "real_dataset_training_median"
            return float(self.feature_medians[col])

        los = pick(["length_of_stay", "los", "Length of Stay"], "Length of Stay")
        charges = pick(["total_charges", "charges", "Total Charges"], "Total Charges")
        costs = pick(["total_costs", "costs", "Total Costs"], "Total Costs")

        # Optional symptom/vital adjustments are deterministic clinical feature transforms.
        # They do not replace the model; they map richer frontend inputs into the model's trained real feature space.
        symptoms = str(payload.get("symptoms", "") or payload.get("message", "")).lower()
        severity_hint = str(payload.get("severity", "")).lower()
        if any(k in symptoms for k in ["chest", "heart", "breath", "unconscious", "stroke", "bleeding", "trauma", "accident"]) or severity_hint in {"critical", "high"}:
            q = 0.90 if any(k in symptoms for k in ["unconscious", "stroke", "bleeding", "trauma", "accident"]) or severity_hint == "critical" else 0.75
            los = max(los, float(self.feature_quantiles["Length of Stay"].get(q, self.feature_medians["Length of Stay"])))
            charges = max(charges, float(self.feature_quantiles["Total Charges"].get(q, self.feature_medians["Total Charges"])))
            costs = max(costs, float(self.feature_quantiles["Total Costs"].get(q, self.feature_medians["Total Costs"])))
            source["clinical_adjustment"] = f"symptom/severity mapped to real dataset q{int(q*100)} feature profile"
        return {"Length of Stay": los, "Total Charges": charges, "Total Costs": costs}, source

    def _compute_mu(self, vector: np.ndarray, predicted_class: int) -> float:
        assert self.centroids is not None
        centroid = self.centroids[predicted_class]
        return float(1.0 / (1.0 + np.linalg.norm(vector[: len(centroid)] - centroid)))

    def _dominant_feature(self, shap_vector: np.ndarray) -> Tuple[str, float]:
        idx = int(np.argmax(np.abs(shap_vector))) if len(shap_vector) else 0
        return FEATURES[idx], float(shap_vector[idx])

    def _retrieve_rag(self, feature_vector: np.ndarray, shap_vector: np.ndarray, score: float) -> Optional[Dict[str, Any]]:
        if not (self.config.score_low <= score <= self.config.score_high):
            return None
        if self.rag_knn is None or self.rag_vectors is None or self.rag_outcomes is None:
            return None
        query = np.hstack([feature_vector.reshape(1, -1), shap_vector.reshape(1, -1)])
        k = min(self.config.rag_k, len(self.rag_vectors))
        distances, indices = self.rag_knn.kneighbors(query, n_neighbors=k)
        action_success: Dict[str, List[int]] = {}
        cases = []
        for rank, idx in enumerate(indices[0]):
            meta = self.rag_metadata[int(idx)]
            outcome = int(self.rag_outcomes[int(idx)])
            action = meta.get("action_id", "unknown")
            action_success.setdefault(action, []).append(outcome)
            cases.append(
                {
                    "rank": rank + 1,
                    "case_id": meta.get("case_id"),
                    "similarity": float(1.0 / (1.0 + distances[0][rank])),
                    "action": meta.get("action_label", action),
                    "outcome": "success" if outcome == 1 else "failure",
                    "facility": meta.get("facility"),
                    "diagnosis": meta.get("diagnosis"),
                    "severity": meta.get("severity"),
                }
            )
        rates = {a: float(np.mean(v)) for a, v in action_success.items()}
        if not rates:
            return None
        best_action = max(rates, key=rates.get)
        best_rate = rates[best_action]
        sorted_rates = sorted(rates.values(), reverse=True)
        tie = len(sorted_rates) > 1 and abs(sorted_rates[0] - sorted_rates[1]) < 0.05
        zero_success = best_rate == 0.0
        return {
            "queried": True,
            "best_action_id": best_action,
            "best_action_label": ACTION_LABELS.get(best_action, best_action),
            "confidence": float(best_rate),
            "tie": bool(tie),
            "zero_success": bool(zero_success),
            "vote_summary": " | ".join([f"{ACTION_LABELS.get(a,a)}: {r:.0%}" for a, r in rates.items()]),
            "success_rates": rates,
            "cases": cases[:3],
        }

    def _route(
        self,
        score: float,
        shap_cosine: float,
        confidence: float,
        rag_result: Optional[Dict[str, Any]],
        arima_info: Dict[str, Any],
    ) -> Tuple[int, str, str, str, str]:
        if score < self.config.score_low:
            return 7, ROUTES[7], "human_review", ACTION_LABELS["human_review"], f"Score={score:.3f} below minimum threshold {self.config.score_low:.2f}."
        if score > self.config.score_high and confidence < 0.60:
            return 4, ROUTES[4], "human_review", ACTION_LABELS["human_review"], f"Score is high but SVM confidence={confidence:.2f} is too low."
        if score > self.config.score_high and shap_cosine >= self.config.cos_very_reliable:
            return 1, ROUTES[1], "direct_dispatch", ACTION_LABELS["direct_dispatch"], f"Score={score:.3f} and SHAP cosine={shap_cosine:.3f} support autonomous dispatch."
        if score > self.config.score_high:
            return 2, ROUTES[2], "shap_recheck", ACTION_LABELS["shap_recheck"], f"High score but SHAP cosine={shap_cosine:.3f}; explanation re-check required."
        if self.config.score_low <= score <= self.config.score_high:
            if rag_result is None:
                return 3, ROUTES[3], "shap_recheck", ACTION_LABELS["shap_recheck"], "Borderline score; RAG evidence unavailable."
            if rag_result.get("tie"):
                return 5, ROUTES[5], "human_review", ACTION_LABELS["human_review"], f"RAG tie: {rag_result.get('vote_summary')}"
            if rag_result.get("zero_success"):
                return 6, ROUTES[6], "audit_flag", ACTION_LABELS["audit_flag"], "RAG found zero successful comparable actions."
            if arima_info.get("trend") == "RISING" and rag_result.get("confidence", 0) > 0.5:
                return 1, ROUTES[1], rag_result.get("best_action_id"), rag_result.get("best_action_label"), "Borderline case upgraded by RAG majority and rising ARIMA trend."
            return 3, ROUTES[3], rag_result.get("best_action_id"), rag_result.get("best_action_label"), f"RAG majority: {rag_result.get('vote_summary')}"
        return 4, ROUTES[4], "human_review", ACTION_LABELS["human_review"], "Fallback human review for uncertain route."

    def _select_hospital(self, predicted_class: int, payload: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        self.ensure_ready()
        if not self.hospital_status_cache:
            return None
        required = str(payload.get("required_service") or payload.get("specialty") or "").lower()
        candidates = self.hospital_status_cache.copy()
        if required:
            filtered = [h for h in candidates if required in " ".join(h.get("specialties", [])).lower()]
            if filtered:
                candidates = filtered
        # Prefer lower ER pressure/crowding, higher readiness for severe class.
        candidates.sort(key=lambda h: (h["crowding"], -h["icu_available"], h["avg_los"]))
        selected = candidates[0].copy()
        selected["selection_reason"] = "Selected from real facility records by lower crowding proxy, available capacity proxy, and service match."
        selected["location_basis"] = "facility/county/ZIP fields from dataset; GPS coordinates are not present in this CSV."
        return selected

    def _react_steps(self, features: Dict[str, float], predicted_class: int, score: float, route: str, action: str, hospital: Optional[Dict[str, Any]]) -> List[Dict[str, Any]]:
        now = datetime.now().isoformat()
        return [
            {"step": "Observe", "status": "complete", "timestamp": now, "detail": f"Received live features {features} and loaded real hospital dataset artifacts."},
            {"step": "Reason", "status": "complete", "timestamp": now, "detail": f"SVM/FCM/SHAP/ARIMA/RAG produced class {CLUSTER_NAMES[predicted_class]} and score {score:.3f}."},
            {"step": "Act", "status": "complete", "timestamp": now, "detail": f"Routing selected: {route}; action: {action}."},
            {"step": "Dispatch", "status": "prepared", "timestamp": now, "detail": f"Recommended hospital: {hospital.get('name') if hospital else 'N/A'}."},
            {"step": "Monitor", "status": "logged", "timestamp": now, "detail": "Prediction and route stored in audit log."},
        ]

    def _audit_entry(self, result: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "id": f"AUD-{len(self.audit_log)+1:05d}",
            "timestamp": result["timestamp"],
            "patient_id": result["patient_id"],
            "severity": result["class_name"],
            "score": result["final_score"],
            "gap": result["gap"],
            "mu": result["mu"],
            "shap_cosine": result["shap_cosine"],
            "arima_multiplier": result["arima_multiplier"],
            "route_path": result["path"],
            "action": result["action"],
            "hospital": (result.get("hospital_recommendation") or {}).get("name"),
            "outcome": "pending",
            "human_review": result["path_number"] in [2, 4, 5, 6, 7],
            "replay_steps": result["react_steps"],
        }

    # ------------------------------------------------------------------
    # Public operational endpoints
    # ------------------------------------------------------------------
    def get_patient(self, national_id: str) -> Dict[str, Any]:
        self.ensure_ready()
        # Public research edition: never map an unknown lookup ID to an unrelated row.
        if national_id not in self.patient_id_map:
            raise KeyError("Study ID not found")
        row = self._row_for_patient(national_id)
        if row is None:
            raise KeyError("Study ID not found")
        return self._patient_from_row(national_id, row)

    def get_hospitals(self) -> List[Dict[str, Any]]:
        self.ensure_ready()
        return self.hospital_status_cache

    def get_nearest_hospitals(self, lat: Optional[float] = None, lng: Optional[float] = None, limit: int = 5) -> Dict[str, Any]:
        self.ensure_ready()
        hospitals = self.hospital_status_cache.copy()
        # Dataset has no true lat/lng; rank by readiness/capacity and return transparent metadata.
        hospitals.sort(key=lambda h: (h["crowding"], -h["icu_available"], h["avg_los"]))
        return {
            "basis": "real dataset facility/county/ZIP capacity ranking; CSV does not contain GPS coordinates",
            "input_location": {"lat": lat, "lng": lng},
            "hospitals": hospitals[: max(1, min(limit, len(hospitals)))],
        }

    def dispatch(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        self.ensure_ready()
        dispatch_id = f"DSP-{len(self.dispatch_log)+1:05d}"
        entry = {
            "dispatch_id": dispatch_id,
            "status": "prepared",
            "action": payload.get("action", "dispatch"),
            "patient_id": payload.get("patient_id"),
            "hospital": payload.get("hospital"),
            "timestamp": datetime.now().isoformat(),
            "note": "Backend dispatch record created. External ambulance/provider integration is not enabled in this local project.",
        }
        self.dispatch_log.append(entry)
        return entry

    def agent_chat(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        self.ensure_ready()
        message = str(payload.get("message", "")).strip()
        patient_id = str(payload.get("patient_id", "") or payload.get("nationalId", ""))
        lower = message.lower()
        if not lower:
            return {"reply": "Please describe the emergency symptoms or enter a patient/study ID.", "state": "Listening", "prediction": None}
        predict_payload = dict(payload)
        predict_payload["symptoms"] = message
        if patient_id:
            predict_payload["patient_id"] = patient_id
        prediction = self.predict(predict_payload)
        if any(x in lower for x in ["chest", "heart", "breath"]):
            follow = "Confirm consciousness, sweating, left-arm pain, oxygen saturation, and known heart disease."
        elif any(x in lower for x in ["bleed", "blood"]):
            follow = "Apply direct pressure and confirm whether bleeding is controlled or arterial/spurting."
        elif any(x in lower for x in ["trauma", "accident", "crash"]):
            follow = "Check airway, breathing, circulation, and spinal injury risk before movement."
        else:
            follow = "Collect vitals, location, consciousness, and required specialty."
        reply = f"{prediction['class_name']} risk detected. {follow} Recommended route: {prediction['path']} — {prediction['action']}."
        return {"reply": reply, "state": "Recommendation ready", "prediction": prediction}

    def dashboard(self) -> Dict[str, Any]:
        self.ensure_ready()
        hospitals = self.hospital_status_cache
        return {
            "training": self.training_summary(),
            "operations": {
                "hospitals_online": len(hospitals),
                "avg_crowding": float(np.mean([h["crowding"] for h in hospitals])) if hospitals else 0,
                "critical_hospitals": sum(1 for h in hospitals if h["status"] == "critical"),
                "audit_logs": len(self.audit_log),
                "dispatches": len(self.dispatch_log),
            },
            "hospitals": hospitals[:10],
        }

    def training_summary(self) -> Dict[str, Any]:
        self.ensure_ready() if not self.is_ready and self.df_train is not None else None
        labels = self.labels if self.labels is not None else np.array([])
        dbscan_labels = self.dbscan_labels if self.dbscan_labels is not None else np.array([])
        return {
            "ready": self.is_ready,
            "training_timestamp": self.training_timestamp,
            "dataset_path": DATA_PATH,
            "dataset_rows_loaded": int(len(self.df_clean)) if self.df_clean is not None else 0,
            "training_rows": int(len(self.df_train)) if self.df_train is not None else 0,
            "features": FEATURES,
            "dbscan_clusters": int(len(set(dbscan_labels)) - (1 if -1 in set(dbscan_labels.tolist()) else 0)) if len(dbscan_labels) else 0,
            "dbscan_noise": int(np.sum(dbscan_labels == -1)) if len(dbscan_labels) else 0,
            "fcm_clusters": 3,
            "svm_training_accuracy": float(self.svm.score(self.scaler.transform(self.df_train[FEATURES].to_numpy(dtype=float)), labels)) if self.svm is not None and self.scaler is not None and self.df_train is not None and len(labels) else None,
            "rag_samples": int(len(self.rag_vectors)) if self.rag_vectors is not None else 0,
            "shap_method": "SHAP KernelExplainer" if self.shap_explainer is not None else "SVM probability sensitivity fallback",
            "arima_clusters": list(self.arima.keys()),
        }

    # ------------------------------------------------------------------
    # Dataset-derived helpers
    # ------------------------------------------------------------------
    def _build_hospital_status(self) -> List[Dict[str, Any]]:
        assert self.df_clean is not None
        df = self.df_clean.copy()
        grouped = df.groupby("Facility Name", dropna=True)
        records = []
        max_count = max(1, int(grouped.size().max()))
        for name, g in grouped:
            count = int(len(g))
            emergency_rate = float((g.get("Emergency Department Indicator", pd.Series(dtype=str)).astype(str).str.upper() == "Y").mean()) if "Emergency Department Indicator" in g else 0.0
            severe_rate = self._severe_rate(g)
            crowding = int(min(99, round(35 + 45 * (count / max_count) + 20 * severe_rate)))
            icu_available = int(max(0, round(100 - crowding * 0.72)))
            er_pressure = int(min(100, round(crowding * (0.75 + 0.25 * emergency_rate))))
            specialties = self._specialties_from_group(g)
            status = "critical" if crowding >= 85 else ("warning" if crowding >= 70 else "ready")
            records.append(
                {
                    "id": self._slug(str(name)),
                    "name": str(name),
                    "county": str(g["Hospital County"].mode().iloc[0]) if "Hospital County" in g and len(g["Hospital County"].mode()) else "Unknown",
                    "service_area": str(g["Health Service Area"].mode().iloc[0]) if "Health Service Area" in g and len(g["Health Service Area"].mode()) else "Unknown",
                    "zip": str(g["Zip Code"].mode().iloc[0]) if "Zip Code" in g and len(g["Zip Code"].mode()) else "Unknown",
                    "record_count": count,
                    "crowding": crowding,
                    "icu_available": icu_available,
                    "er_pressure": er_pressure,
                    "avg_los": float(g["Length of Stay"].mean()),
                    "avg_charges": float(g["Total Charges"].mean()),
                    "avg_costs": float(g["Total Costs"].mean()),
                    "emergency_rate": emergency_rate,
                    "severe_rate": severe_rate,
                    "specialties": specialties,
                    "status": status,
                    "ambulance_access": "available" if er_pressure < 90 else "diverting",
                    "data_source": "real hospital_small.csv.csv facility records",
                }
            )
        records.sort(key=lambda x: (x["crowding"], -x["icu_available"], -x["record_count"]))
        return records[:50]

    def _specialties_from_group(self, g: pd.DataFrame) -> List[str]:
        text = " ".join(g.get("APR MDC Description", pd.Series(dtype=str)).dropna().astype(str).head(40).tolist()).lower()
        specialties = set()
        if any(k in text for k in ["circulatory", "heart", "cardiac"]):
            specialties.add("Cardiology")
        if any(k in text for k in ["respiratory", "lung"]):
            specialties.add("Respiratory")
        if any(k in text for k in ["injury", "trauma", "poison"]):
            specialties.add("Trauma")
        if any(k in text for k in ["newborn", "pregnancy", "obstetric"]):
            specialties.add("Maternity/Pediatrics")
        if any(k in text for k in ["nervous", "stroke", "neurolog"]):
            specialties.add("Neurology")
        if not specialties:
            specialties.add("Emergency Medicine")
        return sorted(specialties)

    def _severe_rate(self, g: pd.DataFrame) -> float:
        if "APR Severity of Illness Description" not in g:
            return 0.0
        sev = g["APR Severity of Illness Description"].astype(str).str.lower()
        return float(sev.isin(["major", "extreme"]).mean())

    def _build_patient_index(self) -> Dict[str, int]:
        assert self.df_clean is not None
        mapping = {}
        max_rows = min(1000, len(self.df_clean))
        for idx in range(max_rows):
            mapping[self._make_patient_id(idx)] = idx
        return mapping

    def _make_patient_id(self, idx: int) -> str:
        h = hashlib.sha1(f"SHEIP-{idx}".encode()).hexdigest()[:9].upper()
        return f"EG-{h[:3]}{h[3:6]}{h[6:9]}"

    def _row_for_patient(self, patient_id: str) -> Optional[pd.Series]:
        self.ensure_ready()
        assert self.df_clean is not None
        if patient_id in self.patient_id_map:
            return self.df_clean.iloc[self.patient_id_map[patient_id]]
        # Allow direct index-based patient ids for testing.
        try:
            if str(patient_id).startswith("ROW-"):
                idx = int(str(patient_id).split("-", 1)[1])
                if 0 <= idx < len(self.df_clean):
                    return self.df_clean.iloc[idx]
        except Exception:
            pass
        # Stable hash fallback maps unknown ID to a real row without fabricating row data.
        if len(self.df_clean) > 0:
            idx = int(hashlib.sha1(patient_id.encode()).hexdigest(), 16) % min(1000, len(self.df_clean))
            return self.df_clean.iloc[idx]
        return None

    def _patient_from_row(self, national_id: str, row: pd.Series) -> Dict[str, Any]:
        return {
            "id": national_id,
            "nationalId": national_id,
            "name": f"Dataset Patient {national_id[-4:]}",
            "ageGroup": str(row.get("Age Group", "Unknown")),
            "gender": str(row.get("Gender", "Unknown")),
            "bloodType": "Not available in source dataset",
            "allergies": "Not available in source dataset",
            "chronicDiseases": str(row.get("CCSR Diagnosis Description", row.get("APR DRG Description", "Unknown"))),
            "medications": "Not available in source dataset",
            "previousVisits": [
                {
                    "facility": str(row.get("Facility Name", "Unknown")),
                    "county": str(row.get("Hospital County", "Unknown")),
                    "admissionType": str(row.get("Type of Admission", "Unknown")),
                    "disposition": str(row.get("Patient Disposition", "Unknown")),
                    "lengthOfStay": float(row.get("Length of Stay", 0)),
                    "charges": float(row.get("Total Charges", 0)),
                    "costs": float(row.get("Total Costs", 0)),
                }
            ],
            "reports": [
                str(row.get("APR DRG Description", "No report description available")),
                str(row.get("APR MDC Description", "No MDC description available")),
            ],
            "riskFlags": [
                str(row.get("APR Severity of Illness Description", "Unknown severity")),
                str(row.get("APR Risk of Mortality", "Unknown mortality risk")),
            ],
            "lastDiagnosis": str(row.get("CCSR Diagnosis Description", row.get("APR DRG Description", "Unknown"))),
            "dataSource": "real hospital_small.csv.csv row mapped to a stable study ID; source has no PHI/national ID",
        }

    def _slug(self, s: str) -> str:
        return "".join(ch.lower() if ch.isalnum() else "-" for ch in s).strip("-")[:80]


@lru_cache(maxsize=1)
def get_engine() -> RealHospitalEngine:
    engine = RealHospitalEngine()
    engine.ensure_ready()
    return engine
