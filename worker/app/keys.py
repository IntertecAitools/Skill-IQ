"""Resolve a provider key: the environment wins, then the encrypted key saved in Settings.

The decrypted value lives only in the caller's stack for the one request it's used for.
"""
from __future__ import annotations


def resolve(provider: str, env_value: str | None) -> str | None:
    if env_value:
        return env_value
    from .security import decrypt
    from .store import get_store
    try:
        enc = get_store().get_api_key_enc(provider)
        return decrypt(enc) if enc else None
    except Exception:  # noqa: BLE001 - storage down or key rotated: behave as "no key" (stub)
        return None
