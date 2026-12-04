import { randomUUID } from 'node:crypto';
import {
  AddTheatreInterface,
  TheatreChanges,
  TheatreDetails,
} from './interfaces/theatre';
import { InvalidTheatreDetails } from './exceptions/exceptions';

/** A cinema. Its screens are separate aggregates that reference it by uuid. */
export class Theatre {
  id: number;
  uuid: string;
  name: string;
  city: string;
  address: string;
  version: number;
  created_at: Date;
  updated_at: Date;

  static add(params: AddTheatreInterface): Theatre {
    const theatre = new Theatre();
    theatre.uuid = randomUUID();
    theatre.apply(params);
    theatre.created_at = params.now;
    theatre.updated_at = params.now;
    return theatre;
  }

  update(changes: TheatreChanges, now: Date): void {
    this.apply({
      name: changes.name ?? this.name,
      city: changes.city ?? this.city,
      address: changes.address ?? this.address,
    });
    this.updated_at = now;
  }

  private apply(details: TheatreDetails): void {
    this.name = Theatre.required(details.name, 'name');
    this.city = Theatre.required(details.city, 'city');
    this.address = Theatre.required(details.address, 'address');
  }

  private static required(value: string, field: string): string {
    const trimmed = value.trim();
    if (!trimmed) throw new InvalidTheatreDetails(field);
    return trimmed;
  }
}
