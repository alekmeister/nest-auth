import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class AuthModelGql {
  @Field(() => String)
  accessToken: string;
}
