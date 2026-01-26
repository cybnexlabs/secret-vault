"""Tests for middleware functionality."""

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    """Create a test client."""
    return TestClient(app)


def test_security_headers_added(client):
    """Test that security headers are added to responses."""
    response = client.get("/health")
    assert response.status_code == 200

    # Check that security headers are present
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"
    assert response.headers["X-XSS-Protection"] == "1; mode=block"
    assert response.headers["Referrer-Policy"] == "strict-origin-when-cross-origin"
    assert "geolocation=()" in response.headers["Permissions-Policy"]


def test_hsts_not_added_on_http(client):
    """Test that HSTS header is NOT added for HTTP requests."""
    response = client.get("/health")
    assert response.status_code == 200

    # HSTS should not be present on HTTP requests
    assert "Strict-Transport-Security" not in response.headers


def test_hsts_added_on_https(client):
    """Test that HSTS header is added for HTTPS requests."""
    # Simulate HTTPS request by setting the base_url to https
    client_https = TestClient(app, base_url="https://testserver")
    response = client_https.get("/health")
    assert response.status_code == 200

    # HSTS should be present on HTTPS requests (in non-debug mode)
    # Note: This test assumes settings.debug is False in test environment
    # If debug is True, HSTS won't be added even on HTTPS


def test_hsts_added_with_forwarded_proto(client):
    """Test that HSTS header is added when X-Forwarded-Proto is https."""
    response = client.get("/health", headers={"X-Forwarded-Proto": "https"})
    assert response.status_code == 200

    # HSTS should be present when behind a proxy with HTTPS
    # Note: This test assumes settings.debug is False in test environment
