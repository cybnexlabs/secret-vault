"""Tests for encryption module."""

import os

import pytest

from app.core.encryption import VaultCrypto


class TestVaultCrypto:
    """Test VaultCrypto encryption and decryption."""

    @pytest.fixture
    def vault_crypto(self):
        """Create VaultCrypto instance."""
        return VaultCrypto()

    @pytest.fixture
    def master_key(self):
        """Generate a test master key (32 bytes)."""
        return os.urandom(32)

    def test_encrypt_decrypt_roundtrip(self, vault_crypto, master_key):
        """Test that encryption and decryption work correctly."""
        plaintext = "secret_password_123"

        # Encrypt
        encrypted = vault_crypto.encrypt_secret(plaintext, master_key)

        # Should be bytes
        assert isinstance(encrypted, bytes)
        # Should be longer than plaintext (IV + HMAC + ciphertext)
        assert len(encrypted) > len(plaintext)

        # Decrypt
        decrypted = vault_crypto.decrypt_secret(encrypted, master_key)

        # Should match original
        assert decrypted == plaintext

    def test_encrypted_data_structure(self, vault_crypto, master_key):
        """Test that encrypted data has correct structure (IV + HMAC + ciphertext)."""
        plaintext = "test_secret"
        encrypted = vault_crypto.encrypt_secret(plaintext, master_key)

        # Should have minimum size: 16 (IV) + 32 (HMAC) + len(plaintext)
        assert len(encrypted) >= 48 + len(plaintext)

    def test_different_encryptions_produce_different_results(
        self, vault_crypto, master_key
    ):
        """Test that encrypting same plaintext produces different ciphertexts (due to random IV)."""
        plaintext = "same_secret"

        encrypted1 = vault_crypto.encrypt_secret(plaintext, master_key)
        encrypted2 = vault_crypto.encrypt_secret(plaintext, master_key)

        # Should be different (different IVs)
        assert encrypted1 != encrypted2

        # But both should decrypt to same plaintext
        assert vault_crypto.decrypt_secret(encrypted1, master_key) == plaintext
        assert vault_crypto.decrypt_secret(encrypted2, master_key) == plaintext

    def test_decrypt_with_wrong_key_fails(self, vault_crypto, master_key):
        """Test that decryption fails with wrong key (HMAC verification)."""
        plaintext = "secret"
        encrypted = vault_crypto.encrypt_secret(plaintext, master_key)

        # Try to decrypt with different key
        wrong_key = os.urandom(32)

        with pytest.raises(ValueError, match="Invalid secret signature"):
            vault_crypto.decrypt_secret(encrypted, wrong_key)

    def test_decrypt_tampered_data_fails(self, vault_crypto, master_key):
        """Test that decryption fails if data is tampered."""
        plaintext = "secret"
        encrypted = vault_crypto.encrypt_secret(plaintext, master_key)

        # Tamper with the ciphertext (last byte)
        tampered = bytearray(encrypted)
        tampered[-1] ^= 0xFF
        tampered = bytes(tampered)

        with pytest.raises(ValueError, match="Invalid secret signature"):
            vault_crypto.decrypt_secret(tampered, master_key)

    def test_encrypt_empty_string(self, vault_crypto, master_key):
        """Test encrypting empty string."""
        plaintext = ""
        encrypted = vault_crypto.encrypt_secret(plaintext, master_key)
        decrypted = vault_crypto.decrypt_secret(encrypted, master_key)

        assert decrypted == plaintext

    def test_encrypt_unicode_text(self, vault_crypto, master_key):
        """Test encrypting unicode text."""
        plaintext = "🔒 Secret with émojis and spëcial çhars 密碼"
        encrypted = vault_crypto.encrypt_secret(plaintext, master_key)
        decrypted = vault_crypto.decrypt_secret(encrypted, master_key)

        assert decrypted == plaintext

    def test_encrypt_multiline_text(self, vault_crypto, master_key):
        """Test encrypting multiline text."""
        plaintext = "Line 1\nLine 2\nLine 3\n\nLine 5"
        encrypted = vault_crypto.encrypt_secret(plaintext, master_key)
        decrypted = vault_crypto.decrypt_secret(encrypted, master_key)

        assert decrypted == plaintext

    def test_encrypt_long_text(self, vault_crypto, master_key):
        """Test encrypting long text."""
        plaintext = "A" * 10000  # 10KB of text
        encrypted = vault_crypto.encrypt_secret(plaintext, master_key)
        decrypted = vault_crypto.decrypt_secret(encrypted, master_key)

        assert decrypted == plaintext

    def test_decrypt_invalid_data_too_short(self, vault_crypto, master_key):
        """Test that decryption fails for data that's too short."""
        # Data must be at least 48 bytes (16 IV + 32 HMAC)
        invalid_data = b"short"

        with pytest.raises((ValueError, IndexError)):
            vault_crypto.decrypt_secret(invalid_data, master_key)
