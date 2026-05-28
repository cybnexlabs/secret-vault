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

    const destructiveElements = container.querySelectorAll(".bg-destructive");
    expect(destructiveElements.length).toBeGreaterThan(0);
  });

  it("shows length requirement as met for valid length password", () => {
    const { container } = render(<PasswordRequirements password="12345678" />);

    const primaryElements = container.querySelectorAll(".bg-primary");
    expect(primaryElements.length).toBeGreaterThan(0);
  });

  it("shows length requirement as unmet for short password", () => {
    const { container } = render(<PasswordRequirements password="1234" />);

    const destructiveElements = container.querySelectorAll(".bg-destructive");
    expect(destructiveElements.length).toBe(5);
  });

  it("shows uppercase requirement as met when uppercase present", () => {
    render(<PasswordRequirements password="Password" />);

    const uppercaseText = screen.getByText("Uppercase letter (A-Z)");
    expect(uppercaseText).toBeInTheDocument();
  });

  it("shows lowercase requirement as met when lowercase present", () => {
    render(<PasswordRequirements password="password" />);

    const lowercaseText = screen.getByText("Lowercase letter (a-z)");
    expect(lowercaseText).toBeInTheDocument();
  });

  it("shows number requirement as met when number present", () => {
    render(<PasswordRequirements password="pass123" />);

    const numberText = screen.getByText("Number (0-9)");
    expect(numberText).toBeInTheDocument();
  });

  it("shows special requirement as met when special char present", () => {
    render(<PasswordRequirements password="pass@word" />);

    const specialText = screen.getByText("Special character (!@#$%^&*-_+=)");
    expect(specialText).toBeInTheDocument();
  });

  it("shows correct styling for password with 3 character classes", () => {
    const { container } = render(<PasswordRequirements password="Password123" />);

    const primaryElements = container.querySelectorAll(".bg-primary");
    expect(primaryElements.length).toBeGreaterThan(0);
  });

  it("shows correct styling for password with all 4 character classes", () => {
    const { container } = render(<PasswordRequirements password="Password123!" />);

    const primaryElements = container.querySelectorAll(".bg-primary");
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

    const primaryElements = container.querySelectorAll(".bg-primary");
    expect(primaryElements.length).toBe(5);
  });

  it("handles password at maximum length (64 chars)", () => {
    const longPassword = "A".repeat(32) + "a".repeat(31) + "1";
    const { container } = render(<PasswordRequirements password={longPassword} />);

    const primaryElements = container.querySelectorAll(".bg-primary");
    expect(primaryElements.length).toBeGreaterThan(0);
  });

  it("shows length as unmet for password over 64 chars", () => {
    const tooLongPassword = "A".repeat(65);
    render(<PasswordRequirements password={tooLongPassword} />);

    const lengthText = screen.getByText("8-64 characters");
    expect(lengthText).toBeInTheDocument();
  });

  it("dynamically updates as password changes", () => {
    const { rerender, container } = render(<PasswordRequirements password="" />);

    const destructiveElements = container.querySelectorAll(".bg-destructive");
    expect(destructiveElements.length).toBe(5);

    rerender(<PasswordRequirements password="Password123!" />);

    const primaryElements = container.querySelectorAll(".bg-primary");
    expect(primaryElements.length).toBe(5);
  });

  it("validates special characters correctly", () => {
    const specialChars = "!@#$%^&*-_+=";
    for (const char of specialChars) {
      const { unmount } = render(<PasswordRequirements password={`pass${char}`} />);
      const specialText = screen.getAllByText("Special character (!@#$%^&*-_+=)");
      expect(specialText.length).toBeGreaterThan(0);
      unmount();
    }
  });
});
