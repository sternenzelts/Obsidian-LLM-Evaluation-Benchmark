import math
import re
from collections import Counter
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer, util

_st_model = None  # lazy load

def get_st_model():
    global _st_model
    if _st_model is None:
        _st_model = SentenceTransformer("all-MiniLM-L6-v2")
    return _st_model


# ── BLEU ──────────────────────────────────────────────────────────────────────

def tokenize(text: str) -> list[str]:
    return re.findall(r"\b\w+\b", text.lower())

def ngrams(tokens: list, n: int) -> Counter:
    return Counter(tuple(tokens[i:i+n]) for i in range(len(tokens) - n + 1))

def bleu_score(hypothesis: str, reference: str, max_n: int = 4) -> float:
    hyp_tokens = tokenize(hypothesis)
    ref_tokens = tokenize(reference)
    if not hyp_tokens:
        return 0.0

    # brevity penalty
    bp = 1.0 if len(hyp_tokens) >= len(ref_tokens) else math.exp(1 - len(ref_tokens) / len(hyp_tokens))

    precisions = []
    for n in range(1, max_n + 1):
        hyp_ng = ngrams(hyp_tokens, n)
        ref_ng = ngrams(ref_tokens, n)
        clipped = sum(min(count, ref_ng[gram]) for gram, count in hyp_ng.items())
        total = max(len(hyp_tokens) - n + 1, 0)
        precisions.append(clipped / total if total > 0 else 0.0)

    if any(p == 0 for p in precisions):
        # Smoothing or just return 0.0 as per original guide
        return 0.0

    log_avg = sum(math.log(p) for p in precisions) / max_n
    return round(bp * math.exp(log_avg), 4)


# ── SEMANTIC SIMILARITY ───────────────────────────────────────────────────────

def tfidf_similarity(hypothesis: str, reference: str) -> float:
    try:
        vec = TfidfVectorizer()
        matrix = vec.fit_transform([hypothesis, reference])
        score = cosine_similarity(matrix[0], matrix[1])[0][0]
        return round(float(score), 4)
    except Exception:
        return 0.0

def sbert_similarity(hypothesis: str, reference: str) -> float:
    try:
        model = get_st_model()
        emb_hyp = model.encode(hypothesis, convert_to_tensor=True)
        emb_ref = model.encode(reference, convert_to_tensor=True)
        score = util.cos_sim(emb_hyp, emb_ref).item()
        return round(score, 4)
    except Exception:
        return 0.0


# ── RUBRIC SCORING ────────────────────────────────────────────────────────────

def rubric_score(hypothesis: str, reference: str, task_description: str) -> dict:
    """
    Scores 1–5 on four dimensions.
    These are heuristic proxies — replace with LLM-as-judge in Phase 2 if desired.
    """
    hyp_tokens = tokenize(hypothesis)
    ref_tokens = tokenize(reference)

    if not hyp_tokens:
        return {
            "coherence": 1.0,
            "relevance": 1.0,
            "length": 1.0,
            "accuracy": 1.0,
            "composite": 1.0,
        }

    # Coherence: penalise very short or repetitive outputs
    unique_ratio = len(set(hyp_tokens)) / max(len(hyp_tokens), 1)
    coherence = round(1 + 4 * min(unique_ratio * 1.5, 1.0), 2)

    # Relevance: token overlap with reference
    overlap = len(set(hyp_tokens) & set(ref_tokens)) / max(len(set(ref_tokens)), 1)
    relevance = round(1 + 4 * min(overlap * 2, 1.0), 2)

    # Length appropriateness: penalise if wildly off from reference length
    len_ratio = len(hyp_tokens) / max(len(ref_tokens), 1)
    length_score = round(5 - 4 * abs(1 - min(len_ratio, 2)), 2)
    length_score = max(1.0, length_score)

    # Accuracy proxy: sbert similarity band → 1-5
    sem = sbert_similarity(hypothesis, reference)
    accuracy = round(1 + 4 * sem, 2)

    return {
        "coherence": coherence,
        "relevance": relevance,
        "length": length_score,
        "accuracy": accuracy,
        "composite": round((coherence + relevance + length_score + accuracy) / 4, 2),
    }


# ── MASTER FUNCTION ───────────────────────────────────────────────────────────

def compute_all_metrics(hypothesis: str, reference: str, task_description: str) -> dict:
    return {
        "bleu": bleu_score(hypothesis, reference),
        "tfidf_similarity": tfidf_similarity(hypothesis, reference),
        "sbert_similarity": sbert_similarity(hypothesis, reference),
        "rubric": rubric_score(hypothesis, reference, task_description),
    }
