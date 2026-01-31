import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { TeamSwitcher } from "../team-switcher";
import { useTeamStore } from "@/features/teams/stores/team-store";
import { useTeams } from "@/features/teams/hooks/use-teams";
import { teamsApi } from "@/features/teams/api/teams-api";

// Mock dependencies
jest.mock("@/features/teams/stores/team-store");
jest.mock("@/features/teams/hooks/use-teams");
jest.mock("@/features/teams/api/teams-api");

describe("TeamSwitcher", () => {
  const mockTeams = [
    { id: 1, name: "Team Alpha", created_at: "2024-01-01", updated_at: "2024-01-01" },
    { id: 2, name: "Team Beta", created_at: "2024-01-02", updated_at: "2024-01-02" },
    { id: 3, name: "Team Gamma", created_at: "2024-01-03", updated_at: "2024-01-03" },
  ];

  const mockCurrentTeam = mockTeams[0];
  const mockSetCurrentTeam = jest.fn();

  beforeEach(() => {
    (useTeamStore as unknown as jest.Mock).mockReturnValue({
      currentTeam: mockCurrentTeam,
      setCurrentTeam: mockSetCurrentTeam,
    });

    (useTeams as jest.Mock).mockReturnValue({
      data: { data: mockTeams },
      isLoading: false,
      error: null,
    });

    (teamsApi.get as jest.Mock).mockResolvedValue(mockCurrentTeam);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should render the team switcher with current team name", () => {
    render(<TeamSwitcher />);

    expect(screen.getByText("Team Alpha")).toBeInTheDocument();
  });

  it('should display "Select Team" when no current team', () => {
    (useTeamStore as unknown as jest.Mock).mockReturnValue({
      currentTeam: null,
      setCurrentTeam: mockSetCurrentTeam,
    });

    render(<TeamSwitcher />);

    expect(screen.getByText("Select Team")).toBeInTheDocument();
  });

  it("should render collapsed mode correctly", () => {
    render(<TeamSwitcher collapsed={true} />);

    // Text should not be visible in collapsed mode
    expect(screen.queryByText("Team Alpha")).not.toBeInTheDocument();

    // Button should have appropriate classes
    const button = screen.getByRole("button");
    expect(button).toHaveClass("w-10", "px-0");
  });

  it("should display dropdown menu when clicked", async () => {
    const user = userEvent.setup();
    render(<TeamSwitcher />);

    const button = screen.getByRole("button");
    await user.click(button);

    // All teams should be visible in the dropdown
    await waitFor(() => {
      const alphaElements = screen.getAllByText("Team Alpha");
      expect(alphaElements.length).toBeGreaterThan(0);
      expect(screen.getByText("Team Beta")).toBeInTheDocument();
      expect(screen.getByText("Team Gamma")).toBeInTheDocument();
    });
  });

  it("should handle team selection", async () => {
    const user = userEvent.setup();
    const mockTeamBeta = mockTeams[1];

    (teamsApi.get as jest.Mock).mockResolvedValue(mockTeamBeta);

    render(<TeamSwitcher />);

    const button = screen.getByRole("button");
    await user.click(button);

    // Click on Team Beta
    const teamBetaOption = screen.getAllByText("Team Beta")[0];
    await user.click(teamBetaOption);

    await waitFor(() => {
      expect(teamsApi.get).toHaveBeenCalledWith(2);
      expect(mockSetCurrentTeam).toHaveBeenCalledWith(mockTeamBeta);
    });
  });

  it('should display "No teams available" when teams list is empty', async () => {
    (useTeams as jest.Mock).mockReturnValue({
      data: { data: [] },
      isLoading: false,
      error: null,
    });

    const user = userEvent.setup();
    render(<TeamSwitcher />);

    const button = screen.getByRole("button");
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByText("No teams available")).toBeInTheDocument();
    });
  });

  it("should handle undefined teams data gracefully", async () => {
    (useTeams as jest.Mock).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: null,
    });

    const user = userEvent.setup();
    render(<TeamSwitcher />);

    const button = screen.getByRole("button");
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByText("No teams available")).toBeInTheDocument();
    });
  });

  it("should call teamsApi.get with correct team ID when switching teams", async () => {
    const user = userEvent.setup();
    const mockTeamGamma = mockTeams[2];

    (teamsApi.get as jest.Mock).mockResolvedValue(mockTeamGamma);

    render(<TeamSwitcher />);

    const button = screen.getByRole("button");
    await user.click(button);

    const teamGammaOption = screen.getAllByText("Team Gamma")[0];
    await user.click(teamGammaOption);

    await waitFor(() => {
      expect(teamsApi.get).toHaveBeenCalledWith(3);
      expect(teamsApi.get).toHaveBeenCalledTimes(1);
    });
  });

  it("should render correct icon", () => {
    render(<TeamSwitcher />);

    // Check for the ChevronsUpDown icon by role
    const button = screen.getByRole("button");
    const icon = button.querySelector("svg");

    expect(icon).toBeInTheDocument();
  });
});
