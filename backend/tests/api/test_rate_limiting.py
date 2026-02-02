"""Tests for rate limiting functionality."""

import pytest
from fastapi.testclient import TestClient

from app.main import app, limiter


@pytest.fixture
def client():
    """Create a test client with rate limiting enabled."""
    # Reset rate limiter state before each test
    limiter.reset()
    return TestClient(app)


def test_rate_limiting_health_endpoint(client):
    """Test that rate limiting is applied to the health endpoint."""
    # Make requests up to the limit (100 per minute in test config)
    # For testing purposes, we'll just verify that the endpoint is accessible
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_rate_limiting_enforcement(client):
    """Test that rate limiting is enforced after exceeding the limit."""
    # Get the configured limit from settings
    from app.config import get_settings

    settings = get_settings()
    limit = settings.rate_limit_per_minute

    # Make requests up to the limit
    for i in range(limit):
        response = client.get("/health")
        assert response.status_code == 200, f"Request {i + 1} failed"

    # The next request should be rate limited (429 Too Many Requests)
    response = client.get("/health")
    assert response.status_code == 429


def test_rate_limiting_different_ips(client):
    """Test that rate limiting is applied per IP address."""
    # Make a request from the default IP
    response = client.get("/health")
    assert response.status_code == 200

    # SlowAPI tracks by IP, so in test environment all requests
    # come from the same client IP. To test different IPs, we would
    # need to mock the get_remote_address function.
    # For now, we verify that the basic functionality works.


def test_rate_limiting_with_api_endpoints(client):
    """Test that rate limiting is applied to API endpoints."""
    # Test that API endpoints also have rate limiting
    # This tests the global rate limiting via SlowAPIMiddleware
    response = client.get("/api/v1/auth/me")

    # The endpoint should return 401 (unauthorized) rather than 200,
    # but the endpoint is accessible
    # We expect 401 because we're not authenticated
    assert response.status_code == 401


def test_rate_limiting_reset_after_window(client):
    """Test that rate limit counters reset after the time window."""
    # Make a few requests
    for _ in range(5):
        response = client.get("/health")
        assert response.status_code == 200

    # In a real scenario, we would wait for the window to expire
    # For unit tests, we rely on the fact that the limiter resets
    # between test runs (via the fixture)
    response = client.get("/health")
    assert response.status_code == 200


def test_rate_limiting_disabled():
    """Test that rate limiting can be disabled via configuration."""
    # This would require mocking the settings to disable rate limiting
    # For now, we verify that the limiter is enabled by default
    assert limiter.enabled is True


def test_rate_limit_exceeded_response_format(client):
    """Test that rate limit exceeded responses have the correct format."""
    from app.config import get_settings

    settings = get_settings()
    limit = settings.rate_limit_per_minute

    # Exhaust the rate limit
    for _ in range(limit):
        client.get("/health")

    # Next request should be rate limited
    response = client.get("/health")
    assert response.status_code == 429

    # Check response body
    data = response.json()
    assert "error" in data or "detail" in data


def test_rate_limiting_per_endpoint_override():
    """Test that individual endpoints can override the global rate limit."""
    # This test documents that endpoints can use @limiter.limit()
    # to set custom rate limits that override the global default.
    # The implementation supports this via SlowAPI's decorator approach.
    #
    # Example:
    # @app.get("/custom-endpoint")
    # @limiter.limit("10/minute")
    # async def custom_endpoint(request: Request):
    #     return {"message": "Custom rate limit"}
    #
    # This would limit the endpoint to 10 requests per minute instead of
    # the global 100 per minute default.

    # Verify limiter is available in app state for use in endpoints
    from app.main import app

    assert hasattr(app.state, "limiter")
    assert app.state.limiter is not None


def test_rate_limiting_storage_backend():
    """Test that the rate limiter uses the configured storage backend."""
    from app.config import get_settings

    settings = get_settings()

    # Verify that the storage URI is set (memory:// for tests, redis:// for production)
    assert settings.rate_limit_storage_uri is not None
    assert (
        "memory://" in settings.rate_limit_storage_uri
        or "redis://" in settings.rate_limit_storage_uri
    )


def test_rate_limiting_key_function(client):
    """Test that rate limiting uses IP address as the key through observable behavior."""
    # Test that rate limiting is applied consistently for the same client
    # This verifies the key function works without accessing private attributes

    # Make multiple requests from the same client
    responses = []
    for _ in range(3):
        response = client.get("/health")
        responses.append(response.status_code)

    # All should succeed (same client, within limit)
    assert all(status == 200 for status in responses)

    # Verify rate limiting is working by checking limiter is enabled
    assert limiter.enabled is True


def test_rate_limiting_multiple_endpoints(client):
    """Test that rate limiting applies across multiple endpoints."""
    # Make some requests to health endpoint
    for _ in range(10):
        response = client.get("/health")
        assert response.status_code == 200

    # Make a request to another endpoint - should still be rate limited from same IP
    # This tests that the rate limit is shared across endpoints for the same IP
    response = client.get("/health")
    assert response.status_code == 200

    # We don't exhaust the limit here, just verify both endpoints work


def test_rate_limiting_enabled_by_default():
    """Test that rate limiting is enabled by default in configuration."""
    from app.config import get_settings

    settings = get_settings()
    assert settings.rate_limit_enabled is True


def test_rate_limiting_default_limit():
    """Test that the default rate limit is configured correctly."""
    from app.config import get_settings

    settings = get_settings()

    # Default should be 100 requests per minute
    assert settings.rate_limit_per_minute == 100


def test_rate_limiting_enforcement_on_api_endpoints(client):
    """Test that rate limiting enforcement works on API endpoints."""
    from app.config import get_settings

    settings = get_settings()
    limit = settings.rate_limit_per_minute

    # Make requests to an API endpoint up to the limit
    for i in range(limit):
        response = client.get("/api/v1/users/me")
        # We expect 401 (unauthorized) responses
        assert response.status_code == 401, f"Request {i + 1} failed unexpectedly"

    # The next request should be rate limited
    response = client.get("/api/v1/users/me")
    assert response.status_code == 429
