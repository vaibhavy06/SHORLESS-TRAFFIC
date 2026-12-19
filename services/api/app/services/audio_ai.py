import importlib.util
import sys
from pathlib import Path

from app.core.config import settings

# Dynamically load services/ai-engine/classifier.py so both services stay decoupled
_CLASSIFIER_PATH = Path(__file__).resolve().parents[3] / "ai-engine" / "classifier.py"
_spec = importlib.util.spec_from_file_location("shorless_ai_classifier", _CLASSIFIER_PATH)
if _spec is None or _spec.loader is None:
    raise RuntimeError(f"Could not locate AI engine module at {_CLASSIFIER_PATH}")
_mod = importlib.util.module_from_spec(_spec)
sys.modules["shorless_ai_classifier"] = _mod
_spec.loader.exec_module(_mod)

AudioValidationError = _mod.AudioValidationError


def run_audio_classification(raw_bytes: bytes, consent_granted: bool, filename: str | None = None):
    return _mod.classify_audio_bytes(
        raw_bytes=raw_bytes,
        consent_granted=consent_granted,
        confidence_threshold=settings.AI_CONFIDENCE_THRESHOLD,
        filename=filename,
    )
