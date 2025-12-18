import { BaseEntityId } from "../../../shared/domain/valueObjects/BaseEntityId";
import { IdCompany } from "../../../shared/domain/valueObjects/IdCompany";
import { Training } from "./Training";

export interface TrainingRepository {
    create(training: Training): Promise<Training>;
    update(training: Training): Promise<Training>;
    delete(training: Training): Promise<void>;
    findById(idCompany: IdCompany, id: BaseEntityId): Promise<Training | null>;
    findAll(idCompany: IdCompany): Promise<Training[]>;
}