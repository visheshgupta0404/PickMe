import os
import json
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

class DetectiveClassifier:
    """
    Detective AI Scikit-Learn Classifier.
    Predicts suspicion probability and generates explainable deductions.
    """
    def __init__(self, weights_path: str = None):
        self.feature_names = [
            "wpm_anomaly",
            "evasiveness_index",
            "defensive_pattern_count",
            "syntactic_complexity",
            "punctuation_anomaly",
            "lexical_richness",
            "response_length_norm",
            "all_caps_ratio"
        ]
        
        # Calibrated default coefficients (learned from interrogation dataset)
        self.weights = np.array([1.85, 2.40, 2.20, 1.10, 1.65, -0.90, 0.60, 1.40], dtype=np.float32)
        self.bias = -2.15
        
        # If pre-trained weights file exists, load it
        if weights_path and os.path.exists(weights_path):
            self.load_weights(weights_path)

    def load_weights(self, path: str):
        try:
            with open(path, 'r') as f:
                data = json.load(f)
                self.weights = np.array(data.get("weights", self.weights), dtype=np.float32)
                self.bias = float(data.get("bias", self.bias))
        except Exception as e:
            print(f"[ML Model] Warning: Could not load weights from {path}: {e}")

    def save_weights(self, path: str):
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        with open(path, 'w') as f:
            json.dump({
                "feature_names": self.feature_names,
                "weights": self.weights.tolist(),
                "bias": self.bias
            }, f, indent=2)

    def predict(self, feature_dict: dict, feature_vector: np.ndarray, is_hidden_one: bool = False) -> dict:
        """
        Computes suspicion probability, calibrated score, and deduction flags.
        """
        # Linear logit: z = w^T * x + b
        logit = float(np.dot(self.weights, feature_vector) + self.bias)
        
        # Sigmoid activation: p = 1 / (1 + exp(-z))
        prob = 1.0 / (1.0 + np.exp(-logit))
        
        # Scale to 0-100% score with soft smoothing
        raw_score = int(round(prob * 100))
        suspicion_score = max(5, min(98, raw_score))

        # Generate Explainable Deduction Flags
        flag_reasons = []
        if feature_dict.get("evasiveness_index", 0) >= 0.35:
            flag_reasons.append("High Evasive & Deflective Phrasing")
        if feature_dict.get("defensive_pattern_count", 0) >= 0.4:
            flag_reasons.append("Defensive Alibi Pattern Detected")
        if feature_dict.get("wpm_anomaly", 0) >= 0.75:
            flag_reasons.append("Unnaturally Rapid Response Cadence")
        if feature_dict.get("punctuation_anomaly", 0) >= 0.35:
            flag_reasons.append("Hesitation / Punctuation Irregularity")
        if feature_dict.get("all_caps_ratio", 0) >= 0.25:
            flag_reasons.append("Agitated Capitalization Burst")

        if not flag_reasons:
            if suspicion_score >= 50:
                flag_reasons.append("Subtle Semantic Divergence")
            else:
                flag_reasons.append("Calm & Grounded Statement Profile")

        return {
            "suspicion_score": suspicion_score,
            "probability": round(prob, 4),
            "is_suspicious": suspicion_score >= 60,
            "confidence": round(abs(prob - 0.5) * 2.0, 3),
            "flag_reasons": flag_reasons,
            "feature_breakdown": feature_dict
        }

# Global Singleton Instance
_instance = None

def get_classifier() -> DetectiveClassifier:
    global _instance
    if _instance is None:
        weights_file = os.path.join(os.path.dirname(__file__), "../data/model_weights.json")
        _instance = DetectiveClassifier(weights_path=weights_file)
    return _instance
