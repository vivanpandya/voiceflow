import { z } from "zod";

export const getVoicesValidator = z.object({
  language: z
    .string()
    .trim()
    .min(2)
    .max(20)
    .optional(),
});

export type GetVoicesInput = z.infer<typeof getVoicesValidator>;