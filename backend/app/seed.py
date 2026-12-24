"""Create and seed the database:  python -m app.seed  [--reset]"""
from __future__ import annotations

import argparse

from .config import load_settings
from .database import Database


def main() -> None:
    parser = argparse.ArgumentParser(description="Create the ShieldPay database and add the 15 starting patterns.")
    parser.add_argument("--reset", action="store_true", help="delete ALL saved scans and reports first")
    args = parser.parse_args()
    path = load_settings().database_path
    added = Database(path).initialise(reset=args.reset)
    print(f"Database ready at {path}. Added {added} seed patterns.")


if __name__ == "__main__":
    main()
