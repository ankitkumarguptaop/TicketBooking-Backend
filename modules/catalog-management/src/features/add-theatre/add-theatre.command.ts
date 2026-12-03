import { AddTheatreValidator } from './add-theatre.validator';

export class AddTheatreCommand {
  constructor(public readonly payload: AddTheatreValidator) {}
}
