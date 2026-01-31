"""Tests for secrets endpoints."""

from datetime import UTC, datetime, timedelta

import pytest
from fastapi import status

from app.core.encryption import vault_crypto
from app.core.security import create_access_token, get_password_hash
from app.models.secret import Secret
from app.models.secret_version import SecretVersion
from app.models.team import Team
from app.models.team_member import TeamMember
from app.models.user import User


@pytest.fixture
def test_user(db_session):
    """Create a test user."""
    user = User(
        email="testuser@example.com",
        password_hash=get_password_hash("Password123!"),
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def test_user2(db_session):
    """Create a second test user."""
    user = User(
        email="testuser2@example.com",
        password_hash=get_password_hash("Password123!"),
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def test_team(db_session, test_user):
    """Create a test team."""
    team = Team(
        name="Test Team",
        description="A test team",
        owner_id=test_user.id,
    )
    db_session.add(team)
    db_session.commit()
    db_session.refresh(team)
    return team


@pytest.fixture
def test_team_admin_member(db_session, test_team, test_user):
    """Create admin team membership."""
    member = TeamMember(
        team_id=test_team.id,
        user_id=test_user.id,
        role="admin",
    )
    db_session.add(member)
    db_session.commit()
    db_session.refresh(member)
    return member


@pytest.fixture
def test_team_viewer_member(db_session, test_team, test_user2):
    """Create viewer team membership."""
    member = TeamMember(
        team_id=test_team.id,
        user_id=test_user2.id,
        role="viewer",
    )
    db_session.add(member)
    db_session.commit()
    db_session.refresh(member)
    return member


@pytest.fixture
def auth_headers(test_user):
    """Create authentication headers."""
    access_token = create_access_token(subject=test_user.id)
    return {"Authorization": f"Bearer {access_token}"}


@pytest.fixture
def auth_headers_user2(test_user2):
    """Create authentication headers for user2."""
    access_token = create_access_token(subject=test_user2.id)
    return {"Authorization": f"Bearer {access_token}"}


@pytest.fixture
def test_secret(db_session, test_team, test_user):
    """Create a test secret."""
    import hashlib

    # Use the same key format as in conftest.py (hex string converted to bytes)
    master_key = bytes.fromhex(
        "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
    )
    encrypted_value = vault_crypto.encrypt_secret("secret_value", master_key)
    value_hash = hashlib.sha256(encrypted_value).hexdigest()

    secret = Secret(
        team_id=test_team.id,
        name="test_secret",
        encrypted_value=encrypted_value,
        key_type="api_key",
        created_by=test_user.id,
        current_version=1,
    )
    db_session.add(secret)
    db_session.commit()
    db_session.refresh(secret)

    # Create initial version
    version = SecretVersion(
        secret_id=secret.id,
        version=1,
        encrypted_value=encrypted_value,
        value_hash=value_hash,
        encryption_version=secret.encryption_version,
        created_by=test_user.id,
        change_reason="Initial secret creation",
    )
    db_session.add(version)
    db_session.commit()

    return secret


class TestListSecrets:
    """Test list secrets endpoint."""

    def test_list_secrets_success(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
        test_secret,
    ):
        """Test listing secrets successfully."""
        response = client.get(
            "/api/v1/secrets",
            params={"team_id": test_team.id},
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert "data" in data
        assert "total" in data
        assert isinstance(data["data"], list)
        assert len(data["data"]) == 1
        assert data["total"] == 1
        assert data["data"][0]["name"] == "test_secret"
        assert data["data"][0]["id"] == test_secret.id

    def test_list_secrets_no_team_access(
        self, client, db_session, test_user2, test_team, auth_headers_user2, test_secret
    ):
        """Test listing secrets without team access."""
        response = client.get(
            "/api/v1/secrets",
            params={"team_id": test_team.id},
            headers=auth_headers_user2,
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert response.json()["detail"] == "Not a member of this team"

    def test_list_secrets_pagination(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
    ):
        """Test pagination parameters."""
        # Create multiple secrets
        for i in range(5):
            encrypted_value = vault_crypto.encrypt_secret(
                f"value_{i}", b"0123456789abcdef0123456789abcdef"
            )
            secret = Secret(
                team_id=test_team.id,
                name=f"secret_{i}",
                encrypted_value=encrypted_value,
                key_type="api_key",
                created_by=test_user.id,
                current_version=1,
            )
            db_session.add(secret)
        db_session.commit()

        response = client.get(
            "/api/v1/secrets",
            params={"team_id": test_team.id, "skip": 0, "limit": 3},
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert "data" in data
        assert "total" in data
        assert len(data["data"]) == 3
        assert data["total"] == 5

    def test_list_secrets_unauthorized(self, client, test_team):
        """Test listing secrets without authentication."""
        response = client.get(
            "/api/v1/secrets",
            params={"team_id": test_team.id},
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestCreateSecret:
    """Test create secret endpoint."""

    def test_create_secret_success(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
    ):
        """Test creating a secret successfully."""
        secret_data = {
            "team_id": test_team.id,
            "name": "new_secret",
            "value": "secret_value_123",
            "key_type": "api_key",
        }

        response = client.post(
            "/api/v1/secrets",
            json=secret_data,
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["name"] == "new_secret"
        assert data["key_type"] == "api_key"
        assert data["team_id"] == test_team.id
        assert "value" not in data  # Value should not be returned

        # Verify secret was created in database
        secret = db_session.query(Secret).filter(Secret.id == data["id"]).first()
        assert secret is not None
        assert secret.name == "new_secret"
        assert secret.current_version == 1

        # Verify version was created
        version = (
            db_session.query(SecretVersion)
            .filter(SecretVersion.secret_id == secret.id)
            .first()
        )
        assert version is not None
        assert version.version == 1

    def test_create_secret_with_expiration(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
    ):
        """Test creating a secret with expiration."""
        expires_at = (datetime.now(UTC) + timedelta(days=30)).isoformat()
        secret_data = {
            "team_id": test_team.id,
            "name": "expiring_secret",
            "value": "secret_value",
            "key_type": "password",
            "expires_at": expires_at,
        }

        response = client.post(
            "/api/v1/secrets",
            json=secret_data,
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["expires_at"] is not None

    def test_create_secret_duplicate_name(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
        test_secret,
    ):
        """Test creating a secret with duplicate name."""
        secret_data = {
            "team_id": test_team.id,
            "name": test_secret.name,  # Duplicate name
            "value": "secret_value",
            "key_type": "api_key",
        }

        response = client.post(
            "/api/v1/secrets",
            json=secret_data,
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "already exists" in response.json()["detail"]

    def test_create_secret_no_write_access(
        self,
        client,
        db_session,
        test_user2,
        test_team,
        test_team_viewer_member,
        auth_headers_user2,
    ):
        """Test creating a secret without write access."""
        secret_data = {
            "team_id": test_team.id,
            "name": "new_secret",
            "value": "secret_value",
            "key_type": "api_key",
        }

        response = client.post(
            "/api/v1/secrets",
            json=secret_data,
            headers=auth_headers_user2,
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert "No write access" in response.json()["detail"]

    def test_create_secret_unauthorized(self, client, test_team):
        """Test creating a secret without authentication."""
        secret_data = {
            "team_id": test_team.id,
            "name": "new_secret",
            "value": "secret_value",
            "key_type": "api_key",
        }

        response = client.post(
            "/api/v1/secrets",
            json=secret_data,
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestGetSecret:
    """Test get secret endpoint."""

    def test_get_secret_success(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
        test_secret,
    ):
        """Test getting a secret successfully."""
        response = client.get(
            f"/api/v1/secrets/{test_secret.id}",
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["id"] == test_secret.id
        assert data["name"] == test_secret.name
        assert data["value"] == "secret_value"  # Decrypted value

    def test_get_secret_not_found(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
    ):
        """Test getting a non-existent secret."""
        response = client.get(
            "/api/v1/secrets/99999",
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_404_NOT_FOUND
        assert response.json()["detail"] == "Secret not found"

    def test_get_secret_no_access(
        self, client, db_session, test_user2, auth_headers_user2, test_secret
    ):
        """Test getting a secret without team access."""
        response = client.get(
            f"/api/v1/secrets/{test_secret.id}",
            headers=auth_headers_user2,
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert "No access" in response.json()["detail"]

    def test_get_secret_viewer_access(
        self,
        client,
        db_session,
        test_user2,
        test_team_viewer_member,
        auth_headers_user2,
        test_secret,
    ):
        """Test getting a secret with viewer access."""
        response = client.get(
            f"/api/v1/secrets/{test_secret.id}",
            headers=auth_headers_user2,
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["id"] == test_secret.id
        assert data["value"] == "secret_value"

    def test_get_secret_unauthorized(self, client, test_secret):
        """Test getting a secret without authentication."""
        response = client.get(f"/api/v1/secrets/{test_secret.id}")

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestUpdateSecret:
    """Test update secret endpoint."""

    def test_update_secret_value(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
        test_secret,
    ):
        """Test updating a secret value."""
        update_data = {"value": "new_secret_value"}

        response = client.put(
            f"/api/v1/secrets/{test_secret.id}",
            json=update_data,
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["id"] == test_secret.id

        # Verify the value was updated and version incremented
        db_session.refresh(test_secret)
        assert test_secret.current_version == 2

        get_response = client.get(
            f"/api/v1/secrets/{test_secret.id}",
            headers=auth_headers,
        )
        assert get_response.json()["value"] == "new_secret_value"

    def test_update_secret_metadata(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
        test_secret,
    ):
        """Test updating secret metadata without changing value."""
        update_data = {
            "name": "updated_secret_name",
            "key_type": "password",
        }

        response = client.put(
            f"/api/v1/secrets/{test_secret.id}",
            json=update_data,
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["name"] == "updated_secret_name"
        assert data["key_type"] == "password"

        # Verify version did not increment (metadata only update)
        db_session.refresh(test_secret)
        assert test_secret.current_version == 1

    def test_update_secret_not_found(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
    ):
        """Test updating a non-existent secret."""
        update_data = {"value": "new_value"}

        response = client.put(
            "/api/v1/secrets/99999",
            json=update_data,
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_update_secret_no_write_access(
        self,
        client,
        db_session,
        test_user2,
        test_team_viewer_member,
        auth_headers_user2,
        test_secret,
    ):
        """Test updating a secret without write access."""
        update_data = {"value": "new_value"}

        response = client.put(
            f"/api/v1/secrets/{test_secret.id}",
            json=update_data,
            headers=auth_headers_user2,
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert "No write access" in response.json()["detail"]

    def test_update_secret_unauthorized(self, client, test_secret):
        """Test updating a secret without authentication."""
        update_data = {"value": "new_value"}

        response = client.put(
            f"/api/v1/secrets/{test_secret.id}",
            json=update_data,
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestDeleteSecret:
    """Test delete secret endpoint."""

    def test_delete_secret_success(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
        test_secret,
    ):
        """Test deleting a secret successfully."""
        secret_id = test_secret.id

        response = client.delete(
            f"/api/v1/secrets/{secret_id}",
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_204_NO_CONTENT

        # Verify secret was deleted
        secret = db_session.query(Secret).filter(Secret.id == secret_id).first()
        assert secret is None

    def test_delete_secret_not_found(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
    ):
        """Test deleting a non-existent secret."""
        response = client.delete(
            "/api/v1/secrets/99999",
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_delete_secret_no_write_access(
        self,
        client,
        db_session,
        test_user2,
        test_team_viewer_member,
        auth_headers_user2,
        test_secret,
    ):
        """Test deleting a secret without write access."""
        response = client.delete(
            f"/api/v1/secrets/{test_secret.id}",
            headers=auth_headers_user2,
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert "No write access" in response.json()["detail"]

    def test_delete_secret_unauthorized(self, client, test_secret):
        """Test deleting a secret without authentication."""
        response = client.delete(f"/api/v1/secrets/{test_secret.id}")

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestRotateSecret:
    """Test rotate secret endpoint."""

    def test_rotate_secret_success(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
        test_secret,
    ):
        """Test rotating a secret successfully."""
        rotate_data = {"new_value": "rotated_secret_value"}

        response = client.post(
            f"/api/v1/secrets/{test_secret.id}/rotate",
            json=rotate_data,
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["id"] == test_secret.id
        assert data["last_rotated_at"] is not None
        assert data["encryption_version"] == 2  # Encryption version should increment

        # Verify the value was rotated and version incremented
        db_session.refresh(test_secret)
        assert test_secret.current_version == 2

        get_response = client.get(
            f"/api/v1/secrets/{test_secret.id}",
            headers=auth_headers,
        )
        assert get_response.json()["value"] == "rotated_secret_value"

    def test_rotate_secret_not_found(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
    ):
        """Test rotating a non-existent secret."""
        rotate_data = {"new_value": "new_value"}

        response = client.post(
            "/api/v1/secrets/99999/rotate",
            json=rotate_data,
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_rotate_secret_no_write_access(
        self,
        client,
        db_session,
        test_user2,
        test_team_viewer_member,
        auth_headers_user2,
        test_secret,
    ):
        """Test rotating a secret without write access."""
        rotate_data = {"new_value": "new_value"}

        response = client.post(
            f"/api/v1/secrets/{test_secret.id}/rotate",
            json=rotate_data,
            headers=auth_headers_user2,
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert "No write access" in response.json()["detail"]

    def test_rotate_secret_unauthorized(self, client, test_secret):
        """Test rotating a secret without authentication."""
        rotate_data = {"new_value": "new_value"}

        response = client.post(
            f"/api/v1/secrets/{test_secret.id}/rotate",
            json=rotate_data,
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestGetSecretVersions:
    """Test get secret versions endpoint."""

    def test_get_versions_success(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
        test_secret,
    ):
        """Test getting secret versions successfully."""
        response = client.get(
            f"/api/v1/secrets/{test_secret.id}/versions",
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 1
        assert data[0]["version"] == 1
        assert data[0]["secret_id"] == test_secret.id

    def test_get_versions_not_found(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
    ):
        """Test getting versions for non-existent secret."""
        response = client.get(
            "/api/v1/secrets/99999/versions",
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_get_versions_no_access(
        self, client, db_session, test_user2, auth_headers_user2, test_secret
    ):
        """Test getting versions without team access."""
        response = client.get(
            f"/api/v1/secrets/{test_secret.id}/versions",
            headers=auth_headers_user2,
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_get_versions_with_limit(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
        test_secret,
    ):
        """Test getting versions with limit parameter."""
        import hashlib

        master_key = bytes.fromhex(
            "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
        )

        # Create multiple versions
        for i in range(3):
            encrypted_value = vault_crypto.encrypt_secret(f"value_{i}", master_key)
            value_hash = hashlib.sha256(encrypted_value).hexdigest()
            version = SecretVersion(
                secret_id=test_secret.id,
                version=i + 2,
                encrypted_value=encrypted_value,
                value_hash=value_hash,
                encryption_version=test_secret.encryption_version,
                created_by=test_user.id,
                change_reason=f"Update {i}",
            )
            db_session.add(version)
        db_session.commit()

        response = client.get(
            f"/api/v1/secrets/{test_secret.id}/versions",
            params={"limit": 2},
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert len(data) == 2


class TestRollbackSecret:
    """Test rollback secret endpoint."""

    def test_rollback_secret_success(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
        test_secret,
    ):
        """Test rolling back a secret to a previous version."""
        # First, create a new version
        update_data = {"value": "version_2_value"}
        client.put(
            f"/api/v1/secrets/{test_secret.id}",
            json=update_data,
            headers=auth_headers,
        )

        # Now rollback to version 1
        rollback_data = {"version": 1, "reason": "Reverting to previous version"}

        response = client.post(
            f"/api/v1/secrets/{test_secret.id}/rollback",
            json=rollback_data,
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["id"] == test_secret.id

        # Verify a new version was created for the rollback
        db_session.refresh(test_secret)
        assert test_secret.current_version == 3

        # Verify the value was rolled back
        get_response = client.get(
            f"/api/v1/secrets/{test_secret.id}",
            headers=auth_headers,
        )
        assert get_response.json()["value"] == "secret_value"  # Original value

    def test_rollback_secret_not_found(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
    ):
        """Test rolling back a non-existent secret."""
        rollback_data = {"version": 1, "reason": "Test"}

        response = client.post(
            "/api/v1/secrets/99999/rollback",
            json=rollback_data,
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_rollback_secret_invalid_version(
        self,
        client,
        db_session,
        test_user,
        test_team,
        test_team_admin_member,
        auth_headers,
        test_secret,
    ):
        """Test rolling back to an invalid version."""
        rollback_data = {"version": 999, "reason": "Test"}

        response = client.post(
            f"/api/v1/secrets/{test_secret.id}/rollback",
            json=rollback_data,
            headers=auth_headers,
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_rollback_secret_no_write_access(
        self,
        client,
        db_session,
        test_user2,
        test_team_viewer_member,
        auth_headers_user2,
        test_secret,
    ):
        """Test rolling back a secret without write access."""
        rollback_data = {"version": 1, "reason": "Test"}

        response = client.post(
            f"/api/v1/secrets/{test_secret.id}/rollback",
            json=rollback_data,
            headers=auth_headers_user2,
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert "No write access" in response.json()["detail"]

    def test_rollback_secret_unauthorized(self, client, test_secret):
        """Test rolling back a secret without authentication."""
        rollback_data = {"version": 1, "reason": "Test"}

        response = client.post(
            f"/api/v1/secrets/{test_secret.id}/rollback",
            json=rollback_data,
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED
