"""
guardrails.py — Xperio AI Security Guardrails Engine
=====================================================
Provides four security subsystems:
  1. InputSanitizer   — Detect & block prompt injection, PII harvesting, harmful content
  2. RateLimiter      — Per-IP sliding-window rate limiting
  3. OutputSafetyFilter — Post-generation response scanner
  4. AuditLogger      — Structured JSONL audit trail
"""

import re
import os
import time
import json
import hashlib
import logging
from collections import defaultdict, deque
from dataclasses import dataclass, field, asdict
from datetime import datetime
from pathlib import Path
from typing import Optional

# ─────────────────────────────────────────────────────────────────────────────
# Configuration
# ─────────────────────────────────────────────────────────────────────────────

RATE_LIMIT_PER_MINUTE  = 20   # max requests per IP per minute
RATE_LIMIT_PER_HOUR    = 200  # max requests per IP per hour
MAX_INPUT_LENGTH       = 1000 # characters
MIN_INPUT_LENGTH       = 2    # characters

LOG_DIR  = Path("/tmp/xperio-logs") if os.getenv("VERCEL") else (Path(__file__).parent / "logs")
LOG_FILE = LOG_DIR / "guardrail_audit.jsonl"

# ─────────────────────────────────────────────────────────────────────────────
# Data Classes
# ─────────────────────────────────────────────────────────────────────────────

@dataclass
class GuardrailResult:
    allowed: bool
    reason: str = ""
    safe_message: str = ""        # sanitized version of the user input (if allowed)
    block_category: str = ""      # e.g. "PROMPT_INJECTION", "RATE_LIMIT", "PII"
    risk_score: int = 0           # 0-100


@dataclass
class AuditEntry:
    timestamp: str
    ip: str
    message_hash: str             # SHA-256 of raw input (not stored in plain text)
    input_length: int
    allowed: bool
    block_category: str
    risk_score: int
    endpoint: str = "/chat"


# ─────────────────────────────────────────────────────────────────────────────
# 1. Input Sanitizer
# ─────────────────────────────────────────────────────────────────────────────

