import '/opt/nodejs/bootstrap';
import { DependencyInjection } from '/opt/nodejs/shared/infrastructure/di/DependencyInjection';
import { ApiMiddleware } from '/opt/nodejs/shared/infrastructure/api/middleware/ApiMiddleware';
import BugTracker from '/opt/nodejs/shared/infrastructure/monitoring/BugTracker';
import { SendTrainingEvent } from '/opt/nodejs/context/Training/application/SendTrainingEvent';
import { Response } from '/opt/nodejs/shared/infrastructure/api/Response';
import {
  SendTrainingEventDTO,
  SendTrainingEventSchema,
} from '/opt/nodejs/context/Training/application/DTO/SendTrainingEventDTO';
import { PrivateRequest } from '/opt/nodejs/shared/infrastructure/api/PrivateRequest';

export const sendTrainingEvent = ApiMiddleware<SendTrainingEventDTO>(
  SendTrainingEventSchema,
  async (data: SendTrainingEventDTO, request: PrivateRequest) => {
    const sendTrainingEventApplication = DependencyInjection.resolve(SendTrainingEvent);
    
    await sendTrainingEventApplication.run(data);

    return Response.format(200, { message: 'Event sent successfully' });
  },
);

export const handler = BugTracker.wrapHandler(sendTrainingEvent);

