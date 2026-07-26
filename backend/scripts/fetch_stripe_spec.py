"""Downloads Stripe's official OpenAPI spec to backend/data/raw/spec3.json."""

from pathlib import Path

import requests

SPEC_URL = "https://raw.githubusercontent.com/stripe/openapi/master/openapi/spec3.json"
OUTPUT_PATH = Path(__file__).resolve().parent.parent / "data" / "raw" / "spec3.json"


def main() -> None:
    print(f"Downloading {SPEC_URL} ...")
    response = requests.get(SPEC_URL, timeout=60)
    response.raise_for_status()

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_bytes(response.content)

    print(f"Saved to {OUTPUT_PATH} ({len(response.content) / 1_000_000:.1f} MB)")


if __name__ == "__main__":
    main()
