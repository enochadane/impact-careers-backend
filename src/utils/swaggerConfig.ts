import { isNil } from 'lodash';

import swagger from '../swagger/swagger.json';

const env = isNil(process.env.NODE_ENV) ? 'local' : process.env.NODE_ENV;

const environments = {
  LOCAL: 'local',
  DEV: 'dev',
};

const getSwaggerDoc = async () => {
  let modifiedSwagger = swagger;
  modifiedSwagger = {
    ...modifiedSwagger,
    servers: [
      {
        url: getServerUrlForSwagger(),
      },
    ],
  };

  return modifiedSwagger;
};

const getServerUrlForSwagger = () => {
  switch (env) {
    case environments.LOCAL:
      return 'https://dev-backend.impactcareers.com/api';
    case environments.DEV:
      return 'https://dev-backend.impactcareers.com/api';
  }
};

export { getSwaggerDoc };
