import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const SYMBOL_PATTERN = /^[A-Z0-9&-]{1,20}$/;

@Injectable()
export class SymbolPipe implements PipeTransform<unknown, string> {
  transform(value: unknown): string {
    const symbol = typeof value === 'string' ? value.trim().toUpperCase() : '';
    if (!SYMBOL_PATTERN.test(symbol)) {
      throw new BadRequestException(
        'symbol is required and can contain only letters, digits, & and -',
      );
    }
    return symbol;
  }
}
