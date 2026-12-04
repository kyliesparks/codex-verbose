#!/usr/bin/env python3
"""Report this machine's public IP address and IP geolocation metadata.

Uses the public ipinfo.io JSON endpoint and Python's standard library only.
Run with ``python3 check_public_ip.py``; add ``--json`` for machine-readable
output. Geolocation and network ownership fields are approximate.
"""

from __future__ import annotations

import argparse
import json
import sys
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


ENDPOINT = "https://ipinfo.io/json"
FIELDS = (
    ("ip", "Public IP"),
    ("hostname", "Hostname"),
    ("city", "City"),
    ("region", "Region"),
    ("country", "Country"),
    ("loc", "Approx. coordinates"),
    ("org", "Network / organization"),
    ("postal", "Postal code"),
    ("timezone", "Timezone"),
)


def fetch_info(timeout: float = 10.0) -> dict[str, object]:
    request = Request(ENDPOINT, headers={"User-Agent": "public-ip-checker/1.0"})
    with urlopen(request, timeout=timeout) as response:
        if response.status != 200:
            raise RuntimeError(f"IP information service returned HTTP {response.status}")
        payload = json.loads(response.read().decode("utf-8"))

    if not isinstance(payload, dict) or not payload.get("ip"):
        raise RuntimeError("IP information service returned an unexpected response")
    return payload


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="print the complete response as JSON")
    args = parser.parse_args()

    try:
        info = fetch_info()
    except (HTTPError, URLError, TimeoutError, OSError, ValueError, RuntimeError) as exc:
        print(f"Could not retrieve public IP information: {exc}", file=sys.stderr)
        return 1

    if args.json:
        print(json.dumps(info, indent=2, sort_keys=True))
    else:
        for key, label in FIELDS:
            value = info.get(key)
            if value:
                print(f"{label}: {value}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
