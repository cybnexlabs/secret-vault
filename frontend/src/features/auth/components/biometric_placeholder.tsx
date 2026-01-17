import { Fingerprint } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function BiometricPlaceholder() {
  return (
    <Card className="border-dashed">
      <CardContent className="text-muted-foreground flex flex-col items-center justify-center p-6 text-center">
        <Fingerprint className="mx-auto mb-4 h-12 w-12" />
        <p className="text-sm">Biometric authentication coming soon</p>
      </CardContent>
    </Card>
  );
}
