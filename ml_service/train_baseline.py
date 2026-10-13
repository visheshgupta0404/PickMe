import os
import sys
import json
import numpy as np

# Ensure ml_service directory is in python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from sklearn.metrics import confusion_matrix, brier_score_loss
from sklearn.model_selection import train_test_split
from src.feature_extractor import extract_features, FEATURE_NAMES

# Curated Interrogation Labeled Training Dataset
INNOCENT_STATEMENTS = [
    ("I was stationed in the Archives reviewing inventory logs between 8 and 10 PM.", 2.8),
    ("My workstation was active on Sub-Level 2 throughout the entire scheduled shift.", 2.5),
    ("I logged into Terminal 4B at exactly 21:15 to complete routine batch diagnostics.", 3.0),
    ("You can verify my badge entry at the south security checkpoint at 20:45.", 2.4),
    ("I was cross-referencing ledger entries in the library with Agent Sterling.", 3.2),
    ("The surveillance system will show me in the cafeteria until the power alarm sounded.", 2.9),
    ("I remained at my post in Comms processing distress pings until the lockdown began.", 2.7),
    ("My badge history confirms I was on Floor 4 during the alleged window of infiltration.", 2.6),
    ("I was running baseline network calibrations on server rack 12.", 2.4),
    ("I can provide the timestamped debug report from my console session.", 2.8),
    ("I was assisting the duty officer with the biometric reboot sequence.", 3.1),
    ("All my network traffic from tonight is indexed under my employee ID.", 2.5),
    ("I was in the briefing room waiting for the senior inquisitor to arrive.", 2.9),
    ("The security perimeter logs record my badge ping at the perimeter gate.", 2.6),
    ("I have zero clearance for Sub-Level 3 and stayed in Section A.", 2.7),
]

INFILTRATOR_STATEMENTS = [
    ("Why are you asking me? Someone else definitely accessed the corridor override, check them!", 0.9),
    ("I don't recall exactly... maybe I was near the server room, but honestly it's impossible to say.", 1.2),
    ("I swear it wasn't me! Why would you point fingers at me when nobody has proof?", 0.8),
    ("Technically I might have walked past the vault, but I literally have nothing to hide...", 1.1),
    ("CHECK THE LOGS!! Someone obviously spoofed my badge credentials to frame me!", 0.7),
    ("Perhaps the alarm was triggered accidentally? I believe someone else was in Section 3...", 1.3),
    ("Honestly, why would I even be interested in the classified encryption keys? Absurd!", 0.9),
    ("I was somewhere around the building... probably grabbing coffee or something, not sure.", 1.0),
    ("You cannot accuse me without solid physical evidence! This whole inquiry is a joke.", 0.8),
    ("Maybe someone else stole my keycard while I was away from my desk...", 1.1),
    ("I don't think I should have to justify every single minute of my whereabouts tonight!", 0.9),
    ("Whoever did this knew the blind spots... and honestly, it definitely wasn't me.", 1.2),
    ("Why are we wasting time interrogating me when the real intruder is escaping?!", 0.7),
    ("I was nowhere near that terminal! Someone is clearly manipulating the surveillance feed!", 0.8),
    ("I guess I might have been on that floor, but I genuinely don't remember the exact time...", 1.3),
]

def train_and_save():
    print("[Detective ML] Generating feature dataset & training classifier...")

    X = []
    y = []

    # Process Innocent Samples (Label = 0)
    for stmt, delay in INNOCENT_STATEMENTS:
        _, vec = extract_features(stmt, delay, is_bot=False)
        X.append(vec)
        y.append(0)

    # Process Infiltrator Samples (Label = 1)
    for stmt, delay in INFILTRATOR_STATEMENTS:
        _, vec = extract_features(stmt, delay, is_bot=True)
        X.append(vec)
        y.append(1)

    X = np.array(X, dtype=np.float32)
    y = np.array(y, dtype=np.int32)

    # Train Logistic Regression Model
    model = LogisticRegression(C=1.5, solver='lbfgs', max_iter=200, random_state=42)
    indices = np.arange(len(y))
    train_indices, test_indices = train_test_split(indices, test_size=0.3, stratify=y, random_state=42)
    model.fit(X[train_indices], y[train_indices])

    y_test = y[test_indices]
    y_pred = model.predict(X[test_indices])
    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred, zero_division=0)
    rec = recall_score(y_test, y_pred, zero_division=0)
    f1 = f1_score(y_test, y_pred, zero_division=0)

    print(f"[Detective ML] Held-out curated statement evaluation ({len(test_indices)} rows; not real-player validation)")
    print(f"   Accuracy:  {acc * 100:.1f}%")
    print(f"   Precision: {prec * 100:.1f}%")
    print(f"   Recall:    {rec * 100:.1f}%")
    print(f"   F1-Score:  {f1:.3f}")

    weights = model.coef_[0].tolist()
    bias = float(model.intercept_[0])

    print("\nFeature Weights:")
    for name, w in zip(FEATURE_NAMES, weights):
        print(f"   {name:25s}: {w:+.4f}")
    print(f"   {'[BIAS / INTERCEPT]':25s}: {bias:+.4f}")

    # Export weights
    output_dir = os.path.join(os.path.dirname(__file__), "data")
    os.makedirs(output_dir, exist_ok=True)
    weights_path = os.path.join(output_dir, "model_weights.json")

    with open(weights_path, 'w', encoding='utf-8') as f:
        json.dump({
            "model_type": "LogisticRegression",
            "feature_names": FEATURE_NAMES,
            "weights": weights,
            "bias": bias,
            "metrics": {
                "evaluation": "held_out_curated_statements",
                "train_count": len(train_indices),
                "test_count": len(test_indices),
                "train_indices": train_indices.tolist(),
                "test_indices": test_indices.tolist(),
                "random_seed": 42,
                "limitation": "30 hand-authored statements; related styles and synthetic timings. No participant-group or external-provider generalization established.",
                "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
                "brier_score": brier_score_loss(y_test, model.predict_proba(X[test_indices])[:, 1]),
                "accuracy": acc,
                "precision": prec,
                "recall": rec,
                "f1": f1
            }
        }, f, indent=2)

    print(f"\nSaved model weights to: {weights_path}")

if __name__ == "__main__":
    train_and_save()
