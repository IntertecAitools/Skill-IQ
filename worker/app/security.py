"""Fernet encryption for API keys and OAuth tokens.

The plaintext key is only held in memory long enough to encrypt it or to make a
provider call. API responses carry `last4` and never the key itself.
"""
from __future__ import annotations

from cryptography.fernet import Fernet, InvalidToken

from .config import get_settings

_dev_key: bytes | None = None


def _fernet() -> Fernet:
    global _dev_key
    key = get_settings().fernet_key
    if key:
        return Fernet(key.encode())
    # No key configured: generate a throwaway one so local dev works. Anything
    # encrypted with it is unreadable after a restart, which is the safe failure.
    if _dev_key is None:
        _dev_key = Fernet.generate_key()
    return Fernet(_dev_key)


def encrypt(plaintext: str) -> bytes:
    return _fernet().encrypt(plaintext.encode())


def decrypt(token: bytes) -> str:
    try:
        return _fernet().decrypt(token).decode()
    except InvalidToken as e:  # wrong FERNET_KEY or rotated key
        raise ValueError("Stored secret cannot be decrypted with the current FERNET_KEY") from e


def last4(plaintext: str) -> str:
    return plaintext[-4:].rjust(4, "•")
