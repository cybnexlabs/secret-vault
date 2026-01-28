import { Check, X } from "lucide-react";
import { validatePasswordRequirements } from "@/features/shared/schemas/password";
import { cn } from "@/lib/utils";

interface PasswordRequirementsProps {
  password: string;
  className?: string;
}

/**
 * Displays password requirements with real-time validation feedback.
 * Requirements are shown in red when unfulfilled and purple when met.
 */
export function PasswordRequirements({ password, className }: PasswordRequirementsProps) {
  const requirements = validatePasswordRequirements(password);

  const requirementItems = [
    {
      met: requirements.hasMinLength,
      label: "At least 8 characters",
    },
    {
      met: requirements.hasUpperCase,
      label: "At least one uppercase letter (A-Z)",
    },
    {
      met: requirements.hasLowerCase,
      label: "At least one lowercase letter (a-z)",
    },
    {
      met: requirements.hasNumber,
      label: "At least one number (0-9)",
    },
    {
      met: requirements.hasSpecialChar,
      label: "At least one special character (!@#$%^&*-_+=)",
    },
  ];

  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-sm font-medium text-muted-foreground">Password must contain:</p>
      <ul className="space-y-1.5">
        {requirementItems.map((item, index) => (
          <li
            key={index}
            className={cn(
              "flex items-center gap-2 text-sm transition-colors",
              item.met ? "text-primary" : "text-destructive"
            )}
          >
            {item.met ? (
              <Check className="h-4 w-4 flex-shrink-0" />
            ) : (
              <X className="h-4 w-4 flex-shrink-0" />
            )}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
