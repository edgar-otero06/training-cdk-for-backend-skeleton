import { inject, injectable } from 'tsyringe';
import { NotificationService } from '../../../shared/domain/services/NotificationService';
import { TOKENS } from '../../../shared/application/di/Tokens';
import { SendTrainingEventDTO } from './DTO/SendTrainingEventDTO';
import { TrainingSendEvent } from '../domain/events/TrainingSendEvent';

@injectable()
export class SendTrainingEvent {
  constructor(
    @inject(TOKENS.NotificationService)
    private readonly notificationService: NotificationService,
  ) {}

  async run(dto: SendTrainingEventDTO): Promise<void> {
    const event = new TrainingSendEvent({
      eventType: dto.eventType,
      datetime: dto.datetime,
      timestamp: dto.timestamp,
    });

    await this.notificationService.publish(event);
  }
}

