#!/usr/bin/env python3
"""
Builds the two network lists the report form checks (worker/src/blocklist.js)
and stores them in their own private R2 bucket:
  tor.bin  addresses of running Tor exit relays, IPv4 and IPv6 (Tor Project, Onionoo),
           plus the networks in MANUAL_TOR
  vpn.bin  networks of known VPN providers (X4BNet/lists_vpn)

Format: 32-byte records, sorted and merged: first address, last address, 16 bytes
each, big-endian; IPv4 as ::ffff:a.b.c.d. The Worker searches it without parsing.

Every download is untrusted. A list that is too short, has a malformed line or a
huge network, or shrank by more than half is not stored: the previous one stays.
Prints nothing (public logs); exit code 1 = at least one list was not refreshed.

Usage: refresh_lists.py            download, build, store in R2
       refresh_lists.py --local D  store in directory D instead
Environment: R2_ACCOUNT_ID, LISTS_R2_ACCESS_KEY_ID, LISTS_R2_SECRET_ACCESS_KEY, LISTS_R2_BUCKET
"""
import ipaddress
import json
import os
import sys
import urllib.request

ONIONOO = "https://onionoo.torproject.org/details?flag=Exit&running=true&fields=or_addresses,exit_addresses"
X4B = "https://raw.githubusercontent.com/X4BNet/lists_vpn/main/output/vpn/"
# Added to tor.bin by hand: whole networks of Tor exit operators, so a new relay
# there counts before the Tor Project lists it.
MANUAL_TOR = [
    "192.42.116.0/24",  # AS215125 Church of Cyberology (RIPE: TOR-EXIT-AND-MORE)
    "2001:67c:e60::/48",  # AS215125, same operator
]
MAX_DOWNLOAD = 20 * 1024 * 1024
RECORD = 32
MAPPED = 0xFFFF << 32  # ::ffff:0:0
# Fewest entries a plausible list has (December 2026: Tor 2400 together, VPN 11423 + 752).
MIN_TOR = {4: 500, 6: 200}
MIN_VPN = {4: 5000, 6: 300}
# Broadest network accepted (December 2026: /16 and /29).
BROADEST = {4: 14, 6: 26}


class BadList(Exception):
    pass


def download(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (list refresh)"})
    with urllib.request.urlopen(req, timeout=60) as res:
        data = res.read(MAX_DOWNLOAD + 1)
    if len(data) > MAX_DOWNLOAD:
        raise BadList("too large")
    return data.decode("utf-8")


def parse_tor(text):
    """Exit relays -> networks. exit_addresses lists only IPv4, so the IPv6 side
    comes from or_addresses ("1.2.3.4:9001", "[2001:db8::1]:9001")."""
    nets = set()
    for relay in json.loads(text)["relays"]:
        hosts = [a.rsplit(":", 1)[0].strip("[]") for a in relay.get("or_addresses", [])]
        for host in hosts + relay.get("exit_addresses", []):
            nets.add(ipaddress.ip_network(host))
    return nets | {ipaddress.ip_network(n) for n in MANUAL_TOR}


def parse_cidrs(text):
    return {ipaddress.ip_network(line.strip()) for line in text.splitlines() if line.strip()}


def build(nets, minimum):
    for version, least in minimum.items():
        if sum(n.version == version for n in nets) < least:
            raise BadList("too short")
    if any(n.prefixlen < BROADEST[n.version] for n in nets):
        raise BadList("network too broad")
    ranges = []
    for n in nets:
        if not n.is_global:  # private and reserved ranges have no business here
            continue
        base = MAPPED if n.version == 4 else 0
        ranges.append((base + int(n.network_address), base + int(n.broadcast_address)))
    merged = []
    for start, end in sorted(ranges):
        if merged and start <= merged[-1][1] + 1:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return b"".join(s.to_bytes(16, "big") + e.to_bytes(16, "big") for s, e in merged)


class R2Store:
    def __init__(self):
        import boto3
        from botocore.config import Config

        self.bucket = os.environ["LISTS_R2_BUCKET"]
        self.s3 = boto3.client(
            "s3",
            endpoint_url=f"https://{os.environ['R2_ACCOUNT_ID']}.r2.cloudflarestorage.com",
            aws_access_key_id=os.environ["LISTS_R2_ACCESS_KEY_ID"],
            aws_secret_access_key=os.environ["LISTS_R2_SECRET_ACCESS_KEY"],
            region_name="auto",
            config=Config(signature_version="s3v4", retries={"max_attempts": 3}),
        )

    def size(self, key):
        # a listing, not a HEAD: a missing object is then not an error to interpret
        found = self.s3.list_objects_v2(Bucket=self.bucket, Prefix=key).get("Contents", [])
        return next((o["Size"] for o in found if o["Key"] == key), 0)

    def put(self, key, body):
        self.s3.put_object(Bucket=self.bucket, Key=key, Body=body, ContentType="application/octet-stream")


class DirStore:
    def __init__(self, root):
        self.root = root

    def size(self, key):
        path = os.path.join(self.root, key)
        return os.path.getsize(path) if os.path.exists(path) else 0

    def put(self, key, body):
        with open(os.path.join(self.root, key), "wb") as f:
            f.write(body)


def refresh(store, fetch=download):
    """Each list on its own: one bad source does not hold back the other."""
    sources = {
        "tor.bin": lambda: build(parse_tor(fetch(ONIONOO)), MIN_TOR),
        "vpn.bin": lambda: build(parse_cidrs(fetch(X4B + "ipv4.txt")) | parse_cidrs(fetch(X4B + "ipv6.txt")), MIN_VPN),
    }
    failed = 0
    for key, make in sources.items():
        try:
            data = make()
            if len(data) * 2 < store.size(key):
                raise BadList("shrank by more than half")
            store.put(key, data)
        except Exception:
            failed += 1
    return failed


def main(argv):
    store = DirStore(argv[argv.index("--local") + 1]) if "--local" in argv else R2Store()
    return 1 if refresh(store) else 0


if __name__ == "__main__":
    try:
        code = main(sys.argv[1:])
    except BaseException:
        code = 1  # no traceback: the log is public
    sys.exit(code)
