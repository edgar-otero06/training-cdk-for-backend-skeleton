import { StringValueObject } from "../../../../shared/domain/valueObjects/StringValueObject";

export class TrainingDate extends StringValueObject {
    constructor(value: string) {
        super(value);
        this.validateDate(value);
    }

    private validateDate(value: string): void {
        const date = new Date(value);
        if (isNaN(date.getTime())) {
            throw new Error('Invalid date format. Expected ISO date string.');
        }
    }
}