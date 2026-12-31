import { z } from "zod";

export const generateTTSValidator = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Text is required")
    .max(5000, "Text must not exceed 5000 characters")
    .refine(value => !/\p{Surrogate}/u.test(value) && Array.from(value).every(char =>
      char.charCodeAt(0) >= 32 || ["\n", "\t", "\r"].includes(char)), "Invalid text characters"),

  language: z
    .string()
    .trim()
    .min(2, "Language is required")
    .max(20),

  voice: z
    .string()
    .trim()
    .min(1, "Voice is required")
    .max(100),

  rate: z
    .number()
    .min(0.5, "Rate must be at least 0.5")
    .max(2, "Rate must not exceed 2"),

  pitch: z
    .number()
    .min(0.5, "Pitch must be at least 0.5")
    .max(2, "Pitch must not exceed 2"),

  volume: z
    .number()
    .min(0, "Volume cannot be negative")
    .max(1, "Volume must not exceed 1"),
});

export type GenerateTTSInput = z.infer<typeof generateTTSValidator>;
