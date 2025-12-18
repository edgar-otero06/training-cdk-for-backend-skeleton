import { inject, injectable } from 'tsyringe';
import { Training } from '../domain/Training';
import { TrainingRepository } from '../domain/TrainingRepository';
import { CreateTrainingDTO } from './DTO/CreateTrainingDTO';
import { BaseEntityId } from '../../../shared/domain/valueObjects/BaseEntityId';
import { Uuid } from '../../../shared/domain/valueObjects/Uuid';
import { IdCompany } from '../../../shared/domain/valueObjects/IdCompany';
import { CreatedAt } from '../../../shared/domain/valueObjects/CreatedAt';
import { UpdatedAt } from '../../../shared/domain/valueObjects/UpdatedAt';
import { DocumentType } from '../domain/valueObjects/DocumentType';
import { TrainingDate } from '../domain/valueObjects/TrainingDate';
import { TOKENS } from '../../../shared/application/di/Tokens';
import { EventBus } from '../../../shared/application/EventBus';

@injectable()
export class CreateTraining {
  constructor(
    @inject(TOKENS.TrainingRepository)
    private readonly trainingRepository: TrainingRepository,
    @inject(TOKENS.EventBus)
    private readonly eventBus: EventBus,
  ) {}

  async run(data: CreateTrainingDTO, idCompany: string, idUser: string): Promise<Training> {
    const training = new Training({
      id: new BaseEntityId(Uuid.random().value),
      idCompany: new IdCompany(idCompany),
      idUser,
      documentType: new DocumentType(data.documentType),
      fromDate: new TrainingDate(data.fromDate),
      toDate: new TrainingDate(data.toDate),
      createdAt: new CreatedAt(null),
      updatedAt: new UpdatedAt(null),
    });

    await this.trainingRepository.create(training);
    await this.eventBus.publish(training.toEntityEvent());
    return training;
  }
}