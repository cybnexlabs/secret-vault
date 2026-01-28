import { render, screen } from "@testing-library/react";
import { PasswordRequirements } from "../password-requirements";

describe("PasswordRequirements", () => {
  describe("Component rendering", () => {
    it("renders all password requirements", () => {
      render(<PasswordRequirements password="" />);
      
      expect(screen.getByText("Password must contain:")).toBeInTheDocument();
      expect(screen.getByText("At least 8 characters")).toBeInTheDocument();
      expect(screen.getByText("At least one uppercase letter (A-Z)")).toBeInTheDocument();
      expect(screen.getByText("At least one lowercase letter (a-z)")).toBeInTheDocument();
      expect(screen.getByText("At least one number (0-9)")).toBeInTheDocument();
      expect(screen.getByText("At least one special character (!@#$%^&*-_+=)")).toBeInTheDocument();
    });

    it("renders with custom className", () => {
      const { container } = render(<PasswordRequirements password="" className="custom-class" />);
      
      expect(container.querySelector(".custom-class")).toBeInTheDocument();
    });
  });

  describe("Minimum length requirement", () => {
    it("shows minimum length requirement as unfulfilled for empty password", () => {
      const { container } = render(<PasswordRequirements password="" />);
      
      const listItem = screen.getByText("At least 8 characters").closest("li");
      expect(listItem).toHaveClass("text-destructive");
    });

    it("shows minimum length requirement as unfulfilled for short password", () => {
      const { container } = render(<PasswordRequirements password="Pass1!" />);
      
      const listItem = screen.getByText("At least 8 characters").closest("li");
      expect(listItem).toHaveClass("text-destructive");
    });

    it("shows minimum length requirement as fulfilled for valid length", () => {
      const { container } = render(<PasswordRequirements password="Password1!" />);
      
      const listItem = screen.getByText("At least 8 characters").closest("li");
      expect(listItem).toHaveClass("text-primary");
    });
  });

  describe("Uppercase letter requirement", () => {
    it("shows uppercase requirement as unfulfilled when missing", () => {
      render(<PasswordRequirements password="password123!" />);
      
      const listItem = screen.getByText("At least one uppercase letter (A-Z)").closest("li");
      expect(listItem).toHaveClass("text-destructive");
    });

    it("shows uppercase requirement as fulfilled when present", () => {
      render(<PasswordRequirements password="Password123!" />);
      
      const listItem = screen.getByText("At least one uppercase letter (A-Z)").closest("li");
      expect(listItem).toHaveClass("text-primary");
    });
  });

  describe("Lowercase letter requirement", () => {
    it("shows lowercase requirement as unfulfilled when missing", () => {
      render(<PasswordRequirements password="PASSWORD123!" />);
      
      const listItem = screen.getByText("At least one lowercase letter (a-z)").closest("li");
      expect(listItem).toHaveClass("text-destructive");
    });

    it("shows lowercase requirement as fulfilled when present", () => {
      render(<PasswordRequirements password="Password123!" />);
      
      const listItem = screen.getByText("At least one lowercase letter (a-z)").closest("li");
      expect(listItem).toHaveClass("text-primary");
    });
  });

  describe("Number requirement", () => {
    it("shows number requirement as unfulfilled when missing", () => {
      render(<PasswordRequirements password="Password!" />);
      
      const listItem = screen.getByText("At least one number (0-9)").closest("li");
      expect(listItem).toHaveClass("text-destructive");
    });

    it("shows number requirement as fulfilled when present", () => {
      render(<PasswordRequirements password="Password1!" />);
      
      const listItem = screen.getByText("At least one number (0-9)").closest("li");
      expect(listItem).toHaveClass("text-primary");
    });
  });

  describe("Special character requirement", () => {
    it("shows special character requirement as unfulfilled when missing", () => {
      render(<PasswordRequirements password="Password123" />);
      
      const listItem = screen.getByText("At least one special character (!@#$%^&*-_+=)").closest("li");
      expect(listItem).toHaveClass("text-destructive");
    });

    it("shows special character requirement as fulfilled when present", () => {
      render(<PasswordRequirements password="Password123!" />);
      
      const listItem = screen.getByText("At least one special character (!@#$%^&*-_+=)").closest("li");
      expect(listItem).toHaveClass("text-primary");
    });
  });

  describe("Dynamic validation", () => {
    it("updates validation state as password changes", () => {
      const { rerender } = render(<PasswordRequirements password="" />);
      
      // Initially all unfulfilled
      let listItem = screen.getByText("At least 8 characters").closest("li");
      expect(listItem).toHaveClass("text-destructive");
      
      // After adding a valid password
      rerender(<PasswordRequirements password="ValidPass123!" />);
      
      listItem = screen.getByText("At least 8 characters").closest("li");
      expect(listItem).toHaveClass("text-primary");
    });

    it("shows mixed fulfilled and unfulfilled requirements", () => {
      render(<PasswordRequirements password="password" />);
      
      // Fulfilled: length (8 chars), lowercase
      expect(screen.getByText("At least 8 characters").closest("li")).toHaveClass("text-primary");
      expect(screen.getByText("At least one lowercase letter (a-z)").closest("li")).toHaveClass("text-primary");
      
      // Unfulfilled: uppercase, number, special
      expect(screen.getByText("At least one uppercase letter (A-Z)").closest("li")).toHaveClass("text-destructive");
      expect(screen.getByText("At least one number (0-9)").closest("li")).toHaveClass("text-destructive");
      expect(screen.getByText("At least one special character (!@#$%^&*-_+=)").closest("li")).toHaveClass("text-destructive");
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
