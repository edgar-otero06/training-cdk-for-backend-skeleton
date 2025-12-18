import '/opt/nodejs/bootstrap';
import BugTracker from '/opt/nodejs/shared/infrastructure/monitoring/BugTracker';
import { SqsEventMiddleware } from '/opt/nodejs/shared/infrastructure/queue/middleware/SqsEventMiddleware';
import { DependencyInjection } from '/opt/nodejs/shared/infrastructure/di/DependencyInjection';
import {
  ProcessSqsToKafkaDTO,
  ProcessSqsToKafkaSchema,
} from '/opt/nodejs/context/Training/application/DTO/ProcessSqsToKafkaDTO';
import { ProcessSqsToKafka } from '/opt/nodejs/context/Training/application/ProcessSqsToKafka';

const handlerFn = async (payload: ProcessSqsToKafkaDTO) => {
  const useCase = DependencyInjection.resolve(ProcessSqsToKafka);
  await useCase.run(payload);
};

export const handler = BugTracker.wrapHandler(
  SqsEventMiddleware(ProcessSqsToKafkaSchema, handlerFn),
);


