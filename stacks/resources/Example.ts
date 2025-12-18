import { CdkLess } from 'cdkless';
import { CURRENT_API_VERSION, PROJECT_NAME, LAMBDAS_BASE_PATH } from '../App';
import { Authorizer } from '../Authorizer';
import { getCommonEnv } from '../utils/Utils';
import { Env } from '../../layers/common/shared/domain/interfaces/IEnvironment';
import { getEnv } from '../../layers/common/utils/Utils';

export class Example {
  static build(app: CdkLess) {
    const outboxDynamoActions = ['dynamodb:PutItem'];
    const commonExampleEnv = {
      ...getCommonEnv(),
      [Env.EXAMPLES_TABLE_NAME]: getEnv(Env.EXAMPLES_TABLE_NAME),
      [Env.OUTBOX_TABLE_NAME]: getEnv(Env.OUTBOX_TABLE_NAME),
      [Env.OUTBOX_TABLE_ARN]: getEnv(Env.OUTBOX_TABLE_ARN),
    };

    app
      .lambda(`${LAMBDAS_BASE_PATH}/example/create`)
      .name(`${PROJECT_NAME}-create-example`)
      .post(`/${CURRENT_API_VERSION}/examples`)
      .addAuthorizer(Authorizer)
      .addTablePermissions(getEnv(Env.EXAMPLES_TABLE_ARN))
      .addPolicy(getEnv(Env.OUTBOX_TABLE_ARN), outboxDynamoActions)
      .environment({
        ...commonExampleEnv,
      });

    app
      .lambda(`${LAMBDAS_BASE_PATH}/example/read-one`)
      .name(`${PROJECT_NAME}-read-one-example`)
      .get(`/${CURRENT_API_VERSION}/examples/{exampleId}`)
      .addTablePermissions(getEnv(Env.EXAMPLES_TABLE_ARN))
      .addPolicy(getEnv(Env.OUTBOX_TABLE_ARN), outboxDynamoActions)
      .environment(commonExampleEnv);

    app
      .lambda(`${LAMBDAS_BASE_PATH}/example/read-all`)
      .name(`${PROJECT_NAME}-read-all-by-organization`)
      .get(`/${CURRENT_API_VERSION}/examples`)
      .addAuthorizer(Authorizer)
      .addTablePermissions(getEnv(Env.EXAMPLES_TABLE_ARN))
      .addPolicy(getEnv(Env.OUTBOX_TABLE_ARN), outboxDynamoActions)
      .environment(commonExampleEnv);

    app
      .lambda(`${LAMBDAS_BASE_PATH}/example/update`)
      .name(`${PROJECT_NAME}-update-example`)
      .put(`/${CURRENT_API_VERSION}/examples/{exampleId}`)
      .addAuthorizer(Authorizer)
      .addTablePermissions(getEnv(Env.EXAMPLES_TABLE_ARN))
      .addPolicy(getEnv(Env.OUTBOX_TABLE_ARN), outboxDynamoActions)
      .environment({
        ...commonExampleEnv,
      });

    app
      .lambda(`${LAMBDAS_BASE_PATH}/example/delete`)
      .name(`${PROJECT_NAME}-delete-example`)
      .delete(`/${CURRENT_API_VERSION}/examples/{exampleId}`)
      .addAuthorizer(Authorizer)
      .addTablePermissions(getEnv(Env.EXAMPLES_TABLE_ARN))
      .addPolicy(getEnv(Env.OUTBOX_TABLE_ARN), outboxDynamoActions)
      .environment({
        ...commonExampleEnv,
      });
  }
}
