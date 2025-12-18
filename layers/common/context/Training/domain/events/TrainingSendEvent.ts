import { BaseEvent } from '../../../../shared/domain/events/BaseEvent';

export interface ITrainingSendEventPayload {
  eventType: string;
  datetime: string;
  timestamp: number;
}

export class TrainingSendEvent extends BaseEvent<ITrainingSendEventPayload> {
  readonly type = 'TrainingSendEvent';
  constructor(payload: ITrainingSendEventPayload) {
    super(payload);
  }
}

