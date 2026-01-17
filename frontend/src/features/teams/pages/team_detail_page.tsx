import { useParams } from "react-router-dom";

export function TeamDetailPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Team Details</h1>
      <p className="text-muted-foreground">Team ID: {id}</p>
      {/* TODO: Implement team detail view with members management */}
    </div>
  );
}
