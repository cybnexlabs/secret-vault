# Team CRUD Implementation Plan

## Summary

Implement missing CRUD operations for team entities and fix schema mismatches between frontend and backend.

## Current State

### Backend Gaps
- ❌ Missing `DELETE /teams/{team_id}` endpoint
- ❌ Missing `PUT /teams/{team_id}/members/{user_id}` for role updates
- ❌ Missing `GET /teams/{team_id}/members` endpoint
- ❌ No validation constraints in schemas (name length, enum values)
- ❌ No test coverage (`test_teams.py` doesn't exist)

### Frontend Issues
- ❌ Schema mismatch: expects `joined_at` but backend returns `created_at`
- ❌ Schema mismatch: expects `team_id` in member response but backend doesn't return it
- ❌ Delete button disabled (line 357-359 of team-detail-page.tsx)
- ❌ Role change shows "coming soon" toast (line 105-107)

---

## Implementation Steps

### 1. Backend: Add DELETE Team Endpoint
**File:** [backend/app/api/v1/teams.py](backend/app/api/v1/teams.py)

Add after line 131 (after `update_team`):
```python
@router.delete("/{team_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_team(
    team_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> None:
    """Delete a team (owner only)."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team not found")

    if team.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the team owner can delete the team")

    db.delete(team)
    db.commit()
```

### 2. Backend: Add GET Team Members Endpoint
**File:** [backend/app/api/v1/teams.py](backend/app/api/v1/teams.py)

Add before `add_team_member`:
```python
@router.get("/{team_id}/members", response_model=list[TeamMemberResponse])
async def list_team_members(
    team_id: int,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> list[TeamMember]:
    """List all members of a team."""
    # Verify team exists and user is member
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team not found")

    member = db.query(TeamMember).filter(
        TeamMember.team_id == team_id, TeamMember.user_id == current_user.id
    ).first()
    if not member:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member of this team")

    return db.query(TeamMember).filter(TeamMember.team_id == team_id).all()
```

### 3. Backend: Add Update Member Role Endpoint
**File:** [backend/app/api/v1/teams.py](backend/app/api/v1/teams.py)

Add `TeamMemberUpdate` to imports, then add endpoint:
```python
@router.put("/{team_id}/members/{user_id}", response_model=TeamMemberResponse)
async def update_team_member(
    team_id: int,
    user_id: int,
    member_in: TeamMemberUpdate,
    current_user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> TeamMember:
    """Update a team member's role (admin/owner only)."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team not found")

    # Check admin access
    current_member = db.query(TeamMember).filter(
        TeamMember.team_id == team_id, TeamMember.user_id == current_user.id
    ).first()
    if not current_member or (current_member.role != "admin" and team.owner_id != current_user.id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")

    # Cannot change owner's role
    if user_id == team.owner_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot change team owner's role")

    member = db.query(TeamMember).filter(
        TeamMember.team_id == team_id, TeamMember.user_id == user_id
    ).first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")

    member.role = member_in.role
    db.commit()
    db.refresh(member)
    return member
```

### 4. Backend: Add Schema Validation
**File:** [backend/app/schemas/team.py](backend/app/schemas/team.py)

Add enums and field constraints:
```python
from enum import Enum
from pydantic import Field

class TeamPlan(str, Enum):
    FREE = "free"
    PRO = "pro"
    ENTERPRISE = "enterprise"

class TeamRole(str, Enum):
    ADMIN = "admin"
    DEVELOPER = "developer"
    VIEWER = "viewer"

class TeamBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: str | None = Field(None, max_length=500)

class TeamUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = Field(None, max_length=500)
    plan: TeamPlan | None = None

class TeamMemberCreate(BaseModel):
    user_id: int
    role: TeamRole = TeamRole.DEVELOPER

class TeamMemberUpdate(BaseModel):
    role: TeamRole
```

### 5. Fix Schema Mismatch: Backend TeamMemberResponse
**File:** [backend/app/schemas/team.py](backend/app/schemas/team.py)

Add `team_id` to response and alias `created_at` as `joined_at`:
```python
class TeamMemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    team_id: int  # Add this
    user_id: int
    role: str
    created_at: datetime
    user: UserResponse | None = None

    @computed_field
    @property
    def joined_at(self) -> datetime:
        """Alias for created_at for frontend compatibility."""
        return self.created_at
```

### 6. Frontend: Enable Delete Team Functionality
**File:** [frontend/src/features/teams/pages/team-detail-page.tsx](frontend/src/features/teams/pages/team-detail-page.tsx)

- Import `useDeleteTeam` hook (add to line 39)
- Add delete handler with confirmation dialog
- Update lines 357-359 to enable the delete button

### 7. Frontend: Add Update Member Role Hook
**File:** [frontend/src/features/teams/hooks/use-teams.ts](frontend/src/features/teams/hooks/use-teams.ts)

Add new hook:
```typescript
export function useUpdateTeamMember(teamId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: number; role: string }) =>
      teamsApi.updateMember(teamId, userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team", teamId, "members"] });
    },
  });
}
```

**File:** [frontend/src/features/teams/api/teams-api.ts](frontend/src/features/teams/api/teams-api.ts)

Add API function:
```typescript
updateMember: (teamId: number, userId: number, role: string) =>
  apiClient.put(API_ENDPOINTS.TEAM_MEMBER(teamId, userId), { role }),
```

### 8. Frontend: Wire Up Role Change
**File:** [frontend/src/features/teams/pages/team-detail-page.tsx](frontend/src/features/teams/pages/team-detail-page.tsx)

Update `handleRoleChange` (lines 105-107) to use the new mutation.

### 9. Backend: Create Test Suite
**File:** [backend/tests/api/v1/test_teams.py](backend/tests/api/v1/test_teams.py) (new)

Test classes to create:
- `TestListTeams` - list teams, empty list, unauthenticated
- `TestCreateTeam` - success, validation errors (empty name, too long)
- `TestGetTeam` - success, not found, not member (403)
- `TestUpdateTeam` - as owner, as admin, as developer (403), invalid plan
- `TestDeleteTeam` - as owner, as admin (403), not found, cascade verification
- `TestAddTeamMember` - success, duplicate, invalid role, user not found
- `TestRemoveTeamMember` - success, remove owner (400), not found
- `TestUpdateTeamMember` - success, invalid role, owner role change (400)

---

## Files to Modify

| File | Action |
|------|--------|
| [backend/app/api/v1/teams.py](backend/app/api/v1/teams.py) | Add DELETE, GET members, PUT member endpoints |
| [backend/app/schemas/team.py](backend/app/schemas/team.py) | Add enums, validation, team_id, joined_at alias |
| [backend/tests/api/v1/test_teams.py](backend/tests/api/v1/test_teams.py) | Create new test file |
| [frontend/src/features/teams/pages/team-detail-page.tsx](frontend/src/features/teams/pages/team-detail-page.tsx) | Enable delete, wire role change |
| [frontend/src/features/teams/hooks/use-teams.ts](frontend/src/features/teams/hooks/use-teams.ts) | Add useUpdateTeamMember |
| [frontend/src/features/teams/api/teams-api.ts](frontend/src/features/teams/api/teams-api.ts) | Add updateMember function |

---

## Verification

1. **Backend tests:** `cd backend && pytest tests/api/v1/test_teams.py -v`
2. **Full backend tests:** `cd backend && pytest`
3. **Frontend tests:** `cd frontend && npm test`
4. **Manual testing:**
   - Create a team → verify it appears in list
   - Update team name → verify change persists
   - Add a member → verify they appear in members list
   - Change member role → verify role updates
   - Remove a member → verify they disappear
   - Delete team → verify redirect and team is gone
