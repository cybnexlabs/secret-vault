import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { ThemeToggle } from "../theme-toggle";
import { useUIStore } from "@/features/ui/stores/ui-store";

// Mock the UI store
jest.mock("@/features/ui/stores/ui-store");

describe("ThemeToggle", () => {
  let mockSetTheme: jest.Mock;
  let mockTheme: "light" | "dark" | "system";

  beforeEach(() => {
    mockSetTheme = jest.fn();
    mockTheme = "light";

    (useUIStore as unknown as jest.Mock).mockImplementation(() => ({
      theme: mockTheme,
      setTheme: mockSetTheme,
    }));

    // Mock document.documentElement
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: jest.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should render the theme toggle button", () => {
    render(<ThemeToggle />);

    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();
    expect(screen.getByText("Toggle theme")).toBeInTheDocument();
  });

  it("should toggle from light to dark theme when clicked", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    const button = screen.getByRole("button");
    await user.click(button);

    expect(mockSetTheme).toHaveBeenCalledWith("dark");
  });

  it("should toggle from dark to light theme when clicked", async () => {
    mockTheme = "dark";
    (useUIStore as unknown as jest.Mock).mockImplementation(() => ({
      theme: mockTheme,
      setTheme: mockSetTheme,
    }));

    const user = userEvent.setup();
    render(<ThemeToggle />);

    const button = screen.getByRole("button");
    await user.click(button);

    expect(mockSetTheme).toHaveBeenCalledWith("light");
  });

  it("should apply light theme class to document root", () => {
    mockTheme = "light";
    (useUIStore as unknown as jest.Mock).mockImplementation(() => ({
      theme: mockTheme,
      setTheme: mockSetTheme,
    }));

    const mockClassList = {
      remove: jest.fn(),
      add: jest.fn(),
    };

    Object.defineProperty(document.documentElement, "classList", {
      value: mockClassList,
      writable: true,
    });

    render(<ThemeToggle />);

    expect(mockClassList.remove).toHaveBeenCalledWith("light", "dark");
    expect(mockClassList.add).toHaveBeenCalledWith("light");
  });

  it("should apply dark theme class to document root", () => {
    mockTheme = "dark";
    (useUIStore as unknown as jest.Mock).mockImplementation(() => ({
      theme: mockTheme,
      setTheme: mockSetTheme,
    }));

    const mockClassList = {
      remove: jest.fn(),
      add: jest.fn(),
    };

    Object.defineProperty(document.documentElement, "classList", {
      value: mockClassList,
      writable: true,
    });

    render(<ThemeToggle />);

    expect(mockClassList.remove).toHaveBeenCalledWith("light", "dark");
    expect(mockClassList.add).toHaveBeenCalledWith("dark");
  });

  it("should apply system theme based on prefers-color-scheme", () => {
    mockTheme = "system";
    (useUIStore as unknown as jest.Mock).mockImplementation(() => ({
      theme: mockTheme,
      setTheme: mockSetTheme,
    }));

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: jest.fn().mockImplementation((query) => ({
        matches: query === "(prefers-color-scheme: dark)",
        media: query,
        onchange: null,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });

    const mockClassList = {
      remove: jest.fn(),
      add: jest.fn(),
    };

    Object.defineProperty(document.documentElement, "classList", {
      value: mockClassList,
      writable: true,
    });

    render(<ThemeToggle />);

    expect(mockClassList.remove).toHaveBeenCalledWith("light", "dark");
    expect(mockClassList.add).toHaveBeenCalledWith("dark");
  });

  it("should apply light system theme when prefers-color-scheme is light", () => {
    mockTheme = "system";
    (useUIStore as unknown as jest.Mock).mockImplementation(() => ({
      theme: mockTheme,
      setTheme: mockSetTheme,
    }));

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: jest.fn().mockImplementation(() => ({
        matches: false,
        media: "(prefers-color-scheme: dark)",
        onchange: null,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });

    const mockClassList = {
      remove: jest.fn(),
      add: jest.fn(),
    };

    Object.defineProperty(document.documentElement, "classList", {
      value: mockClassList,
      writable: true,
    });

    render(<ThemeToggle />);

    expect(mockClassList.remove).toHaveBeenCalledWith("light", "dark");
    expect(mockClassList.add).toHaveBeenCalledWith("light");
  });
});
