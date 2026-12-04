export interface TheatreDetails {
  name: string;
  city: string;
  address: string;
}

export interface AddTheatreInterface extends TheatreDetails {
  now: Date;
}

/** undefined = leave as it is. */
export type TheatreChanges = Partial<TheatreDetails>;
