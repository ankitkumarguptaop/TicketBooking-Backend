import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { SeatCategory } from '../../domain/screen/enums/seat-category.enum';

export class SeatSpecValidator {
  @Matches(/^[A-Z]{1,3}$/, { message: 'row must be 1-3 capital letters' })
  row: string;

  @IsInt()
  @Min(1)
  @Max(999)
  number: number;

  @IsEnum(SeatCategory)
  category: SeatCategory;

  @IsInt()
  @Min(0)
  @Max(199)
  grid_row: number;

  @IsInt()
  @Min(0)
  @Max(199)
  grid_col: number;
}

/** PUT: the body is the complete new layout. */
export class SetScreenLayoutValidator {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(1000)
  @ValidateNested({ each: true })
  @Type(() => SeatSpecValidator)
  seats: SeatSpecValidator[];
}
