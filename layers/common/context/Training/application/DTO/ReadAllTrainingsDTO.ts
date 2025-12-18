import { z } from "zod";

export const ReadAllTrainingsSchema = z.object({
    idCompany: z.string()
});

export type ReadAllTrainingsDTO = z.infer<typeof ReadAllTrainingsSchema>;

