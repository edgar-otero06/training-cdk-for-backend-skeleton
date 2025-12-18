import { z } from 'zod';

/**
 * DTO para mensajes entrantes desde SQS.
 *
 * Para probar DLQ/retries necesitamos al menos el `timestamp` (numérico).
 * El resto del payload puede venir libre (passthrough) para no romper el flujo.
 */
export const ProcessSqsToKafkaSchema = z
  .object({
    timestamp: z.number(),
  })
  .passthrough();

export type ProcessSqsToKafkaDTO = z.infer<typeof ProcessSqsToKafkaSchema>;


