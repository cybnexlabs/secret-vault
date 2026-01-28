import { useQuery } from "@tanstack/react-query";
import { usersApi } from "../api/users-api";
import { useDebounce } from "@/lib/hooks/use-debounce";

export function useUsernameAvailability(username: string | undefined) {
  // Debounce username to avoid too many API calls
  const debouncedUsername = useDebounce(username, 500);

  return useQuery({
    queryKey: ["username-availability", debouncedUsername],
    queryFn: async () => {
      if (!debouncedUsername || debouncedUsername.trim().length < 3) {
        return { available: true }; // Don't check if too short
      }
      const response = await usersApi.checkUsernameAvailability(debouncedUsername);
      return response.data;
    },
    enabled: !!debouncedUsername && debouncedUsername.trim().length >= 3,
    staleTime: 30000, // Cache for 30 seconds
  });
}
