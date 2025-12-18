import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../../../shared/application/di/Tokens';
import { KafkaPublisher } from '../../../shared/domain/services/KafkaPublisher';
import { ProcessSqsToKafkaDTO } from './DTO/ProcessSqsToKafkaDTO';
import { Env } from '../../../shared/domain/interfaces/IEnvironment';
import { getEnv } from '../../../utils/Utils';

@injectable()
export class ProcessSqsToKafka {
  constructor(
    @inject(TOKENS.KafkaPublisher)
    private readonly kafkaPublisher: KafkaPublisher,
  ) {}

  async run(payload: ProcessSqsToKafkaDTO): Promise<void> {
    // ✅ Intentional failure to test retries + DLQ:
    // If the timestamp ends with an even digit, we fail this record.
    // Example: 1705315800 -> ends with 0 (even) => throw
    if (payload.timestamp % 2 === 0) {
      throw new Error(
        `Intentional DLQ test error: timestamp ends in an even number (timestamp=${payload.timestamp})`,
      );
    }

    /**
     * Must match Avro schema (id: 100085):
     * {
     *   text: string,
     *   payloadJson: string,
     *   sentAt: long (timestamp-millis)
     * }
     */
    const message = {
      text: 'Esto es un evento escrito desde una lambda que escucha eventos desde SQS',
      payloadJson: JSON.stringify(payload),
      sentAt: Date.now(),
    };

    // Publish to configured topic (validated/encoded by Schema Registry in infra)
    await this.kafkaPublisher.publish(getEnv(Env.KAFKA_TOPIC), message);
  }
}


