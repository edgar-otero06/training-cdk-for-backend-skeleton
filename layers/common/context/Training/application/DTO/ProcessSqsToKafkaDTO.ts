import { z } from 'zod';

/**
 * DTO para mensajes entrantes desde SQS.
 *
 * En este paso aceptamos cualquier payload (objeto) para poder
 * envolverlo con { text, ...payload } antes de publicarlo a Kafka.
 *
 * Cuando definamos el contrato final del mensaje, podemos endurecer este schema.
 */
export const ProcessSqsToKafkaSchema = z.object({}).passthrough();

export type ProcessSqsToKafkaDTO = z.infer<typeof ProcessSqsToKafkaSchema>;


