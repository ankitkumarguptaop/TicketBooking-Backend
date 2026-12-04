export class TheatreNotFound extends Error {
  constructor() {
    super('Theatre not found');
    this.name = 'TheatreNotFound';
  }
}

export class InvalidTheatreDetails extends Error {
  constructor(field: string) {
    super(`A theatre needs a ${field}`);
    this.name = 'InvalidTheatreDetails';
  }
}
