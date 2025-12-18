import { z } from "zod";
import { DocumentTypeValue } from "../../domain/ITraining";

export const CreateTrainingSchema = z.object({
    documentType: z.nativeEnum(DocumentTypeValue, {
      message: 'Invalid documentType. Must be one of: invoice, creditNote, bill, transaction, debitNote',
    }),
    fromDate: z.string().datetime({ message: 'Invalid fromDate. Must be ISO date string' }),
    toDate: z.string().datetime({ message: 'Invalid toDate. Must be ISO date string' }),
  });
  
  export type CreateTrainingDTO = z.infer<typeof CreateTrainingSchema>;