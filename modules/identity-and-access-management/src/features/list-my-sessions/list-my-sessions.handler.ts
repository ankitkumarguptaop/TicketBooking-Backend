import { Injectable } from '@nestjs/common';
import { ListMySessionsQuery } from './list-my-sessions.query';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';

@Injectable()
export class ListMySessionsHandler {
  constructor(private readonly repository: AuthSessionRepository) {}

  async handle(query: ListMySessionsQuery) {
    return this.repository.findActiveByUserUuid(query.user_uuid, new Date());
  }
}
