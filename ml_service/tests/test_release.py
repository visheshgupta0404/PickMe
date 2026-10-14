import unittest
import asyncio
from unittest.mock import patch
from starlette.requests import Request
import json
import os
import tempfile
import numpy as np
from pydantic import ValidationError
from ml_service.src.feature_extractor import extract_features, FEATURE_NAMES
from ml_service.src.model import DetectiveClassifier
from ml_service.src.server import EvaluationRequest, evaluate_statement, health_check, protect_inference, load_service_token_file


class ReleaseTests(unittest.TestCase):
    def test_secret_file_service_token_requires_a_strong_nonempty_value(self):
        with tempfile.TemporaryDirectory() as directory:
            path = os.path.join(directory, "service-token")
            with open(path, "w", encoding="utf-8") as output:
                output.write("a" * 64 + "\n")
            self.assertEqual(load_service_token_file(path), "a" * 64)
            with open(path, "w", encoding="utf-8") as output:
                output.write(" ")
            with self.assertRaises(RuntimeError):
                load_service_token_file(path)

    def test_public_ml_authentication(self):
        async def accepted(request):
            return "allowed"
        def request(path, value=""):
            return Request({"type": "http", "method": "GET", "path": path, "headers": [(b"authorization", value.encode("utf-8"))]})
        with patch.dict(os.environ, {"ML_API_TOKEN": "service-secret"}):
            self.assertEqual(asyncio.run(protect_inference(request("/evaluate"), accepted)).status_code, 403)
            self.assertEqual(asyncio.run(protect_inference(request("/evaluate", "Bearer wrong"), accepted)).status_code, 403)
            self.assertEqual(asyncio.run(protect_inference(request("/evaluate", "Bearer service-secret"), accepted)), "allowed")
            self.assertEqual(asyncio.run(protect_inference(request("/health"), accepted)), "allowed")

    def test_role_and_bot_metadata_do_not_change_features(self):
        text = 'Maybe I was in the canteen at nine, ask the others.'
        features1, vector1 = extract_features(text, 3, False)
        features2, vector2 = extract_features(text, 3, True)
        self.assertEqual(features1, features2)
        np.testing.assert_array_equal(vector1, vector2)

    def test_empty_unicode_and_extreme_text_are_finite(self):
        for text in ['', 'मैं कैंटीन में था', '🕵️ chai peelo bhai!', 'HELLO!!', 'a' * 2000]:
            features, vector = extract_features(text, .4)
            self.assertEqual(vector.shape, (8,))
            self.assertTrue(np.isfinite(vector).all())

    def test_request_validation(self):
        for data in [{'message': ''}, {'message': 'x' * 2001}, {'message': 'hello', 'response_time_sec': -1}, {'message': 'hello', 'response_time_sec': float('nan')}]:
            with self.assertRaises(ValidationError):
                EvaluationRequest(**data)

    def test_live_evaluation_has_bounded_score_and_explanations(self):
        result = evaluate_statement(EvaluationRequest(message='I was reviewing records in the library.', response_time_sec=3))
        self.assertGreaterEqual(result.suspicion_score, 0)
        self.assertLessEqual(result.suspicion_score, 100)
        self.assertTrue(result.flag_reasons)
        self.assertEqual(len([key for key in result.features if key in FEATURE_NAMES]), 8)

    def test_saved_evaluation_split_is_disjoint(self):
        model_path = os.path.join(os.path.dirname(__file__), '../data/model_weights.json')
        with open(model_path, encoding='utf-8') as source:
            data = json.load(source)
        metrics = data['metrics']
        self.assertFalse(set(metrics['train_indices']) & set(metrics['test_indices']))
        self.assertEqual(metrics['train_count'] + metrics['test_count'], 30)
        self.assertEqual(metrics['evaluation'], 'held_out_curated_statements')
        self.assertIn('No participant-group', metrics['limitation'])

    def test_invalid_artifact_and_vector_are_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            artifact = os.path.join(directory, 'invalid.json')
            with open(artifact, 'w') as target:
                json.dump({'weights': [1], 'bias': 0, 'feature_names': []}, target)
            with self.assertRaises(ValueError):
                DetectiveClassifier(artifact)
        with self.assertRaises(ValueError):
            DetectiveClassifier().predict({}, np.array([1]))

    def test_health_discloses_model_status(self):
        result = health_check()
        self.assertEqual(result['model_mode'], 'TRAINED_CURATED_BASELINE')
        self.assertEqual(result['evaluation'], 'held_out_curated_statements')


if __name__ == '__main__':
    unittest.main()
