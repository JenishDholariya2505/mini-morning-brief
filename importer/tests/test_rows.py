import io

import pytest

from price_import.rows import COLUMNS, InvalidRow, parse_row, read_csv, select_rows

VALID = {
    "date": "2026-12-17",
    "symbol": "ALPHAENG",
    "name": "Alpha Engineering Ltd",
    "sector": "Capital Goods",
    "open": "100.00",
    "high": "110.00",
    "low": "95.00",
    "close": "105.50",
    "volume": "1000",
}


def test_accepts_a_valid_row():
    row = parse_row(VALID)
    assert (row.symbol, str(row.close), row.volume) == ("ALPHAENG", "105.50", 1000)


@pytest.mark.parametrize(
    "change, reason",
    [
        ({"date": "2026-13-01"}, "not a real date"),
        ({"symbol": " "}, "symbol is empty"),
        ({"close": "-5"}, "not a positive price"),
        ({"close": "abc"}, "not a number"),
        ({"close": "NaN"}, "not a positive price"),
        ({"close": "105.505"}, "more than 2 decimals"),
        ({"volume": ""}, "not a whole number"),
        ({"volume": "0"}, "not positive"),
        ({"high": "101.00"}, "high is below"),
        ({"low": "104.00"}, "low is above"),
    ],
)
def test_rejects_an_invalid_row(change, reason):
    with pytest.raises(InvalidRow, match=reason):
        parse_row(VALID | change)


def test_skips_an_exact_duplicate():
    rows, skipped = select_rows([(2, VALID), (3, VALID)])
    assert len(rows) == 1
    assert skipped[0].line == 3
    assert "exact duplicate" in skipped[0].reason


def test_keeps_the_first_of_two_conflicting_valid_rows():
    rows, skipped = select_rows([(2, VALID), (3, VALID | {"close": "106.00"})])
    assert [str(row.close) for row in rows] == ["105.50"]
    assert "conflicts" in skipped[0].reason


def test_an_invalid_row_does_not_block_a_later_valid_row_for_the_same_day():
    rows, skipped = select_rows([(2, VALID | {"volume": ""}), (3, VALID)])
    assert len(rows) == 1
    assert [row.line for row in skipped] == [2]


def test_reports_missing_columns():
    header = ",".join(column for column in COLUMNS if column != "volume")
    with pytest.raises(ValueError, match="volume"):
        read_csv(io.StringIO(header + "\n"))
