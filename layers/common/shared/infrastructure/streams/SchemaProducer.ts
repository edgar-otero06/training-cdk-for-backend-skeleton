/**
 * DEV helper (example) to publish one message using Schema Registry.
 *
 * This file can live in the repo, but MUST NOT hardcode credentials.
 * It uses the same env vars as `ConfluentKafkaPublisher`.
 *
 * Required env vars:
 * - KAFKA_BOOTSTRAP_SERVERS
 * - KAFKA_API_KEY
 * - KAFKA_API_SECRET
 * - SCHEMA_REGISTRY_URL
 * - SCHEMA_REGISTRY_API_KEY
 * - SCHEMA_REGISTRY_API_SECRET
 * - SCHEMA_REGISTRY_SCHEMA_ID (default: 100085)
 * - KAFKA_TOPIC (optional; default: "training-sync-topic")
 */

import { ConfluentKafkaPublisher } from './ConfluentKafkaPublisher';

export async function runSchemaProducerExample(): Promise<void> {
  const topic = process.env.KAFKA_TOPIC || 'training-sync-topic';

  const publisher = new ConfluentKafkaPublisher();
  await publisher.publish(topic, { message: 'Hello, world!' });
}