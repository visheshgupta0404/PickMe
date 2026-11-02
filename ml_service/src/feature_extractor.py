import re
import numpy as np

# Curated evasion & hedge lexicons for interrogation deduction
HEDGE_WORDS = {
    "maybe", "perhaps", "honestly", "believe", "think", "guess", "suppose",
    "cannot", "can't", "forget", "forgot", "wasn't", "weren't", "definitely",
    "swear", "trust", "why", "who", "someone", "nobody", "anybody", "possible",
    "unlikely", "alibi", "supposedly", "technically", "essentially", "literally"
}

DEFENSIVE_PATTERNS = [
    r"\bwhy (?:are you|would you) ask(?:ing)? me\b",
    r"\bi (?:was|have been) nowhere near\b",
    r"\bcheck the (?:logs|cameras|records)\b",
    r"\bthat's (?:ridiculous|impossible|absurd)\b",
    r"\bi swear (?:to god|it wasn't me)\b",
    r"\bnot pointing fingers\b",
    r"\bsomeone else\b",
    r"\bi don't recall\b",
    r"\bi have nothing to hide\b"
]

FEATURE_NAMES = [
    "wpm_anomaly",
    "evasiveness_index",
    "defensive_pattern_count",
    "syntactic_complexity",
    "punctuation_anomaly",
    "lexical_richness",
    "response_length_norm",
    "all_caps_ratio"
]

def extract_features(text: str, response_time_sec: float = 2.0, is_bot: bool = False) -> dict:
    """
    Extracts numerical NLP and behavioral feature vector from statement text and timing.
    Returns dictionary of named features and ready-to-predict numpy vector.
    """
    clean_text = text.strip() if text else ""
    words = re.findall(r'\b[a-zA-Z0-9_\'-]+\b', clean_text.lower())
    word_count = len(words)
    char_count = len(clean_text)

    # 1. Typing speed / WPM Anomaly (Human average: 40-70 WPM; Bot or copy-paste: >120 WPM)
    safe_time = max(0.4, float(response_time_sec))
    wpm = (word_count / (safe_time / 60.0)) if word_count > 0 else 0
    # WPM Anomaly: penalized if unnaturally rapid (>110 WPM) or robotic
    wpm_anomaly = 1.0 if wpm > 130 else (wpm / 130.0)

    # 2. Evasiveness Index (Density of hedge & deflection words)
    if word_count > 0:
        hedge_hits = sum(1 for w in words if w in HEDGE_WORDS)
        evasiveness_index = min(1.0, (hedge_hits / word_count) * 2.5)
    else:
        evasiveness_index = 0.5

    # 3. Defensive Pattern Count
    defensive_count = 0
    for pattern in DEFENSIVE_PATTERNS:
        if re.search(pattern, clean_text, re.IGNORECASE):
            defensive_count += 1
    defensive_norm = min(1.0, defensive_count / 2.0)

    # 4. Syntactic Complexity (Average word length + complex word density)
    if word_count > 0:
        avg_word_len = sum(len(w) for w in words) / word_count
        complex_words = sum(1 for w in words if len(w) >= 7)
        syntactic_complexity = min(1.0, (avg_word_len / 7.0) * 0.5 + (complex_words / word_count) * 0.5)
    else:
        syntactic_complexity = 0.0

    # 5. Punctuation anomaly. A normal question mark or exclamation mark is
    # ordinary chat, not evidence. Only repeated punctuation is a weak signal.
    ellipsis_count = len(re.findall(r'\.{2,}', clean_text))
    exclamation_count = len(re.findall(r'!{2,}', clean_text))
    question_count = len(re.findall(r'\?{2,}', clean_text))
    punctuation_anomaly = min(1.0, (ellipsis_count * 0.35 + exclamation_count * 0.25 + question_count * 0.15))

    # 6. Lexical Richness (Type-Token Ratio: unique words / total words)
    if word_count > 0:
        unique_words = len(set(words))
        lexical_richness = unique_words / word_count
    else:
        lexical_richness = 0.0

    # 7. Response Length Normalization (Normalized against 15 words)
    response_length_norm = min(1.0, word_count / 18.0)

    # 8. All-Caps / Case Anomaly Ratio
    if char_count > 0:
        caps_count = sum(1 for c in clean_text if c.isupper())
        all_caps_ratio = min(1.0, caps_count / max(1, char_count))
    else:
        all_caps_ratio = 0.0

    feature_dict = {
        "wpm_anomaly": float(round(wpm_anomaly, 4)),
        "evasiveness_index": float(round(evasiveness_index, 4)),
        "defensive_pattern_count": float(round(defensive_norm, 4)),
        "syntactic_complexity": float(round(syntactic_complexity, 4)),
        "punctuation_anomaly": float(round(punctuation_anomaly, 4)),
        "lexical_richness": float(round(lexical_richness, 4)),
        "response_length_norm": float(round(response_length_norm, 4)),
        "all_caps_ratio": float(round(all_caps_ratio, 4)),
        "raw_wpm": float(round(wpm, 1)),
        "word_count": word_count
    }

    feature_vector = np.array([
        feature_dict["wpm_anomaly"],
        feature_dict["evasiveness_index"],
        feature_dict["defensive_pattern_count"],
        feature_dict["syntactic_complexity"],
        feature_dict["punctuation_anomaly"],
        feature_dict["lexical_richness"],
        feature_dict["response_length_norm"],
        feature_dict["all_caps_ratio"]
    ], dtype=np.float32)

    return feature_dict, feature_vector
