import { inject, injectable } from "tsyringe";
import { TrainingRepository } from "../domain/TrainingRepository";
import { TOKENS } from "../../../shared/application/di/Tokens";
import { ReadAllTrainingsDTO } from "./DTO/ReadAllTrainingsDTO";
import { IdCompany } from "../../../shared/domain/valueObjects/IdCompany";


@injectable()
export class ReadAllTrainings  {
    constructor(
        @inject(TOKENS.TrainingRepository)
        private readonly trainingRepository: TrainingRepository
    ){}

    async run(dto: ReadAllTrainingsDTO) {
        const trainings = await this.trainingRepository.findAll(
            new IdCompany(dto.idCompany)
        );
        return trainings;
    }
}