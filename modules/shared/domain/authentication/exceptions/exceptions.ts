export class AuthenticationRequired extends Error {
  constructor() {
    super(`Authentication required`);
    this.name = 'AuthenticationRequired';
  }
}

export class InsufficientRole extends Error {
  constructor() {
    super(`You do not have the role this action needs`);
    this.name = 'InsufficientRole';
  }
}
