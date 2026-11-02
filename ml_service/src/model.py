import os
import json
import numpy as np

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
        
        # Hand-authored fallback coefficients; never advertise them as trained.
        self.trained = False
        self.metrics = None
        self.weights = np.array([1.85, 2.40, 2.20, 1.10, 1.65, -0.90, 0.60, 1.40], dtype=np.float32)
        self.bias = -2.15
        
        # If pre-trained weights file exists, load it
        if weights_path and os.path.exists(weights_path):
            self.load_weights(weights_path)

    def load_weights(self, path: str):
        with open(path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        weights = np.array(data['weights'], dtype=np.float32)
        bias = float(data['bias'])
        if data.get('feature_names') != self.feature_names or weights.shape != (8,) or not np.all(np.isfinite(weights)) or not np.isfinite(bias):
            raise ValueError('Invalid or incompatible classifier artifact')
        self.weights, self.bias = weights, bias
        self.metrics = data.get('metrics')
        self.trained = data.get('model_type') == 'LogisticRegression'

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
        if np.asarray(feature_vector).shape != (8,) or not np.all(np.isfinite(feature_vector)):
            raise ValueError('Invalid feature vector')
        logit = float(np.dot(self.weights, feature_vector) + self.bias)
        
        logit = np.clip(logit, -50, 50)
        # Sigmoid output is not externally calibrated confidence or proof of guilt.
        prob = 1.0 / (1.0 + np.exp(-logit))
        
        # Scale to 0-100% score with soft smoothing
        raw_score = int(round(prob * 100))
        suspicion_score = max(5, min(98, raw_score))

        # Generate Explainable Deduction Flags
        flag_reasons = []
        if feature_dict.get("evasiveness_index", 0) >= 0.35:
            flag_reasons.append("Possible evasion pattern — check the surrounding context")
        if feature_dict.get("defensive_pattern_count", 0) >= 0.4:
            flag_reasons.append("Defensive wording pattern — not proof of a role")
        if feature_dict.get("wpm_anomaly", 0) >= 0.75:
            flag_reasons.append("Fast message delivery — timing is only a weak clue")
        if feature_dict.get("punctuation_anomaly", 0) >= 0.35:
            flag_reasons.append("Repeated punctuation pattern — check the actual message")
        if feature_dict.get("all_caps_ratio", 0) >= 0.25:
            flag_reasons.append("Capitalization pattern — could be normal emphasis")

        if not flag_reasons:
            if suspicion_score >= 50:
                flag_reasons.append("Weak language pattern only — compare statements before picking")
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
