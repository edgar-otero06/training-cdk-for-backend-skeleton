import { CdkLess } from 'cdkless';
import * as dotenv from 'dotenv';
import { Outbox } from './resources/Outbox';
import { initializeAuthorizer } from './Authorizer';
import { Example } from './resources/Example';
import { Training } from './resources/Training';
import { Critical } from './interfaces/IResourceTags';
import { Env } from '../layers/common/shared/domain/interfaces/IEnvironment';
import { getEnv } from '../layers/common/utils/Utils';

// NOTE: Ensure the PROJECT_NAME match with the infra PROJECT_NAME to facilitate the follow up
export const PROJECT_NAME = 'cdk-example';
export const CURRENT_API_VERSION = 'v1';
export const LAMBDAS_BASE_PATH = 'lambdas';

dotenv.config();

const app = new CdkLess({
  appName: PROJECT_NAME,
  settings: {
    defaultTags: {
      ProjectName: PROJECT_NAME,
      Environment: getEnv(Env.STAGE, 'dev'),
      Owner: 'tmd-ledger',
      Critical: Critical.YES,
    },
  },
});

initializeAuthorizer(app);

app.setSharedLayer('dist/layers/common', {
  layerVersionName: 'common',
});

Outbox.build(app);
Example.build(app);
Training.build(app);