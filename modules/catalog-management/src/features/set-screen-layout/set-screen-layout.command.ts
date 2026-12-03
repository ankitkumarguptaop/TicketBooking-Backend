import { SetScreenLayoutValidator } from './set-screen-layout.validator';

export class SetScreenLayoutCommand {
  constructor(
    public readonly screen_uuid: string,
    public readonly payload: SetScreenLayoutValidator,
  ) {}
}
