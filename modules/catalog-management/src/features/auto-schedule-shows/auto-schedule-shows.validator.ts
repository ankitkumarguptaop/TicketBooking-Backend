import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsUUID,
  Matches,
  ValidateNested,
} from 'class-validator';
import { ShowPriceValidator } from '../schedule-show/schedule-show.validator';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export class AutoScheduleShowsValidator {
  @IsUUID()
  movie_uuid: string;

  @IsUUID()
  screen_uuid: string;

  @Matches(DATE, { message: 'from_date must be YYYY-MM-DD' })
  from_date: string;

  @Matches(DATE, { message: 'to_date must be YYYY-MM-DD' })
  to_date: string;

  @Matches(TIME, { message: 'first_show_time must be HH:mm' })
  first_show_time: string;

  @Matches(TIME, { message: 'last_show_time must be HH:mm' })
  last_show_time: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => ShowPriceValidator)
  prices: ShowPriceValidator[];
}
