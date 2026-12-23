import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isIsoDate } from './iso-date.js';

/** Accepts a missing date, because the brief has a default date. */
@Injectable()
export class OptionalIsoDatePipe implements PipeTransform<
  unknown,
  string | undefined
> {
  transform(value: unknown): string | undefined {
    if (value === undefined) return undefined;
    if (typeof value !== 'string' || !isIsoDate(value)) {
      throw new BadRequestException(
        'date must be a real date in YYYY-MM-DD format',
      );
    }
    return value;
  }
}
