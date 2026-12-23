"""Writes price rows to PostgreSQL. Safe to run any number of times."""

from dataclasses import asdict

import psycopg

from .rows import PriceRow

UPSERT_INSTRUMENT = """
    INSERT INTO instruments (symbol, name, sector)
    VALUES (%(symbol)s, %(name)s, %(sector)s)
    ON CONFLICT (symbol) DO UPDATE
    SET name = EXCLUDED.name, sector = EXCLUDED.sector
"""

UPSERT_PRICE = """
    INSERT INTO daily_prices (symbol, trade_date, open, high, low, close, volume)
    VALUES (%(symbol)s, %(trade_date)s, %(open)s, %(high)s, %(low)s, %(close)s, %(volume)s)
    ON CONFLICT (symbol, trade_date) DO UPDATE
    SET open = EXCLUDED.open, high = EXCLUDED.high, low = EXCLUDED.low,
        close = EXCLUDED.close, volume = EXCLUDED.volume
"""


def save_rows(connection: psycopg.Connection, rows: list[PriceRow]) -> int:
    """Saves all rows in one transaction and returns how many prices are new."""
    instruments = {row.symbol: asdict(row) for row in rows}

    with connection.transaction(), connection.cursor() as cursor:
        before = _count_prices(cursor)
        cursor.executemany(UPSERT_INSTRUMENT, list(instruments.values()))
        cursor.executemany(UPSERT_PRICE, [asdict(row) for row in rows])
        return _count_prices(cursor) - before


def _count_prices(cursor: psycopg.Cursor) -> int:
    return cursor.execute("SELECT count(*) FROM daily_prices").fetchone()[0]
