export class RefreshSessionCommand {
  /** Raw cookie value: parsed and validated by the handler, never trusted. */
  constructor(public readonly refresh_token: unknown) {}
}
