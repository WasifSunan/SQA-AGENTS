#!/usr/bin/env python3
"""Decide whether a target URL may be tested, and in which mode.

Usage: python3 prod-gate.py <url> [path/to/qa-config.json]

Exit codes (agents act on these):
  0   non-production target: normal rules (localhost, private IP, a non-production host in
      "environments", or a host name containing staging/dev/test/qa/uat/sandbox/preview)
  10  live domain, production-passive ALLOWED: follow the "Live domains" rules
  2   UNKNOWN: not recognised either way; ask the user whether it is a live domain
  1   REFUSED: do not send any request to the target; show the reasons to the user

A live domain is allowed only when qa-config.json has a "production" block with
mode "passive", the host listed in "hosts", approved_by / approval_ref filled in,
"expires" not passed, and (if "windows" is set) the current time inside a window.
"""
import datetime as dt, ipaddress, json, pathlib, re, sys
from urllib.parse import urlparse

try:
    from zoneinfo import ZoneInfo
except ImportError:  # Python < 3.9
    ZoneInfo = None

DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
NONPROD_LABEL = re.compile(r"(^|[.-])(staging|stage|stg|dev|develop|test|testing|qa|uat|sandbox|preview|demo)\d*([.-]|$)")


def refuse(reasons):
    print("REFUSED: live-domain testing is not authorised for this target.")
    for r in reasons:
        print(f"  - {r}")
    print("Fix qa-config.json (see README > Testing live domains) or test staging instead.")
    sys.exit(1)


def host_of(url):
    if "://" not in url:
        url = "https://" + url
    return (urlparse(url).hostname or "").lower()


def in_window(now, windows):
    for w in windows:
        if now.strftime("%a") not in w.get("days", DAYS):
            continue
        start = dt.time.fromisoformat(w["start"])
        end = dt.time.fromisoformat(w["end"])
        t = now.time()
        if (start <= t < end) if start < end else (t >= start or t < end):
            return True
    return False


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    host = host_of(sys.argv[1])
    cfg_path = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "qa-config.json")
    cfg = json.loads(cfg_path.read_text()) if cfg_path.exists() else {}
    prod = cfg.get("production") or {}
    prod_hosts = [h.lower() for h in prod.get("hosts", [])]

    if host not in prod_hosts:
        try:
            ip = ipaddress.ip_address(host)
            if ip.is_private or ip.is_loopback:
                print(f"NON-PRODUCTION: {host} is a local or private address. Normal rules apply.")
                sys.exit(0)
        except ValueError:
            pass
        if host == "localhost" or host.endswith((".localhost", ".local", ".test")):
            print(f"NON-PRODUCTION: {host} is local. Normal rules apply.")
            sys.exit(0)
        for name, url in cfg.get("environments", {}).items():
            if host_of(url) == host:
                if name.lower() in ("production", "prod", "live"):
                    refuse([f"{host} is the '{name}' environment but is not listed in production.hosts"])
                print(f"NON-PRODUCTION: {host} is the '{name}' environment in {cfg_path}. Normal rules apply.")
                sys.exit(0)
        if NONPROD_LABEL.search(host):
            print(f"NON-PRODUCTION: {host} looks like a non-production host. Normal rules apply.")
            sys.exit(0)
        print(f"UNKNOWN: {host} is not a known environment. Ask the user whether it is a live domain.")
        print("If it is live, or they are not sure, treat it as REFUSED until it is added to production.hosts.")
        sys.exit(2)

    reasons = []
    tz_name = cfg.get("timezone", "UTC")
    tz = ZoneInfo(tz_name) if ZoneInfo else None
    now = dt.datetime.now(tz) if tz else dt.datetime.now()
    if prod.get("mode") != "passive":
        reasons.append(f'production.mode is "{prod.get("mode", "off")}"; only "passive" is supported')
    for field in ("approved_by", "approval_ref", "contact"):
        if not str(prod.get(field, "")).strip():
            reasons.append(f"production.{field} is empty")
    try:
        expires = dt.date.fromisoformat(prod.get("expires", ""))
        if expires < now.date():
            reasons.append(f"authorisation expired on {expires}")
    except ValueError:
        reasons.append('production.expires must be a date like "2026-12-31"')
    windows = prod.get("windows") or []
    try:
        if windows and not in_window(now, windows):
            reasons.append(f"outside the approved test window ({now:%a %H:%M} {tz_name})")
    except (KeyError, ValueError):
        reasons.append('production.windows entries need "start" and "end" like "01:00"')
    if reasons:
        refuse(reasons)

    print(json.dumps({
        "result": "ALLOWED production-passive",
        "host": host,
        "approved_by": prod["approved_by"],
        "approval_ref": prod["approval_ref"],
        "expires": prod["expires"],
        "contact": prod["contact"],
        "max_rps": prod.get("max_rps", 2),
        "max_requests": prod.get("max_requests", 500),
        "checked_at": now.isoformat(timespec="minutes"),
    }, indent=2))
    sys.exit(10)


if __name__ == "__main__":
    main()
