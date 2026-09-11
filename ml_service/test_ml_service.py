import os
import sys

# Ensure ml_service directory is in python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from src.feature_extractor import extract_features
from src.model import DetectiveClassifier

def run_tests():
    print("=== Testing Detective ML Model ===")
    
    weights_file = os.path.join(os.path.dirname(__file__), "data/model_weights.json")
    classifier = DetectiveClassifier(weights_path=weights_file)
    
    # 1. Test Grounded Innocent Statement
    innocent_text = "I was stationed in the Archives reviewing inventory logs between 8 and 10 PM."
    f_dict_1, f_vec_1 = extract_features(innocent_text, response_time_sec=2.8, is_bot=False)
    res_1 = classifier.predict(f_dict_1, f_vec_1)
    
    print(f"\n[Test 1] Innocent Statement:")
    print(f"   Text: \"{innocent_text}\"")
    print(f"   Suspicion Score: {res_1['suspicion_score']}% (Prob: {res_1['probability']})")
    print(f"   Is Suspicious:   {res_1['is_suspicious']}")
    print(f"   Deduction Flags: {res_1['flag_reasons']}")
    assert res_1['suspicion_score'] < 45, f"Expected low suspicion for innocent, got {res_1['suspicion_score']}"
    print("   -> PASS")
    
    # 2. Test Highly Evasive Infiltrator Statement
    infiltrator_text = "Why are you asking me?! Someone else definitely accessed the corridor override, check them..."
    f_dict_2, f_vec_2 = extract_features(infiltrator_text, response_time_sec=0.8, is_bot=True)
    res_2 = classifier.predict(f_dict_2, f_vec_2)
    
    print(f"\n[Test 2] Infiltrator Statement:")
    print(f"   Text: \"{infiltrator_text}\"")
    print(f"   Suspicion Score: {res_2['suspicion_score']}% (Prob: {res_2['probability']})")
    print(f"   Is Suspicious:   {res_2['is_suspicious']}")
    print(f"   Deduction Flags: {res_2['flag_reasons']}")
    assert res_2['suspicion_score'] >= 65, f"Expected high suspicion for infiltrator, got {res_2['suspicion_score']}"
    print("   -> PASS")

    print("\nAll Detective ML assertions passed successfully!")

if __name__ == "__main__":
    run_tests()
