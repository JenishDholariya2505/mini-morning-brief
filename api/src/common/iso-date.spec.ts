import { isIsoDate } from './iso-date.js';

describe('isIsoDate', () => {
  it('accepts a real date', () => {
    expect(isIsoDate('2026-12-17')).toBe(true);
  });

  it.each(['2026-13-01', '2026-02-30', '17-12-2026', '2026-12-17T00:00', ''])(
    'rejects %j',
    (value) => {
      expect(isIsoDate(value)).toBe(false);
    },
  );
});
