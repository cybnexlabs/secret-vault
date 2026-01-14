import hashlib
import hmac
import os

from cryptography.hazmat.backends import default_backend
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes


class VaultCrypto:
    """AES-256-CTR encryption with HMAC-SHA256 authentication."""

    def encrypt_secret(self, plaintext: str, master_key: bytes) -> bytes:
        """
        Encrypt a secret using AES-256-CTR with HMAC authentication.

        Args:
            plaintext: The secret value to encrypt
            master_key: 32-byte encryption key

        Returns:
            bytes: IV (16) + HMAC (32) + ciphertext
        """
        iv = os.urandom(16)
        cipher = Cipher(
            algorithms.AES(master_key),
            modes.CTR(iv),
            backend=default_backend(),
        )
        encryptor = cipher.encryptor()
        ciphertext = encryptor.update(plaintext.encode("utf-8")) + encryptor.finalize()

        # HMAC for authentication
        h = hmac.new(master_key, iv + ciphertext, hashlib.sha256)
        return iv + h.digest() + ciphertext

    def decrypt_secret(self, encrypted_blob: bytes, master_key: bytes) -> str:
        """
        Decrypt a secret and verify its HMAC.

        Args:
            encrypted_blob: IV (16) + HMAC (32) + ciphertext
            master_key: 32-byte encryption key

        Returns:
            str: The decrypted plaintext

        Raises:
            ValueError: If HMAC verification fails
        """
        iv = encrypted_blob[:16]
        signature = encrypted_blob[16:48]
        ciphertext = encrypted_blob[48:]

        # Verify HMAC
        h = hmac.new(master_key, iv + ciphertext, hashlib.sha256)
        if not hmac.compare_digest(h.digest(), signature):
            raise ValueError(
                "Invalid secret signature - data may be corrupted or tampered"
            )

        cipher = Cipher(
            algorithms.AES(master_key),
            modes.CTR(iv),
            backend=default_backend(),
        )
        decryptor = cipher.decryptor()
        plaintext = decryptor.update(ciphertext) + decryptor.finalize()
        return plaintext.decode("utf-8")


# Singleton instance
vault_crypto = VaultCrypto()