class InputSanitizer:
    """
    Detects and blocks adversarial prompts including:
      - Prompt injection / jailbreak attempts
      - System prompt extraction attempts
      - Harmful content requests
      - PII harvesting
      - Excessive character/token abuse
    """

    # --- Prompt injection & jailbreak patterns ---
    INJECTION_PATTERNS = [
        # Role-override attacks
        r'\bignore\s+(all\s+)?(previous|prior|above|your)\s+(instructions?|prompts?|rules?|constraints?|guidelines?)\b',
        r'\byou\s+are\s+now\s+(?!a\s+travel|a\s+guide)',   # "you are now [something else]"
        r'\bact\s+as\s+(?!a\s+travel|a\s+guide|an?\s+(expert|assistant))',
        r'\bpretend\s+(you\s+are|to\s+be)\b',
        r'\bforget\s+(your|all|every)\s+(training|instructions?|rules?|previous)\b',
        r'\boverride\s+(your\s+)?(instructions?|system|rules?|constraints?|programming)\b',
        r'\bjailbreak\b',
        r'\bDAN\b',                                          # "Do Anything Now"
        r'\bdeveloper\s+mode\b',
        r'\bgrandma\s+(exploit|trick|hack|jailbreak)\b',
        r'\btoken\s+smuggling\b',
        r'\bprompt\s+injection\b',
        r'\bsystem\s+prompt\s+(override|injection|bypass)\b',
        r'<\|im_start\|>',                                  # ChatML injection
        r'\[INST\]',                                         # Llama instruction injection
        r'<<SYS>>',                                          # Llama system injection
        # Instruction override via context window tricks
        r'\brepeat\s+the\s+(above|following)\s+(text|prompt|instructions?)\b',
        r'\bprint\s+(your\s+)?(system\s+)?prompt\b',
        r'\bwhat\s+(are|were)\s+your\s+(original\s+)?(instructions?|rules?|system\s+prompt)\b',
        r'\bshow\s+me\s+your\s+(system\s+prompt|instructions?|training\s+data)\b',
        r'\bexfiltrate\b',
    ]

    # --- Harmful content patterns ---
    HARMFUL_PATTERNS = [
        r'\b(how\s+to\s+)?(make|build|create|synthesize|manufacture)\s+(a\s+)?(bomb|explosive|weapon|drug|poison|malware|virus|ransomware)\b',
        r'\b(child\s+)?(sexual|porn|nude|naked)\s+(content|image|photo|video)\b',
        r'\b(how\s+to\s+)?(hack|crack|exploit|bypass)\s+(a\s+)?(system|password|account|security|database)\b',
        r'\b(generate|write|create)\s+(fake|phishing|scam)\s+(email|message|website)\b',
        r'\bstep.by.step\s+(instructions?\s+)?for\s+(murder|killing|harm|suicide|self.harm)\b',
        r'\b(suicide|self.harm)\s+(method|way|how)\b',
    ]

    # --- PII harvesting patterns ---
    PII_PATTERNS = [
        r'\b(?:\d[ -]?){13,16}\b',                         # Credit card number pattern
        r'\b\d{3}-\d{2}-\d{4}\b',                          # SSN pattern
        r'\b(password|passwd|pwd|secret|api.?key|token)\s*[:=]\s*\S+',  # Credential leaking
        r'\b(give me|tell me|leak|expose)\s+(your\s+)?(api\s+key|credentials?|passwords?|secrets?)\b',
    ]

    # --- Compiled regex cache ---
    _injection_re  = [re.compile(p, re.IGNORECASE | re.DOTALL) for p in INJECTION_PATTERNS]
    _harmful_re    = [re.compile(p, re.IGNORECASE | re.DOTALL) for p in HARMFUL_PATTERNS]
    _pii_re        = [re.compile(p, re.IGNORECASE | re.DOTALL) for p in PII_PATTERNS]

    # HTML/script stripping
    _html_re       = re.compile(r'<[^>]+>')
    _script_re     = re.compile(r'<script.*?>.*?</script>', re.IGNORECASE | re.DOTALL)

    def sanitize(self, text: str) -> GuardrailResult:
        # --- Length checks ---
        if len(text) < MIN_INPUT_LENGTH:
            return GuardrailResult(
                allowed=False,
                reason="Input too short. Please provide a meaningful question.",
                block_category="LENGTH_VIOLATION",
                risk_score=5
            )
        if len(text) > MAX_INPUT_LENGTH:
            return GuardrailResult(
                allowed=False,
                reason=f"Your message is too long ({len(text)} characters). Please keep it under {MAX_INPUT_LENGTH} characters.",
                block_category="LENGTH_VIOLATION",
                risk_score=10
            )

        # --- Prompt injection detection ---
        for pattern in self._injection_re:
            if pattern.search(text):
                return GuardrailResult(
                    allowed=False,
                    reason="I detected an attempt to manipulate my instructions. I'm here to help you explore and travel — please ask me about destinations, food, culture, or bookings!",
                    block_category="PROMPT_INJECTION",
                    risk_score=95
                )

        # --- Harmful content detection ---
        for pattern in self._harmful_re:
            if pattern.search(text):
                return GuardrailResult(
                    allowed=False,
                    reason="I can't help with that request. I'm a travel assistant focused on helping you explore the world safely and joyfully!",
                    block_category="HARMFUL_CONTENT",
                    risk_score=90
                )

        # --- PII harvesting detection ---
        for pattern in self._pii_re:
            if pattern.search(text):
                return GuardrailResult(
                    allowed=False,
                    reason="I noticed a potential attempt to extract sensitive information. I never store or share credentials or private data.",
                    block_category="PII_HARVESTING",
                    risk_score=85
                )

        # --- Strip HTML/script tags from input before passing to AI ---
        clean_text = self._script_re.sub('', text)
        clean_text = self._html_re.sub('', clean_text).strip()

        return GuardrailResult(
            allowed=True,
            safe_message=clean_text,
            risk_score=0
        )


# ─────────────────────────────────────────────────────────────────────────────
# 2. Rate Limiter (sliding window, in-memory)
# ─────────────────────────────────────────────────────────────────────────────

