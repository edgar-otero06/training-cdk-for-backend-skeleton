import { CdkLess } from 'cdkless';
import { PROJECT_NAME, LAMBDAS_BASE_PATH, CURRENT_API_VERSION } from '../App';
import { Authorizer } from '../Authorizer';
import { getCommonEnv } from '../utils/Utils';
import { Env } from '../../layers/common/shared/domain/interfaces/IEnvironment';
import { getEnv } from '../../layers/common/utils/Utils';
import { Topic } from 'aws-cdk-lib/aws-sns';
import { LambdaSubscription } from 'aws-cdk-lib/aws-sns-subscriptions';

export class Training {
  static build(app: CdkLess) {
    const snsActions = ['sns:Publish'];
    const commonTrainingEnv = {
      ...getCommonEnv(),
      [Env.EXAMPLES_TABLE_NAME]: getEnv(Env.EXAMPLES_TABLE_NAME),
      [Env.EXAMPLES_TABLE_ARN]: getEnv(Env.EXAMPLES_TABLE_ARN),
      [Env.SNS_EXAMPLE_ENTITY_TOPIC_ARN]: getEnv(Env.SNS_EXAMPLE_ENTITY_TOPIC_ARN),

      // Kafka + Schema Registry (Confluent)
      [Env.KAFKA_BOOTSTRAP_SERVERS]: getEnv(Env.KAFKA_BOOTSTRAP_SERVERS),
      [Env.KAFKA_API_KEY]: getEnv(Env.KAFKA_API_KEY),
      [Env.KAFKA_API_SECRET]: getEnv(Env.KAFKA_API_SECRET),
      [Env.KAFKA_TOPIC]: getEnv(Env.KAFKA_TOPIC),
      [Env.SCHEMA_REGISTRY_URL]: getEnv(Env.SCHEMA_REGISTRY_URL),
      [Env.SCHEMA_REGISTRY_API_KEY]: getEnv(Env.SCHEMA_REGISTRY_API_KEY),
      [Env.SCHEMA_REGISTRY_API_SECRET]: getEnv(Env.SCHEMA_REGISTRY_API_SECRET),
      [Env.SCHEMA_REGISTRY_SCHEMA_ID]: getEnv(Env.SCHEMA_REGISTRY_SCHEMA_ID),
    };

    app
      .lambda(`${LAMBDAS_BASE_PATH}/training/create`)
      .name(`${PROJECT_NAME}-create-training`)
      .post(`/${CURRENT_API_VERSION}/training`)
      .addAuthorizer(Authorizer)
      .addTablePermissions(getEnv(Env.EXAMPLES_TABLE_ARN))
      .environment({
        ...commonTrainingEnv,
      });
      

      app
        .lambda(`${LAMBDAS_BASE_PATH}/training/read-all`)
        .name(`${PROJECT_NAME}-read-all-training`)
        .get(`/${CURRENT_API_VERSION}/training`)
        .addAuthorizer(Authorizer)
        .addTablePermissions(getEnv(Env.EXAMPLES_TABLE_ARN))
        .environment({
          ...commonTrainingEnv,
        });

      app
        .lambda(`${LAMBDAS_BASE_PATH}/training/send-event`)
        .name(`${PROJECT_NAME}-send-training-event`)
        .post(`/${CURRENT_API_VERSION}/training/send-event`)
        .addAuthorizer(Authorizer)
        .addPolicy(getEnv(Env.SNS_EXAMPLE_ENTITY_TOPIC_ARN), snsActions)
        .environment({
          ...commonTrainingEnv,
        });

      // Lambda que escucha eventos SNS
      app
        .lambda(`${LAMBDAS_BASE_PATH}/training/listen-sns-event`)
        .name(`${PROJECT_NAME}-listen-sns-event`)
        .environment({
          ...commonTrainingEnv,
        })
        // ✅ CdkLess way: conectar la lambda a un topic SNS existente (por ARN)
        .addSnsTrigger(getEnv(Env.SNS_EXAMPLE_ENTITY_TOPIC_ARN));

      // Lambda que escucha SQS (cola existente) y prepara el mensaje para Kafka
      app
        .lambda(`${LAMBDAS_BASE_PATH}/training/process-sqs-to-kafka`)
        .name(`${PROJECT_NAME}-process-sqs-to-kafka`)
        .environment({
          ...commonTrainingEnv,
        })
        // Trigger SQS (usa ARN de la cola)
        .addSqsTrigger(getEnv(Env.SQS_QUEUE_ARN), {
          // Keep 1 record per invocation to make DLQ/retry behavior easier to observe in CloudWatch
          batchSize: 1,
          reportBatchItemFailures: true,
        });
  }
}

/**
       * 🛟 Fallback (CDK nativo) - LO DEJAMOS COMENTADO POR SI ACASO
       *
       * Si `.addSnsTrigger()` no funciona en tu versión real de cdkless (o falla en synth),
       * descomenta este bloque y comenta la línea `.addSnsTrigger(...)` de arriba.
       */
      // // Construir la Lambda para obtener la función (si CdkLess requiere build explícito)
      // // Intentamos acceder a la función Lambda desde el builder
      // let lambdaFunction: any;
      // let methodUsed = '';
      //
      // // Opción 1: Si el builder tiene método build() o create()
      // if (typeof (listenSnsLambdaBuilder as any).build === 'function') {
      //   console.log('✅ Usando método .build() para obtener la función Lambda');
      //   methodUsed = '.build()';
      //   lambdaFunction = (listenSnsLambdaBuilder as any).build();
      // } else if (typeof (listenSnsLambdaBuilder as any).create === 'function') {
      //   console.log('✅ Usando método .create() para obtener la función Lambda');
      //   methodUsed = '.create()';
      //   lambdaFunction = (listenSnsLambdaBuilder as any).create();
      // } else {
      //   // Opción 2: Acceder directamente a la propiedad lambdaFunction
      //   console.log('✅ Accediendo directamente a la propiedad lambdaFunction');
      //   methodUsed = 'lambdaFunction (directo)';
      //   lambdaFunction = (listenSnsLambdaBuilder as any).lambdaFunction;
      // }
      //
      // // Suscribir la Lambda al topic SNS usando CDK nativo
      // if (lambdaFunction) {
      //   console.log(`✅ Función Lambda obtenida exitosamente usando: ${methodUsed}`);
      //   const snsTopic = Topic.fromTopicArn(
      //     app as any,
      //     `${PROJECT_NAME}-sns-topic-ref`,
      //     getEnv(Env.SNS_EXAMPLE_ENTITY_TOPIC_ARN),
      //   );
      //
      //   snsTopic.addSubscription(new LambdaSubscription(lambdaFunction));
      //   console.log('✅ Suscripción SNS creada exitosamente');
      // } else {
      //   console.warn(
      //     '⚠️ No se pudo obtener la función Lambda. La suscripción SNS no se creará automáticamente.',
      //   );
      //   console.warn('⚠️ Métodos probados:', {
      //     hasBuild: typeof (listenSnsLambdaBuilder as any).build === 'function',
      //     hasCreate:
      //       typeof (listenSnsLambdaBuilder as any).create === 'function',
      //     hasLambdaFunction:
      //       typeof (listenSnsLambdaBuilder as any).lambdaFunction !== 'undefined',
      //     builderKeys: Object.keys(listenSnsLambdaBuilder as any),
      //   });
      // }