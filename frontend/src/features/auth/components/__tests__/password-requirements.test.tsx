import { render, screen } from "@testing-library/react";
import { PasswordRequirements } from "../password-requirements";

describe("PasswordRequirements", () => {
  describe("Minimum length requirement", () => {
    it("shows minimum length requirement as unfulfilled for empty password", () => {
      render(<PasswordRequirements password="" />);
      
      expect(screen.getByText("At least 8 characters")).toHaveClass("text-destructive");
    });

    it("shows minimum length requirement as unfulfilled for short password", () => {
      render(<PasswordRequirements password="Pass1!" />);
      
      expect(screen.getByText("At least 8 characters")).toHaveClass("text-destructive");
    });

    it("shows minimum length requirement as fulfilled for valid length", () => {
      render(<PasswordRequirements password="Password1!" />);
      
      expect(screen.getByText("At least 8 characters")).toHaveClass("text-primary");
    });
  });

  describe("Uppercase letter requirement", () => {
    it("shows uppercase requirement as unfulfilled when missing", () => {
      render(<PasswordRequirements password="password123!" />);
      
      expect(screen.getByText("At least one uppercase letter (A-Z)")).toHaveClass("text-destructive");
    });

    it("shows uppercase requirement as fulfilled when present", () => {
      render(<PasswordRequirements password="Password123!" />);
      
      expect(screen.getByText("At least one uppercase letter (A-Z)")).toHaveClass("text-primary");
    });
  });

  describe("Lowercase letter requirement", () => {
    it("shows lowercase requirement as unfulfilled when missing", () => {
      render(<PasswordRequirements password="PASSWORD123!" />);
      
      expect(screen.getByText("At least one lowercase letter (a-z)")).toHaveClass("text-destructive");
    });

    it("shows lowercase requirement as fulfilled when present", () => {
      render(<PasswordRequirements password="Password123!" />);
      
      expect(screen.getByText("At least one lowercase letter (a-z)")).toHaveClass("text-primary");
    });
  });

  describe("Number requirement", () => {
    it("shows number requirement as unfulfilled when missing", () => {
      render(<PasswordRequirements password="Password!" />);
      
      expect(screen.getByText("At least one number (0-9)")).toHaveClass("text-destructive");
    });

    it("shows number requirement as fulfilled when present", () => {
      render(<PasswordRequirements password="Password1!" />);
      
      expect(screen.getByText("At least one number (0-9)")).toHaveClass("text-primary");
    });
  });

  describe("Special character requirement", () => {
    it("shows special character requirement as unfulfilled when missing", () => {
      render(<PasswordRequirements password="Password123" />);
      
      expect(screen.getByText("At least one special character (!@#$%^&*-_+=)")).toHaveClass("text-destructive");
    });

    it("shows special character requirement as fulfilled when present", () => {
      render(<PasswordRequirements password="Password123!" />);
      
      expect(screen.getByText("At least one special character (!@#$%^&*-_+=)")).toHaveClass("text-primary");
    });
  });

  describe("All requirements", () => {
    it("shows all requirements as unfulfilled for empty password", () => {
      render(<PasswordRequirements password="" />);
      
      const destructiveElements = screen.getAllByText(/At least/);
      expect(destructiveElements.length).toBe(5);
      destructiveElements.forEach(el => {
        expect(el).toHaveClass("text-destructive");
      });
    });

    it("shows all requirements as fulfilled for valid password", () => {
      render(<PasswordRequirements password="ValidPass123!" />);
      
      expect(screen.getByText("At least 8 characters")).toHaveClass("text-primary");
      expect(screen.getByText("At least one uppercase letter (A-Z)")).toHaveClass("text-primary");
      expect(screen.getByText("At least one lowercase letter (a-z)")).toHaveClass("text-primary");
      expect(screen.getByText("At least one number (0-9)")).toHaveClass("text-primary");
      expect(screen.getByText("At least one special character (!@#$%^&*-_+=)")).toHaveClass("text-primary");
    });

    it("shows mixed fulfilled and unfulfilled requirements", () => {
      render(<PasswordRequirements password="password" />);
      
      // Fulfilled: length (8 chars), lowercase
      expect(screen.getByText("At least 8 characters")).toHaveClass("text-primary");
      expect(screen.getByText("At least one lowercase letter (a-z)")).toHaveClass("text-primary");
      
      // Unfulfilled: uppercase, number, special
      expect(screen.getByText("At least one uppercase letter (A-Z)")).toHaveClass("text-destructive");
      expect(screen.getByText("At least one number (0-9)")).toHaveClass("text-destructive");
      expect(screen.getByText("At least one special character (!@#$%^&*-_+=)")).toHaveClass("text-destructive");
    });
  });

  describe("Visual indicators", () => {
    it("displays X icon for unfulfilled requirements", () => {
      const { container } = render(<PasswordRequirements password="" />);
      
      const xIcons = container.querySelectorAll("svg");
      // NOTE: All 5 requirements unfulfilled = 5 X icons
      expect(xIcons.length).toBe(5);
    });

    it("displays Check icon for fulfilled requirements", () => {
      const { container } = render(<PasswordRequirements password="ValidPass123!" />);
      
      const checkIcons = container.querySelectorAll("svg");
      // NOTE: All 5 requirements fulfilled = 5 Check icons
      expect(checkIcons.length).toBe(5);
    });
  });
});