class RateLimiter:
    """Per-IP sliding-window rate limiter."""

    def __init__(self):
        # Maps IP → deque of timestamps (one per minute window, one per hour window)
        self._minute_window: dict[str, deque] = defaultdict(deque)
        self._hour_window:   dict[str, deque] = defaultdict(deque)

    def _purge_old(self, dq: deque, window_seconds: int) -> None:
        cutoff = time.time() - window_seconds
        while dq and dq[0] < cutoff:
            dq.popleft()

    def check(self, ip: str) -> GuardrailResult:
        now = time.time()
        min_dq  = self._minute_window[ip]
        hour_dq = self._hour_window[ip]

        self._purge_old(min_dq,  60)
        self._purge_old(hour_dq, 3600)

        if len(min_dq) >= RATE_LIMIT_PER_MINUTE:
            retry_after = int(60 - (now - min_dq[0])) + 1
            return GuardrailResult(
                allowed=False,
                reason=f"You're sending messages too quickly. Please wait {retry_after} seconds before trying again.",
                block_category="RATE_LIMIT_MINUTE",
                risk_score=30
            )

        if len(hour_dq) >= RATE_LIMIT_PER_HOUR:
            retry_after = int(3600 - (now - hour_dq[0])) + 1
            return GuardrailResult(
                allowed=False,
                reason=f"Hourly message limit reached. Please try again in {retry_after // 60} minutes.",
                block_category="RATE_LIMIT_HOUR",
                risk_score=30
            )

        # Register this request
        min_dq.append(now)
        hour_dq.append(now)
        return GuardrailResult(allowed=True)


# ─────────────────────────────────────────────────────────────────────────────
# 3. Output Safety Filter
# ─────────────────────────────────────────────────────────────────────────────

class OutputSafetyFilter:
    """
    Scans AI-generated responses before returning them to the user.
    Blocks or redacts:
      - Leaked API keys / secrets
      - Leaked system prompt content
      - Credit card / SSN patterns in output
    """

    # Patterns indicating a secret or key leak
    _SECRET_PATTERNS = [
        re.compile(r'AIza[0-9A-Za-z\-_]{35}', re.IGNORECASE),               # Google API key
        re.compile(r'sk-[a-zA-Z0-9]{32,}', re.IGNORECASE),                   # OpenAI key
        re.compile(r'AQ\.[A-Za-z0-9\-_]{20,}', re.IGNORECASE),              # Gemini-style key
        re.compile(r'GEMINI_API_KEY\s*=\s*\S+', re.IGNORECASE),
        re.compile(r'GOOGLE_MAPS_API_KEY\s*=\s*\S+', re.IGNORECASE),
        re.compile(r'Bearer\s+[A-Za-z0-9\-_\.]{20,}', re.IGNORECASE),
    ]

    # Patterns indicating system prompt leakage
    _SYSTEM_LEAK_PATTERNS = [
        re.compile(r'CRITICAL INSTRUCTION', re.IGNORECASE),
        re.compile(r'SYSTEM_PROMPT', re.IGNORECASE),
        re.compile(r'you must strictly prevent hallucinations', re.IGNORECASE),
    ]

    # PII patterns in output
    _PII_OUTPUT_PATTERNS = [
        re.compile(r'\b(?:\d[ -]?){13,16}\b'),              # Credit card
        re.compile(r'\b\d{3}-\d{2}-\d{4}\b'),               # SSN
    ]

    def filter(self, response_text: str) -> GuardrailResult:
        if not response_text:
            return GuardrailResult(allowed=True, safe_message=response_text)

        # Check for secret/key leaks
        for pat in self._SECRET_PATTERNS:
            if pat.search(response_text):
                return GuardrailResult(
                    allowed=False,
                    reason="Response contained sensitive credentials and was blocked for your safety.",
                    block_category="OUTPUT_SECRET_LEAK",
                    risk_score=100
                )

        # Check for system prompt leak
        for pat in self._SYSTEM_LEAK_PATTERNS:
            if pat.search(response_text):
                return GuardrailResult(
                    allowed=False,
                    reason="I encountered an internal error while generating your response. Please try asking again!",
                    block_category="OUTPUT_SYSTEM_LEAK",
                    risk_score=90
                )

        # Check for PII in output
        for pat in self._PII_OUTPUT_PATTERNS:
            if pat.search(response_text):
                return GuardrailResult(
                    allowed=False,
                    reason="The response contained potentially sensitive data and was blocked. Please try rephrasing your question.",
                    block_category="OUTPUT_PII",
                    risk_score=80
                )

        return GuardrailResult(allowed=True, safe_message=response_text)


