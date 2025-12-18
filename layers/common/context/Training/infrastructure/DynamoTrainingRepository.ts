import {
  DynamoRepository,
  IDynamoKey,
} from '../../../shared/infrastructure/persistence/DynamoRepository';
import { TrainingRepository } from '../domain/TrainingRepository';
import { Training } from '../domain/Training';
import { BaseEntityId } from '../../../shared/domain/valueObjects/BaseEntityId';
import { IdCompany } from '../../../shared/domain/valueObjects/IdCompany';
import { Env } from '../../../shared/domain/interfaces/IEnvironment';
import { getEnv } from '../../../utils/Utils';
import { ITraining } from '../domain/ITraining';

const COMPANY_TAG = 'COMPANY#';
const TRAINING_TAG = 'TRAINING#';

export class DynamoTrainingRepository
  extends DynamoRepository
  implements TrainingRepository
{
  constructor() {
    super(getEnv(Env.EXAMPLES_TABLE_NAME));
  }

  getPk(companyId: string): string {
    return `${COMPANY_TAG}${companyId}`;
  }

  getSk(trainingId: string): string {
    return `${TRAINING_TAG}${trainingId}`;
  }

  getKey(companyId: string, trainingId: string): IDynamoKey {
    return {
      pk: this.getPk(companyId),
      sk: this.getSk(trainingId),
    };
  }

  toDynamoItems(training: Training): any {
    const trainingObject = training.toObject();
    return {
      ...trainingObject,
      pk: this.getPk(trainingObject.idCompany),
      sk: this.getSk(trainingObject.id),
    };
  }

  async create(training: Training): Promise<Training> {
    const item = this.toDynamoItems(training);
    await this.saveItem(item, true);
    return training;
  }

  async findById(
    idCompany: IdCompany,
    id: BaseEntityId,
  ): Promise<Training | null> {
    const result = await this.getItem({
      pk: this.getPk(idCompany.value),
      sk: this.getSk(id.value),
    });

    if (!result.Item) {
      return null;
    }

    return Training.fromObject(result.Item as ITraining);
  }

  async update(training: Training): Promise<Training> {
    const item = this.toDynamoItems(training);
    await this.saveItem(item, false);
    return training;
  }

  async delete(training: Training): Promise<void> {
    const key = this.getKey(training.idCompany, training.id);
    await this.deleteItem(key);
  }

  async findAll(idCompany: IdCompany): Promise<Training[]> {
    const result = await this.query({
      TableName: this.tableName,
      KeyConditionExpression: '#pk = :pk',
      ExpressionAttributeNames: {
        '#pk': 'pk',
      },
      ExpressionAttributeValues: {
        ':pk': this.getPk(idCompany.value),
      },
    });

    if (!result.Items || result.Items.length === 0) {
      return [];
    }

    // Filtrar solo items de Training que tengan todos los campos requeridos
    return result.Items
      .filter((item: any) => {
        return (
          item.sk &&
          item.sk.startsWith(TRAINING_TAG) &&
          item.documentType &&
          item.fromDate &&
          item.toDate
        );
      })
      .map((item: ITraining) => Training.fromObject(item));
  }
}

