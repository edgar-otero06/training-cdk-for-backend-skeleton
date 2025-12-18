import '/opt/nodejs/bootstrap';
import { SNSEvent, SNSEventRecord } from 'aws-lambda';
import BugTracker from '/opt/nodejs/shared/infrastructure/monitoring/BugTracker';

export const listenSnsEvent = async (event: SNSEvent): Promise<void> => {
  // Procesar cada record del evento SNS
  event.Records.forEach((record: SNSEventRecord) => {
    try {
      // Parsear el mensaje SNS
      const message = JSON.parse(record.Sns.Message);
      
      // Crear el objeto de log con el formato requerido
      const logMessage = {
        text: 'Esto es un evento escrito desde una lambda que escucha directamente el evento SNS',
        ...message,
      };

      // Escribir en CloudWatch Logs
      console.log(JSON.stringify(logMessage, null, 2));
    } catch (error) {
      console.error('Error processing SNS record:', error);
      console.error('Raw SNS record:', JSON.stringify(record, null, 2));
    }
  });
};

export const handler = BugTracker.wrapHandler(listenSnsEvent);

