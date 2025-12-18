import { EventListener } from '../../../../shared/application/EventBus';
import { TrainingEntityEvent } from '../../domain/events/TrainingEntityEvent';

export const trainingListeners: EventListener = subscriber => {
  subscriber.on<TrainingEntityEvent>(TrainingEntityEvent.name, async event => {
    console.log(event);
  });
};

