import { Construct } from 'constructs';
import { PROJECT_NAME } from './App';
import {
  HttpLambdaAuthorizer,
  HttpLambdaResponseType,
} from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import { Function } from 'aws-cdk-lib/aws-lambda';
import { Env } from '../layers/common/shared/domain/interfaces/IEnvironment';
import { getEnv } from '../layers/common/utils/Utils';

export let Authorizer: HttpLambdaAuthorizer;

export const initializeAuthorizer = (app: Construct) => {
  const authHandler = Function.fromFunctionArn(
    app,
    `authorizer-${PROJECT_NAME}`,
    getEnv(Env.LAMBDA_AUTHORIZER_ARN, ''),
  );

  Authorizer = new HttpLambdaAuthorizer(
    `authorizer-${PROJECT_NAME}`,
    authHandler,
    {
      identitySource: ['$request.header.Authorization', '$context.path'],
      authorizerName: `authorizer-${PROJECT_NAME}`,
      responseTypes: [HttpLambdaResponseType.IAM],
    },
  );
};
