import { SchemaRegistry } from '@kafkajs/confluent-schema-registry';
import { Env } from '../../domain/interfaces/IEnvironment';
import { getEnv } from '../../../utils/Utils';

/**
 * Thin wrapper around Confluent Schema Registry client.
 *
 * Required env vars (do NOT hardcode secrets in the repo):
 * - SCHEMA_REGISTRY_URL
 * - SCHEMA_REGISTRY_API_KEY
 * - SCHEMA_REGISTRY_API_SECRET
 */
export class SchemaRegistryService {
  private readonly registry: SchemaRegistry;

  constructor() {
    const host = getEnv(Env.SCHEMA_REGISTRY_URL);
    const username = getEnv(Env.SCHEMA_REGISTRY_API_KEY);
    const password = getEnv(Env.SCHEMA_REGISTRY_API_SECRET);

    this.registry = new SchemaRegistry({
      host,
      auth: { username, password },
    });
  }

  /**
   * Encode using a known schema id (Confluent wire format).
   */
  async encode(schemaId: number, payload: unknown): Promise<Buffer> {
    return this.registry.encode(schemaId, payload as any);
  }

  /**
   * Decode wire-format payload (schema id is read from buffer).
   */
  async decode<T = unknown>(payload: Buffer): Promise<T> {
    return (await this.registry.decode(payload)) as T;
  }
}


