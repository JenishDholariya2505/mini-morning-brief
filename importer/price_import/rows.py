"""Turns raw CSV rows into valid price rows, and explains every row it rejects."""

import csv
from dataclasses import dataclass
from datetime import date
from decimal import Decimal, InvalidOperation
from typing import Iterable, TextIO

COLUMNS = ("date", "symbol", "name", "sector", "open", "high", "low", "close", "volume")


class InvalidRow(ValueError):
    """The row cannot be trusted and must be skipped."""


@dataclass(frozen=True)
class PriceRow:
    trade_date: date
    symbol: str
    name: str
    sector: str
    open: Decimal
    high: Decimal
    low: Decimal
    close: Decimal
    volume: int


@dataclass(frozen=True)
class SkippedRow:
    line: int
    reason: str


def read_csv(file: TextIO) -> tuple[list[PriceRow], list[SkippedRow]]:
    reader = csv.DictReader(file)
    missing = set(COLUMNS) - set(reader.fieldnames or [])
    if missing:
        raise ValueError(f"CSV is missing columns: {', '.join(sorted(missing))}")
    return select_rows((reader.line_num, raw) for raw in reader)


def select_rows(
    numbered_rows: Iterable[tuple[int, dict[str, str]]],
) -> tuple[list[PriceRow], list[SkippedRow]]:
    """Keeps the first valid row for each stock and day.

    Validation runs before the duplicate check, so an invalid row never blocks
    a valid row for the same stock and day that appears later in the file.
    """
    kept: dict[tuple[str, date], PriceRow] = {}
    skipped: list[SkippedRow] = []

    for line, raw in numbered_rows:
        try:
            row = parse_row(raw)
        except InvalidRow as error:
            skipped.append(SkippedRow(line, str(error)))
            continue

        key = (row.symbol, row.trade_date)
        if key not in kept:
            kept[key] = row
        elif kept[key] == row:
            skipped.append(SkippedRow(line, f"exact duplicate of {row.symbol} {row.trade_date}"))
        else:
            skipped.append(
                SkippedRow(line, f"conflicts with an earlier row for {row.symbol} {row.trade_date}")
            )

    return list(kept.values()), skipped


def parse_row(raw: dict[str, str]) -> PriceRow:
    row = PriceRow(
        trade_date=_parse_date(raw["date"]),
        symbol=_parse_text(raw, "symbol").upper(),
        name=_parse_text(raw, "name"),
        sector=_parse_text(raw, "sector"),
        open=_parse_price(raw, "open"),
        high=_parse_price(raw, "high"),
        low=_parse_price(raw, "low"),
        close=_parse_price(raw, "close"),
        volume=_parse_volume(raw["volume"]),
    )
    if row.high < max(row.open, row.low, row.close):
        raise InvalidRow("high is below another price of the day")
    if row.low > min(row.open, row.close):
        raise InvalidRow("low is above another price of the day")
    return row


def _parse_text(raw: dict[str, str], column: str) -> str:
    value = (raw[column] or "").strip()
    if not value:
        raise InvalidRow(f"{column} is empty")
    return value


def _parse_date(value: str | None) -> date:
    try:
        return date.fromisoformat((value or "").strip())
    except ValueError:
        raise InvalidRow(f"date {value!r} is not a real date") from None


def _parse_price(raw: dict[str, str], column: str) -> Decimal:
    value = raw[column]
    try:
        price = Decimal((value or "").strip())
    except InvalidOperation:
        raise InvalidRow(f"{column} {value!r} is not a number") from None
    if not price.is_finite() or price <= 0:
        raise InvalidRow(f"{column} {value!r} is not a positive price")
    if price != round(price, 2):
        raise InvalidRow(f"{column} {value!r} has more than 2 decimals")
    return price


def _parse_volume(value: str | None) -> int:
    try:
        volume = int((value or "").strip())
    except ValueError:
        raise InvalidRow(f"volume {value!r} is not a whole number") from None
    if volume <= 0:
        raise InvalidRow(f"volume {value!r} is not positive")
    return volume
