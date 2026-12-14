"""Package only the self-contained page, with digests for server-side verification."""
import gzip
import hashlib
import json
import re
import sys
from pathlib import Path


def package(root, sha):
    if not re.fullmatch('[a-f0-9]{40}', sha):
        raise ValueError('Expected a full Git commit SHA')
    page = (root / 'dist/index.html').read_bytes()
    if b'id="world"' not in page or b'id="reset-view"' not in page:
        raise ValueError('Missing palace page')
    out = root / 'release/site'
    out.mkdir(parents=True, exist_ok=True)
    if any(p.name not in {'version.json', 'index.html.gz'} or p.is_symlink() for p in out.iterdir()):
        raise ValueError('Unexpected entry in release/site')
    data = gzip.compress(page, compresslevel=9, mtime=0)
    assert gzip.decompress(data) == page
    manifest = {
        'sha': sha, 'sha256': hashlib.sha256(page).hexdigest(), 'bytes': len(page),
        'gzip_sha256': hashlib.sha256(data).hexdigest(), 'gzip_bytes': len(data),
    }
    (out / 'index.html.gz').write_bytes(data)
    (out / 'version.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf8')
    print(json.dumps(manifest))


if __name__ == '__main__':
    package(Path(__file__).resolve().parents[1], sys.argv[1])
