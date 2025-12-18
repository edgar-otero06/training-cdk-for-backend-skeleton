import { z } from 'zod';

export const SendTrainingEventSchema = z.object({
  eventType: z.string().min(1, { message: 'eventType is required' }),
  datetime: z.string().datetime({ message: 'Invalid datetime. Must be ISO date string' }),
  timestamp: z.number().int().positive({ message: 'timestamp must be a positive integer' }),
});

export type SendTrainingEventDTO = z.infer<typeof SendTrainingEventSchema>;

