import { Injectable } from '@nestjs/common';

@Injectable()
export class UserService {
  private users = [
    { id: 1, username: 'john_doe', email: 'john.doe@teacoder.ru' },
    { id: 2, username: 'bob', email: 'bob@teacoder.ru' },
    { id: 3, username: 'vadim', email: 'vadim@teacoder.ru' },
  ];

  findAll() {
    return this.users;
  }
}
