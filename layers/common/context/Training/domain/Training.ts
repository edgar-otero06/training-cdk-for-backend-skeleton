import { BaseEntity, EntityTypeValue } from "../../../shared/domain/BaseEntity";
import { BaseEntityId } from "../../../shared/domain/valueObjects/BaseEntityId";
import { CreatedAt } from "../../../shared/domain/valueObjects/CreatedAt";
import { IdCompany } from "../../../shared/domain/valueObjects/IdCompany";
import { UpdatedAt } from "../../../shared/domain/valueObjects/UpdatedAt";
import { DocumentType } from "./valueObjects/DocumentType";
import { TrainingDate } from "./valueObjects/TrainingDate";
import { ITraining, DocumentTypeValue } from "./ITraining";
import { TrainingEntityEvent } from "./events/TrainingEntityEvent";

interface TrainingProps {
    id: BaseEntityId;
    idCompany: IdCompany;
    idUser: string;
    documentType: DocumentType;
    fromDate: TrainingDate;
    toDate: TrainingDate;
    createdAt: CreatedAt;
    updatedAt: UpdatedAt;
}

export class Training extends BaseEntity {
    constructor(private readonly props: TrainingProps) {
        super(props);
    }

    get documentType() {
        return this.props.documentType.value;
    }

    get fromDate() {
        return this.props.fromDate.value;
    }
    
    get toDate() {
        return this.props.toDate.value;
    }
    
    get idUser() {
        return this.props.idUser;
    }

    static fromObject(object: ITraining): Training {
        return new Training({
            id: new BaseEntityId(object.id),
            idCompany: new IdCompany(object.idCompany),
            idUser: object.idUser || '',
            documentType: new DocumentType(object.documentType),
            fromDate: new TrainingDate(object.fromDate),
            toDate: new TrainingDate(object.toDate),
            createdAt: new CreatedAt(object.createdAt || null),
            updatedAt: new UpdatedAt(object.updatedAt || null),
        });
    }

    toObject(): ITraining {
        return {
            id: this.id,
            idCompany: this.idCompany,
            idUser: this.idUser,
            documentType: this.documentType,
            fromDate: this.fromDate,
            toDate: this.toDate,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
        };
    }

    getEntityType() {
        return EntityTypeValue.TRAINING;
    }

    toEntityEvent() {
        return new TrainingEntityEvent(this.toObject());
    }
}