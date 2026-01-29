import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface PasswordRequirement {
  id: string;
  label: string;
  test: (password: string) => boolean;
}

const requirements: PasswordRequirement[] = [
  {
    id: "length",
    label: "8-64 characters",
    test: (password) => password.length >= 8 && password.length <= 64,
  },
  {
    id: "uppercase",
    label: "Uppercase letter (A-Z)",
    test: (password) => /[A-Z]/.test(password),
  },
  {
    id: "lowercase",
    label: "Lowercase letter (a-z)",
    test: (password) => /[a-z]/.test(password),
  },
  {
    id: "number",
    label: "Number (0-9)",
    test: (password) => /\d/.test(password),
  },
  {
    id: "special",
    label: "Special character (!@#$%^&*-_+=)",
    test: (password) => /[!@#$%^&*\-_+=]/.test(password),
  },
];

interface PasswordRequirementsProps {
  password: string;
}

export function PasswordRequirements({ password }: PasswordRequirementsProps) {
  const results = requirements.map((req) => ({
    ...req,
    met: req.test(password),
  }));

  // Calculate how many character class requirements are met (excluding length)
  const characterClassesMet = results.slice(1).filter((r) => r.met).length;
  const needsThreeOfFour = characterClassesMet >= 3;

  return (
    <div className="space-y-2" role="group" aria-label="Password requirements">
      <p className="text-muted-foreground text-sm font-medium">Password must contain:</p>
      <div className="space-y-1.5">
        {results.map((result, index) => {
          // For length, it's always a hard requirement
          const isRequired = index === 0;
          // For character classes, we need at least 3 of 4
          const isMet = isRequired ? result.met : result.met && needsThreeOfFour;
          const showAsOptional = !isRequired && !result.met && needsThreeOfFour;

          return (
            <div key={result.id} className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-4 w-4 items-center justify-center rounded-full transition-colors",
                  isMet || showAsOptional
                    ? "bg-primary text-primary-foreground"
                    : "bg-destructive text-destructive-foreground"
                )}
                aria-hidden="true"
              >
                {isMet || showAsOptional ? (
                  <Check className="h-3 w-3" strokeWidth={3} />
                ) : (
                  <X className="h-3 w-3" strokeWidth={3} />
                )}
              </div>
              <span
                className={cn(
                  "text-sm transition-colors",
                  isMet || showAsOptional ? "text-primary" : "text-destructive"
                )}
                role="status"
                aria-label={`${result.label}: ${isMet || showAsOptional ? "met" : "not met"}`}
              >
                {result.label}
                {!isRequired && !result.met && characterClassesMet < 3 && (
                  <span className="text-muted-foreground ml-1">(optional)</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-muted-foreground text-xs">
        * At least 3 of the 4 character types (uppercase, lowercase, number, special) are required
      </p>
    </div>
  );
}
