import { useParams } from "react-router-dom";

export function SecretDetailPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Secret Details</h1>
      <p className="text-muted-foreground">Secret ID: {id}</p>
      {/* TODO: Implement secret detail view with decrypt and rotate actions */}
    </div>
  );
}