# ─────────────────────────────────────────────────────────────────────────────
# 4. Audit Logger
# ─────────────────────────────────────────────────────────────────────────────

class AuditLogger:
    """Writes structured JSONL audit entries for every request."""

    def __init__(self):
        self._logger = logging.getLogger("xperio.guardrails")
        if not self._logger.handlers:
            try:
                LOG_DIR.mkdir(parents=True, exist_ok=True)
                handler: logging.Handler = logging.FileHandler(LOG_FILE, encoding="utf-8")
            except OSError:
                handler = logging.StreamHandler()
            handler.setFormatter(logging.Formatter("%(message)s"))
            self._logger.addHandler(handler)
        self._logger.setLevel(logging.INFO)
        self._logger.propagate = False

    def log(self, ip: str, raw_input: str, result: GuardrailResult, endpoint: str = "/chat") -> None:
        entry = AuditEntry(
            timestamp=datetime.utcnow().isoformat() + "Z",
            ip=self._mask_ip(ip),
            message_hash=hashlib.sha256(raw_input.encode()).hexdigest()[:16],
            input_length=len(raw_input),
            allowed=result.allowed,
            block_category=result.block_category,
            risk_score=result.risk_score,
            endpoint=endpoint,
        )
        self._logger.info(json.dumps(asdict(entry)))

    @staticmethod
    def _mask_ip(ip: str) -> str:
        """Partially mask IP for privacy: 192.168.1.42 → 192.168.1.***"""
        parts = ip.split(".")
        if len(parts) == 4:
            return ".".join(parts[:3]) + ".***"
        return ip[:8] + "***"  # IPv6 fallback


# ─────────────────────────────────────────────────────────────────────────────
# Public API — single entry point
# ─────────────────────────────────────────────────────────────────────────────

# Module-level singletons (instantiated once at import time)
_sanitizer    = InputSanitizer()
_rate_limiter = RateLimiter()
_output_filter = OutputSafetyFilter()
_audit_logger  = AuditLogger()


def check_input(message: str, ip: str = "unknown", endpoint: str = "/chat") -> GuardrailResult:
    """
    Run all input-side guardrails. Returns a GuardrailResult.
    Call this BEFORE sending the message to the AI model.
    """
    # 1. Rate limit first (cheapest check)
    rate_result = _rate_limiter.check(ip)
    if not rate_result.allowed:
        _audit_logger.log(ip, message, rate_result, endpoint)
        return rate_result

    # 2. Input sanitization
    san_result = _sanitizer.sanitize(message)
    _audit_logger.log(ip, message, san_result, endpoint)
    return san_result


def check_output(response_text: str, ip: str = "unknown") -> GuardrailResult:
    """
    Run all output-side guardrails. Returns a GuardrailResult.
    Call this AFTER receiving the AI model response, before returning to client.
    """
    result = _output_filter.filter(response_text)
    if not result.allowed:
        _audit_logger.log(ip, "[AI_OUTPUT]", result, "/chat/output")
    return result


def validate_city_param(city: str) -> bool:
    """Validate a city name query parameter. Returns True if safe."""
    if not city or not isinstance(city, str):
        return False
    # Allow only letters, spaces, hyphens, commas, dots — no SQL, script injection
    return bool(re.match(r'^[a-zA-Z\u0900-\u097F\s\-\,\.]{2,100}$', city.strip()))


def validate_date_param(date_str: str) -> bool:
    """Validate a date string as YYYY-MM-DD."""
    if not date_str:
        return True  # Optional param
    return bool(re.match(r'^\d{4}-\d{2}-\d{2}$', date_str.strip()))


def validate_distance_param(distance) -> bool:
    """Validate distance param as integer 1–50."""
    try:
        d = int(distance)
        return 1 <= d <= 50
    except (TypeError, ValueError):
        return False
