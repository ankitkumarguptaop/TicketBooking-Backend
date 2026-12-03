import { AddScreenValidator } from './add-screen.validator';

export class AddScreenCommand {
  constructor(
    public readonly theatre_uuid: string,
    public readonly payload: AddScreenValidator,
  ) {}
}
