"""Usage: python -m price_import path/to/prices.csv"""

import argparse
import logging
import os
import sys

import psycopg

from .rows import read_csv
from .store import save_rows

log = logging.getLogger("price_import")


def main() -> int:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    parser = argparse.ArgumentParser(description="Load a price CSV into PostgreSQL.")
    parser.add_argument("csv_path")
    csv_path = parser.parse_args().csv_path

    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        log.error("DATABASE_URL is not set")
        return 1

    # utf-8-sig also accepts files that Excel saved with a byte order mark.
    with open(csv_path, encoding="utf-8-sig", newline="") as file:
        rows, skipped = read_csv(file)

    for row in skipped:
        log.warning("Skipped line %d: %s", row.line, row.reason)

    with psycopg.connect(database_url) as connection:
        added = save_rows(connection, rows)

    log.info("Valid rows: %d (%d new). Skipped rows: %d.", len(rows), added, len(skipped))
    return 0


if __name__ == "__main__":
    sys.exit(main())
