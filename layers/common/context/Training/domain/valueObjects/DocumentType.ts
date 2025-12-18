import { EnumValueObject } from '../../../../shared/domain/valueObjects/EnumValueObject';
import { DocumentTypeValue } from '../ITraining';

export class DocumentType extends EnumValueObject<DocumentTypeValue> {
  constructor(value: DocumentTypeValue) {
    super(value, Object.values(DocumentTypeValue));
  }

  protected throwErrorForInvalidValue(value: DocumentTypeValue): void {
    throw new Error(
      `Invalid DocumentType: ${value}. Valid values are: ${Object.values(DocumentTypeValue).join(', ')}`,
    );
  }
}