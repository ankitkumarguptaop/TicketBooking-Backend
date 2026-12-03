export const REFRESH_TOKEN_CODEC = Symbol('REFRESH_TOKEN_CODEC');

export interface GeneratedRefreshToken {
  token: string;
  hash: string;
}

export interface ParsedRefreshToken {
  session_uuid: string;
  hash: string;
}

/** Refresh token = "<session uuid>.<32 random bytes>"; only its HMAC is stored. */
export interface RefreshTokenCodec {
  generate(session_uuid: string): GeneratedRefreshToken;
  parse(raw: unknown): ParsedRefreshToken | null;
}
