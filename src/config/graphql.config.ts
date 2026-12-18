import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'node:path';
import { isDev } from '../utils/is-dev.util.js';
import { ConfigService } from '@nestjs/config';
import type { GqlContext } from '../auth_graphql/interfaces/gql-context.interface.js';

export async function getGraphQLConfig(
  configService: ConfigService,
): Promise<ApolloDriverConfig> {
  return {
    autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
    driver: ApolloDriver,
    sortSchema: true,
    playground: isDev(configService),
    context: ({ req, res }: GqlContext): GqlContext => ({ req, res }),
  };
}
