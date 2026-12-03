import { CancelShowValidator } from './cancel-show.validator';

export class CancelShowCommand {
  constructor(
    public readonly show_uuid: string,
    public readonly payload: CancelShowValidator,
  ) {}
}
