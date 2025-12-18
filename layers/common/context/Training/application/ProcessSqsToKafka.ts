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


