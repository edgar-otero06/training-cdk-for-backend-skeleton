import { Kafka, Producer, logLevel } from 'kafkajs';
import { KafkaPublisher } from '../../domain/services/KafkaPublisher';
import { Env } from '../../domain/interfaces/IEnvironment';
import { getEnv } from '../../../utils/Utils';
import { SchemaRegistryService } from './SchemaRegistryService';

/**
 * Confluent Cloud Kafka producer (SASL/PLAIN over SSL) using kafkajs.
 *
 * ✅ This is an Infrastructure implementation.
 *
 * Connection data needed (set as env vars / secrets, DO NOT hardcode):
 * - KAFKA_BOOTSTRAP_SERVERS: e.g. "pkc-xxxxx.us-east-1.aws.confluent.cloud:9092"
 * - KAFKA_API_KEY: Confluent Cloud Kafka API Key
 * - KAFKA_API_SECRET: Confluent Cloud Kafka API Secret
 *
 * Optional (for the next step: Schema Registry validation/serialization):
 * - SCHEMA_REGISTRY_URL: e.g. "https://psrc-xxxxx.us-east-2.aws.confluent.cloud"
 * - SCHEMA_REGISTRY_API_KEY / SCHEMA_REGISTRY_API_SECRET
 * - SUBJECT (and whether you use TopicNameStrategy / RecordNameStrategy)
 */
export class ConfluentKafkaPublisher implements KafkaPublisher {
  private readonly producer: Producer;
  private readonly schemaRegistry: SchemaRegistryService;
  private readonly schemaId: number;

  constructor() {
    // Keep region config consistent with the project (SDKs use AWS_REGION_ID).
    // Kafka itself doesn’t need region, but logging/telemetry often does.
    getEnv(Env.AWS_REGION_ID);

    const bootstrapServer = getEnv(Env.KAFKA_BOOTSTRAP_SERVERS);
    const apiKey = getEnv(Env.KAFKA_API_KEY);
    const apiSecret = getEnv(Env.KAFKA_API_SECRET);
    const schemaIdRaw = getEnv(Env.SCHEMA_REGISTRY_SCHEMA_ID);

    const schemaId = Number(schemaIdRaw);
    if (!Number.isFinite(schemaId)) {
      throw new Error(
        `Invalid SCHEMA_REGISTRY_SCHEMA_ID: "${schemaIdRaw}" (must be a number)`,
      );
    }

    const kafka = new Kafka({
      clientId: 'training-sync-topic',
      brokers: [bootstrapServer],
      ssl: true,
      sasl: {
        mechanism: 'plain',
        username: apiKey,
        password: apiSecret,
      },
      logLevel: logLevel.ERROR,
    });

    // Idempotent producer (producer-side de-duplication on retries per partition)
    this.producer = kafka.producer({ idempotent: true });

    // Schema Registry required for encode/decode in our Kafka stream
    this.schemaRegistry = new SchemaRegistryService();
    this.schemaId = schemaId;
  }

  async publish(topic: string, message: unknown): Promise<void> {
    // Encode with Schema Registry (Avro) using schema id (default: 100085)
    const value = await this.schemaRegistry.encode(this.schemaId, message);

    await this.producer.connect();
    try {
      await this.producer.send({
        topic,
        messages: [{ value }],
      });
    } finally {
      await this.producer.disconnect();
    }
  }
}


