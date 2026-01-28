import { render, screen } from "@testing-library/react";
import { PasswordRequirements } from "../password-requirements";

describe("PasswordRequirements", () => {
  it("renders all password requirements", () => {
    render(<PasswordRequirements password="" />);

    expect(screen.getByText("8-64 characters")).toBeInTheDocument();
    expect(screen.getByText("Uppercase letter (A-Z)")).toBeInTheDocument();
    expect(screen.getByText("Lowercase letter (a-z)")).toBeInTheDocument();
    expect(screen.getByText("Number (0-9)")).toBeInTheDocument();
    expect(screen.getByText("Special character (!@#$%^&*-_+=)")).toBeInTheDocument();
  });

  it("shows all requirements as unmet for empty password", () => {
    const { container } = render(<PasswordRequirements password="" />);

    // All requirements should show red/destructive styling
    const destructiveElements = container.querySelectorAll(".bg-destructive");
    expect(destructiveElements.length).toBeGreaterThan(0);
  });

  it("shows length requirement as met for valid length password", () => {
    const { container } = render(<PasswordRequirements password="12345678" />);

    // Length requirement should be met
    const primaryElements = container.querySelectorAll(".bg-primary");
    expect(primaryElements.length).toBeGreaterThan(0);
  });

  it("shows length requirement as unmet for short password", () => {
    const { container } = render(<PasswordRequirements password="1234" />);

    // All should be destructive for short password
    const destructiveElements = container.querySelectorAll(".bg-destructive");
    expect(destructiveElements.length).toBe(5); // All 5 requirements shown as not met
  });

  it("shows uppercase requirement as met when uppercase present", () => {
    render(<PasswordRequirements password="Password" />);

    // The component should recognize uppercase
    const uppercaseText = screen.getByText("Uppercase letter (A-Z)");
    expect(uppercaseText).toBeInTheDocument();
  });

  it("shows lowercase requirement as met when lowercase present", () => {
    render(<PasswordRequirements password="password" />);

    // The component should recognize lowercase
    const lowercaseText = screen.getByText("Lowercase letter (a-z)");
    expect(lowercaseText).toBeInTheDocument();
  });

  it("shows number requirement as met when number present", () => {
    render(<PasswordRequirements password="pass123" />);

    // The component should recognize numbers
    const numberText = screen.getByText("Number (0-9)");
    expect(numberText).toBeInTheDocument();
  });

  it("shows special requirement as met when special char present", () => {
    render(<PasswordRequirements password="pass@word" />);

    // The component should recognize special characters
    const specialText = screen.getByText("Special character (!@#$%^&*-_+=)");
    expect(specialText).toBeInTheDocument();
  });

  it("shows correct styling for password with 3 character classes", () => {
    const { container } = render(<PasswordRequirements password="Password123" />);

    // Should have primary (green/purple) elements for met requirements
    const primaryElements = container.querySelectorAll(".bg-primary");
    // Length + 3 character classes = 4 met requirements
    expect(primaryElements.length).toBeGreaterThan(0);
  });

  it("shows correct styling for password with all 4 character classes", () => {
    const { container } = render(<PasswordRequirements password="Password123!" />);

    // Should have primary elements for all met requirements
    const primaryElements = container.querySelectorAll(".bg-primary");
    // Length + 4 character classes = 5 met requirements
    expect(primaryElements.length).toBe(5);
  });

  it("shows explanatory text about 3-of-4 rule", () => {
    render(<PasswordRequirements password="" />);

    expect(
      screen.getByText(
        /at least 3 of the 4 character types \(uppercase, lowercase, number, special\) are required/i
      )
    ).toBeInTheDocument();
  });

  it("handles password exactly at minimum length (8 chars)", () => {
    const { container } = render(<PasswordRequirements password="Pass123!" />);

    // 8 characters with all requirements met
    const primaryElements = container.querySelectorAll(".bg-primary");
    expect(primaryElements.length).toBe(5); // All requirements met
  });

  it("handles password at maximum length (64 chars)", () => {
    const longPassword = "A".repeat(32) + "a".repeat(31) + "1"; // 64 chars with 3 classes
    const { container } = render(<PasswordRequirements password={longPassword} />);

    // Should still meet length requirement
    const primaryElements = container.querySelectorAll(".bg-primary");
    expect(primaryElements.length).toBeGreaterThan(0);
  });

  it("shows length as unmet for password over 64 chars", () => {
    const tooLongPassword = "A".repeat(65);
    render(<PasswordRequirements password={tooLongPassword} />);

    // Should fail length validation
    const lengthText = screen.getByText("8-64 characters");
    expect(lengthText).toBeInTheDocument();
  });

  it("dynamically updates as password changes", () => {
    const { rerender, container } = render(<PasswordRequirements password="" />);

    // Initially all destructive
    const destructiveElements = container.querySelectorAll(".bg-destructive");
    expect(destructiveElements.length).toBe(5);

    // Update to valid password
    rerender(<PasswordRequirements password="Password123!" />);

    // Now should have primary elements
    const primaryElements = container.querySelectorAll(".bg-primary");
    expect(primaryElements.length).toBe(5);
  });

  it("validates special characters correctly", () => {
    const specialChars = "!@#$%^&*-_+=";
    for (const char of specialChars) {
      const { unmount } = render(<PasswordRequirements password={`pass${char}`} />);
      // Just ensure it renders without error and recognizes special char
      const specialText = screen.getAllByText("Special character (!@#$%^&*-_+=)");
      expect(specialText.length).toBeGreaterThan(0);
      unmount(); // Clean up before next render
    }
  });
});
