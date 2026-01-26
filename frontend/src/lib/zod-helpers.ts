import { z } from "zod";

/**
 * Email validation helper to replace deprecated .email()
 */
export const emailSchema = () => z.string().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email");
