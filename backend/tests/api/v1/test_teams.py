"""Tests for team endpoints."""

from fastapi import status

from app.core.security import get_password_hash
from app.models.team import Team
from app.models.team_member import TeamMember
from app.models.user import User


def create_test_user(db_session, email="user@example.com"):
    """Helper to create a test user."""
    user = User(
        email=email,
        password_hash=get_password_hash("Password123!"),
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


def get_auth_headers(client, email, password="Password123!"):
    """Helper to get auth headers for a user."""
    response = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password},
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def create_team_with_owner(db_session, owner, name="Test Team"):
    """Helper to create a team with owner as admin member."""
    team = Team(name=name, owner_id=owner.id)
    db_session.add(team)
    db_session.flush()
    member = TeamMember(team_id=team.id, user_id=owner.id, role="admin")
    db_session.add(member)
    db_session.commit()
    db_session.refresh(team)
    return team


class TestListTeams:
    """Test GET /teams endpoint."""

    def test_list_teams_empty(self, client, db_session):
        """Test listing teams when user has no teams."""
        user = create_test_user(db_session)
        headers = get_auth_headers(client, user.email)

        response = client.get("/api/v1/teams", headers=headers)

        assert response.status_code == status.HTTP_200_OK
        assert response.json() == []

    def test_list_teams_with_membership(self, client, db_session):
        """Test listing teams where user is a member."""
        user = create_test_user(db_session)
        team = create_team_with_owner(db_session, user)

        headers = get_auth_headers(client, user.email)
        response = client.get("/api/v1/teams", headers=headers)

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert len(data) == 1
        assert data[0]["name"] == team.name

    def test_list_teams_unauthenticated(self, client):
        """Test listing teams without authentication."""
        response = client.get("/api/v1/teams")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestCreateTeam:
    """Test POST /teams endpoint."""

    def test_create_team_success(self, client, db_session):
        """Test creating a team successfully."""
        user = create_test_user(db_session)
        headers = get_auth_headers(client, user.email)

        response = client.post(
            "/api/v1/teams",
            json={"name": "New Team", "description": "A test team"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["name"] == "New Team"
        assert data["description"] == "A test team"
        assert data["owner_id"] == user.id

    def test_create_team_name_too_long(self, client, db_session):
        """Test creating team with name exceeding max length."""
        user = create_test_user(db_session)
        headers = get_auth_headers(client, user.email)

        response = client.post(
            "/api/v1/teams",
            json={"name": "x" * 256},
            headers=headers,
        )

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_create_team_empty_name(self, client, db_session):
        """Test creating team with empty name."""
        user = create_test_user(db_session)
        headers = get_auth_headers(client, user.email)

        response = client.post(
            "/api/v1/teams",
            json={"name": ""},
            headers=headers,
        )

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_create_team_unauthenticated(self, client):
        """Test creating team without authentication."""
        response = client.post(
            "/api/v1/teams",
            json={"name": "Test Team"},
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestGetTeam:
    """Test GET /teams/{team_id} endpoint."""

    def test_get_team_success(self, client, db_session):
        """Test getting team details."""
        user = create_test_user(db_session)
        team = create_team_with_owner(db_session, user)

        headers = get_auth_headers(client, user.email)
        response = client.get(f"/api/v1/teams/{team.id}", headers=headers)

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["name"] == team.name
        assert "members" in data

    def test_get_team_not_found(self, client, db_session):
        """Test getting non-existent team."""
        user = create_test_user(db_session)
        headers = get_auth_headers(client, user.email)

        response = client.get("/api/v1/teams/99999", headers=headers)

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_get_team_not_member(self, client, db_session):
        """Test getting team when not a member."""
        owner = create_test_user(db_session, "owner@example.com")
        other_user = create_test_user(db_session, "other@example.com")
        team = create_team_with_owner(db_session, owner)

        headers = get_auth_headers(client, other_user.email)
        response = client.get(f"/api/v1/teams/{team.id}", headers=headers)

        assert response.status_code == status.HTTP_403_FORBIDDEN


class TestUpdateTeam:
    """Test PUT /teams/{team_id} endpoint."""

    def test_update_team_as_owner(self, client, db_session):
        """Test updating team as owner."""
        user = create_test_user(db_session)
        team = create_team_with_owner(db_session, user)

        headers = get_auth_headers(client, user.email)
        response = client.put(
            f"/api/v1/teams/{team.id}",
            json={"name": "Updated Name"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.json()["name"] == "Updated Name"

    def test_update_team_as_admin(self, client, db_session):
        """Test updating team as admin (non-owner)."""
        owner = create_test_user(db_session, "owner@example.com")
        admin = create_test_user(db_session, "admin@example.com")
        team = create_team_with_owner(db_session, owner)

        # Add admin as team admin
        admin_member = TeamMember(team_id=team.id, user_id=admin.id, role="admin")
        db_session.add(admin_member)
        db_session.commit()

        headers = get_auth_headers(client, admin.email)
        response = client.put(
            f"/api/v1/teams/{team.id}",
            json={"name": "Admin Updated"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_200_OK

    def test_update_team_as_developer_forbidden(self, client, db_session):
        """Test that developers cannot update team."""
        owner = create_test_user(db_session, "owner@example.com")
        developer = create_test_user(db_session, "dev@example.com")
        team = create_team_with_owner(db_session, owner)

        # Add developer as team member
        dev_member = TeamMember(team_id=team.id, user_id=developer.id, role="developer")
        db_session.add(dev_member)
        db_session.commit()

        headers = get_auth_headers(client, developer.email)
        response = client.put(
            f"/api/v1/teams/{team.id}",
            json={"name": "Dev Updated"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_update_team_invalid_plan(self, client, db_session):
        """Test updating team with invalid plan."""
        user = create_test_user(db_session)
        team = create_team_with_owner(db_session, user)

        headers = get_auth_headers(client, user.email)
        response = client.put(
            f"/api/v1/teams/{team.id}",
            json={"plan": "invalid_plan"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


class TestDeleteTeam:
    """Test DELETE /teams/{team_id} endpoint."""

    def test_delete_team_as_owner(self, client, db_session):
        """Test deleting team as owner."""
        user = create_test_user(db_session)
        team = create_team_with_owner(db_session, user)
        team_id = team.id

        headers = get_auth_headers(client, user.email)
        response = client.delete(f"/api/v1/teams/{team_id}", headers=headers)

        assert response.status_code == status.HTTP_204_NO_CONTENT

        # Verify team is deleted
        deleted_team = db_session.query(Team).filter(Team.id == team_id).first()
        assert deleted_team is None

    def test_delete_team_as_admin_forbidden(self, client, db_session):
        """Test that admins cannot delete team (only owner can)."""
        owner = create_test_user(db_session, "owner@example.com")
        admin = create_test_user(db_session, "admin@example.com")
        team = create_team_with_owner(db_session, owner)

        # Add admin
        admin_member = TeamMember(team_id=team.id, user_id=admin.id, role="admin")
        db_session.add(admin_member)
        db_session.commit()

        headers = get_auth_headers(client, admin.email)
        response = client.delete(f"/api/v1/teams/{team.id}", headers=headers)

        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_delete_team_not_found(self, client, db_session):
        """Test deleting non-existent team."""
        user = create_test_user(db_session)
        headers = get_auth_headers(client, user.email)

        response = client.delete("/api/v1/teams/99999", headers=headers)

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_delete_team_cascade_members(self, client, db_session):
        """Test that deleting team cascades to members."""
        owner = create_test_user(db_session, "owner@example.com")
        member_user = create_test_user(db_session, "member@example.com")
        team = create_team_with_owner(db_session, owner)
        team_id = team.id

        # Add another member
        other_member = TeamMember(
            team_id=team.id, user_id=member_user.id, role="developer"
        )
        db_session.add(other_member)
        db_session.commit()

        headers = get_auth_headers(client, owner.email)
        response = client.delete(f"/api/v1/teams/{team_id}", headers=headers)

        assert response.status_code == status.HTTP_204_NO_CONTENT

        # Verify members are deleted
        members = (
            db_session.query(TeamMember).filter(TeamMember.team_id == team_id).all()
        )
        assert len(members) == 0


class TestListTeamMembers:
    """Test GET /teams/{team_id}/members endpoint."""

    def test_list_members_success(self, client, db_session):
        """Test listing team members."""
        user = create_test_user(db_session)
        team = create_team_with_owner(db_session, user)

        headers = get_auth_headers(client, user.email)
        response = client.get(f"/api/v1/teams/{team.id}/members", headers=headers)

        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert len(data) == 1
        assert data[0]["user_id"] == user.id
        assert "joined_at" in data[0]

    def test_list_members_not_member(self, client, db_session):
        """Test listing members when not a team member."""
        owner = create_test_user(db_session, "owner@example.com")
        other_user = create_test_user(db_session, "other@example.com")
        team = create_team_with_owner(db_session, owner)

        headers = get_auth_headers(client, other_user.email)
        response = client.get(f"/api/v1/teams/{team.id}/members", headers=headers)

        assert response.status_code == status.HTTP_403_FORBIDDEN


class TestAddTeamMember:
    """Test POST /teams/{team_id}/members endpoint."""

    def test_add_member_success(self, client, db_session):
        """Test adding a member to team."""
        owner = create_test_user(db_session, "owner@example.com")
        new_member = create_test_user(db_session, "new@example.com")
        team = create_team_with_owner(db_session, owner)

        headers = get_auth_headers(client, owner.email)
        response = client.post(
            f"/api/v1/teams/{team.id}/members",
            json={"user_id": new_member.id, "role": "developer"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert response.json()["user_id"] == new_member.id
        assert response.json()["role"] == "developer"

    def test_add_member_invalid_role(self, client, db_session):
        """Test adding member with invalid role."""
        owner = create_test_user(db_session, "owner@example.com")
        new_member = create_test_user(db_session, "new@example.com")
        team = create_team_with_owner(db_session, owner)

        headers = get_auth_headers(client, owner.email)
        response = client.post(
            f"/api/v1/teams/{team.id}/members",
            json={"user_id": new_member.id, "role": "superadmin"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_add_member_already_exists(self, client, db_session):
        """Test adding member who is already a member."""
        owner = create_test_user(db_session, "owner@example.com")
        existing = create_test_user(db_session, "existing@example.com")
        team = create_team_with_owner(db_session, owner)

        # Add existing member
        existing_member = TeamMember(
            team_id=team.id, user_id=existing.id, role="developer"
        )
        db_session.add(existing_member)
        db_session.commit()

        headers = get_auth_headers(client, owner.email)
        response = client.post(
            f"/api/v1/teams/{team.id}/members",
            json={"user_id": existing.id, "role": "developer"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_add_member_user_not_found(self, client, db_session):
        """Test adding non-existent user as member."""
        owner = create_test_user(db_session)
        team = create_team_with_owner(db_session, owner)

        headers = get_auth_headers(client, owner.email)
        response = client.post(
            f"/api/v1/teams/{team.id}/members",
            json={"user_id": 99999, "role": "developer"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_404_NOT_FOUND


class TestRemoveTeamMember:
    """Test DELETE /teams/{team_id}/members/{user_id} endpoint."""

    def test_remove_member_success(self, client, db_session):
        """Test removing a member from team."""
        owner = create_test_user(db_session, "owner@example.com")
        member_user = create_test_user(db_session, "member@example.com")
        team = create_team_with_owner(db_session, owner)

        # Add member
        member = TeamMember(team_id=team.id, user_id=member_user.id, role="developer")
        db_session.add(member)
        db_session.commit()

        headers = get_auth_headers(client, owner.email)
        response = client.delete(
            f"/api/v1/teams/{team.id}/members/{member_user.id}",
            headers=headers,
        )

        assert response.status_code == status.HTTP_204_NO_CONTENT

    def test_remove_owner_forbidden(self, client, db_session):
        """Test that owner cannot be removed."""
        owner = create_test_user(db_session)
        team = create_team_with_owner(db_session, owner)

        headers = get_auth_headers(client, owner.email)
        response = client.delete(
            f"/api/v1/teams/{team.id}/members/{owner.id}",
            headers=headers,
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_remove_member_not_found(self, client, db_session):
        """Test removing non-existent member."""
        owner = create_test_user(db_session)
        team = create_team_with_owner(db_session, owner)

        headers = get_auth_headers(client, owner.email)
        response = client.delete(
            f"/api/v1/teams/{team.id}/members/99999",
            headers=headers,
        )

        assert response.status_code == status.HTTP_404_NOT_FOUND


class TestUpdateTeamMember:
    """Test PUT /teams/{team_id}/members/{user_id} endpoint."""

    def test_update_member_role_success(self, client, db_session):
        """Test updating a member's role."""
        owner = create_test_user(db_session, "owner@example.com")
        member_user = create_test_user(db_session, "member@example.com")
        team = create_team_with_owner(db_session, owner)

        # Add member as developer
        member = TeamMember(team_id=team.id, user_id=member_user.id, role="developer")
        db_session.add(member)
        db_session.commit()

        headers = get_auth_headers(client, owner.email)
        response = client.put(
            f"/api/v1/teams/{team.id}/members/{member_user.id}",
            json={"role": "admin"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.json()["role"] == "admin"

    def test_update_member_role_invalid(self, client, db_session):
        """Test updating member with invalid role."""
        owner = create_test_user(db_session, "owner@example.com")
        member_user = create_test_user(db_session, "member@example.com")
        team = create_team_with_owner(db_session, owner)

        # Add member
        member = TeamMember(team_id=team.id, user_id=member_user.id, role="developer")
        db_session.add(member)
        db_session.commit()

        headers = get_auth_headers(client, owner.email)
        response = client.put(
            f"/api/v1/teams/{team.id}/members/{member_user.id}",
            json={"role": "superadmin"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_update_owner_role_forbidden(self, client, db_session):
        """Test that owner's role cannot be changed."""
        owner = create_test_user(db_session)
        team = create_team_with_owner(db_session, owner)

        headers = get_auth_headers(client, owner.email)
        response = client.put(
            f"/api/v1/teams/{team.id}/members/{owner.id}",
            json={"role": "developer"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_update_member_as_developer_forbidden(self, client, db_session):
        """Test that developers cannot update member roles."""
        owner = create_test_user(db_session, "owner@example.com")
        developer = create_test_user(db_session, "dev@example.com")
        target_member = create_test_user(db_session, "target@example.com")
        team = create_team_with_owner(db_session, owner)

        # Add members
        dev_member = TeamMember(team_id=team.id, user_id=developer.id, role="developer")
        target = TeamMember(team_id=team.id, user_id=target_member.id, role="viewer")
        db_session.add_all([dev_member, target])
        db_session.commit()

        headers = get_auth_headers(client, developer.email)
        response = client.put(
            f"/api/v1/teams/{team.id}/members/{target_member.id}",
            json={"role": "developer"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_update_member_not_found(self, client, db_session):
        """Test updating non-existent member."""
        owner = create_test_user(db_session)
        team = create_team_with_owner(db_session, owner)

        headers = get_auth_headers(client, owner.email)
        response = client.put(
            f"/api/v1/teams/{team.id}/members/99999",
            json={"role": "developer"},
            headers=headers,
        )

        assert response.status_code == status.HTTP_404_NOT_FOUND
