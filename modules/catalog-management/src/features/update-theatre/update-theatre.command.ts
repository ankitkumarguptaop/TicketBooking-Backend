import { UpdateTheatreValidator } from './update-theatre.validator';

export class UpdateTheatreCommand {
  constructor(
    public readonly theatre_uuid: string,
    public readonly payload: UpdateTheatreValidator,
  ) {}
}
