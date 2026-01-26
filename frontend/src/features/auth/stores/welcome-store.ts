import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WelcomeState {
  hasSeenWelcome: boolean;
  markWelcomeAsSeen: () => void;
}

export const useWelcomeStore = create<WelcomeState>()(
  persist(
    (set) => ({
      hasSeenWelcome: false,
      markWelcomeAsSeen: () => set({ hasSeenWelcome: true }),
    }),
    {
      name: "welcome-storage",
    }
  )
);
