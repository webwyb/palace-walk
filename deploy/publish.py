#!/usr/bin/python3
"""Install a specific, checksum-pinned Palace Walk release, or reuse it for rollback."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import fcntl
import gzip
import hashlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import zipfile


ROOT = Path('/srv/palace-walk')
SOURCE = 'https://github.com/webwyb/palace-walk/releases/download/site-'
HOST = 'yunyou.binnwu.top'
MAX_SIZE = 32 * 1024 * 1024
CHUNK = 256 * 1024


def digest(data):
    return hashlib.sha256(data).hexdigest()


def download(url, limit, *extra):
    command = [
        'curl', '-q', '--http1.1', '--fail', '--location', '--silent',
        '--proto', '=https', '--proto-redir', '=https', '--max-redirs', '4',
        '--max-filesize', str(limit), '--connect-timeout', '10', '--max-time', '60',
        *extra, url
    ]
    # Do not let a failed retry append partial output to the page.
    for _ in range(4):
        response = subprocess.run(command, stdout=subprocess.PIPE)
        if response.returncode == 0 and len(response.stdout) <= limit:
            return response.stdout
    raise RuntimeError(f'Download incomplete (curl {response.returncode}). Retry the same release.')


def release_asset(url):
    # Resolve GitHub's public redirect once instead of repeating it for each range.
    command = [
        'curl', '-q', '--http1.1', '--fail', '--silent', '--head', '--proto', '=https',
        '--connect-timeout', '8', '--max-time', '20', '--output', '/dev/null',
        '--write-out', '%{redirect_url}', url
    ]
    for _ in range(3):
        response = subprocess.run(command, stdout=subprocess.PIPE, text=True)
        if response.returncode == 0:
            if response.stdout.startswith('https://release-assets.githubusercontent.com/'):
                return response.stdout
            break
    return url


def fetch_page(releases, url, manifest, fetch):
    """Keep complete ranges across interrupted transfers. Never serve partial data."""
    size = manifest.get('gzip_bytes')
    expected = manifest.get('gzip_sha256')
    if type(size) is not int or not 1 <= size <= MAX_SIZE:
        raise ValueError('Invalid compressed size')
    if not isinstance(expected, str) or not re.fullmatch('[a-f0-9]{64}', expected):
        raise ValueError('Invalid gzip digest')
    if size <= CHUNK:
        return fetch(url, size)
    if fetch is download:
        url = release_asset(url)
    parts = releases / ('.parts-' + expected)
    parts.mkdir(exist_ok=True, mode=0o700)
    offsets = range(0, size, CHUNK)

    def part(start):
        length = min(CHUNK, size - start)
        path = parts / str(start)
        if path.is_file() and path.stat().st_size == length:
            return path.read_bytes()
        block = fetch(url, length, '--range', f'{start}-{start + length - 1}')
        if len(block) != length:
            raise ValueError('Incomplete release range')
        path.write_bytes(block)
        return block

    with ThreadPoolExecutor(max_workers=8) as pool:
        blocks = [pool.submit(part, start) for start in offsets]
        data = b''.join(block.result() for block in blocks)
    for offset in offsets:
        (parts / str(offset)).unlink()
    parts.rmdir()
    if digest(data) != expected:
        raise ValueError('Incorrect assembled gzip digest')
    return data


def verify(manifest, zipped, sha, checksum):
    if manifest.get('sha') != sha or manifest.get('sha256') != checksum:
        raise ValueError('Unexpected commit or HTML checksum')
    size = manifest.get('bytes')
    if type(size) is not int or not 1 <= size <= MAX_SIZE:
        raise ValueError('Invalid page size')
    if len(zipped) != manifest.get('gzip_bytes') or digest(zipped) != manifest.get('gzip_sha256'):
        raise ValueError('Incorrect gzip file')
    with gzip.GzipFile(fileobj=io.BytesIO(zipped)) as f:
        page = f.read(size + 1)
    if len(page) != size or digest(page) != checksum or b'id="world"' not in page:
        raise ValueError('Incorrect page')
    return page


def local_package(path, sha, checksum):
    """Verify an offline site ZIP without extracting any user-provided filenames."""
    with zipfile.ZipFile(path) as archive:
        if archive.namelist() != ['index.html'] or archive.getinfo('index.html').file_size > MAX_SIZE:
            raise ValueError('Expected the standalone site ZIP')
        with archive.open('index.html') as f:
            page = f.read(MAX_SIZE + 1)
    if len(page) > MAX_SIZE or digest(page) != checksum:
        raise ValueError('HTML does not match the specified release')
    zipped = gzip.compress(page, compresslevel=9, mtime=0)
    metadata = dict(sha=sha, sha256=checksum, bytes=len(page),
                    gzip_sha256=digest(zipped), gzip_bytes=len(zipped))
    return (json.dumps(metadata, indent=2) + '\n').encode(), zipped


def stage(releases, sha, checksum, fetch, site_zip):
    target = releases / sha
    if target.exists():
        if target.is_symlink() or not target.is_dir():
            raise ValueError('Unexpected release path')
        metadata = (target / 'version.json').read_bytes()
        zipped = (target / 'index.html.gz').read_bytes()
        page = verify(json.loads(metadata), zipped, sha, checksum)
        if page != (target / 'index.html').read_bytes():
            raise ValueError('Existing page does not match the release')
        return target

    if site_zip:
        metadata, zipped = local_package(site_zip, sha, checksum)
    else:
        url = SOURCE + sha + '/'
        metadata = fetch(url + 'version.json', 2048)
        manifest = json.loads(metadata)
        if manifest.get('sha') != sha or manifest.get('sha256') != checksum:
            raise ValueError('Release mismatch')
        zipped = fetch_page(releases, url + 'index.html.gz', manifest, fetch)
    page = verify(json.loads(metadata), zipped, sha, checksum)
    with tempfile.TemporaryDirectory(prefix='.stage-', dir=releases) as temp:
        ready = Path(temp) / 'site'
        ready.mkdir(mode=0o755)
        for name, content in [('version.json', metadata), ('index.html.gz', zipped), ('index.html', page)]:
            (ready / name).write_bytes(content)
            (ready / name).chmod(0o644)
        ready.rename(target)
    return target


def health(sha, checksum):
    args = ['--noproxy', '*', '--resolve', HOST + ':443:127.0.0.1']
    version = json.loads(download('https://' + HOST + '/version.json', 2048, *args))
    data = download('https://' + HOST + '/', MAX_SIZE, *args, '--compressed')
    if version.get('sha') != sha or digest(data) != checksum:
        raise RuntimeError('HTTPS check failed')


def publish(root, sha, checksum, *, initial=False, fetch=download, check=health, site_zip=None):
    if not re.fullmatch('[a-f0-9]{40}', sha) or not re.fullmatch('[a-f0-9]{64}', checksum):
        raise ValueError('Expected commit SHA and HTML SHA-256')
    root.mkdir(exist_ok=True, mode=0o755)
    releases = root / 'releases'
    releases.mkdir(exist_ok=True, mode=0o755)
    with (root / '.publish.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        current = root / 'current'
        previous = os.readlink(current) if current.is_symlink() else None
        if previous is None and current.exists():
            raise ValueError('current must be a symlink')
        if initial and previous is not None:
            raise ValueError('Use --initial only before first HTTPS configuration')
        target = stage(releases, sha, checksum, fetch, site_zip)

        def switch(link):
            with tempfile.TemporaryDirectory(prefix='.swap-', dir=root) as temp:
                new = Path(temp) / 'current'
                new.symlink_to(link)
                os.replace(new, current)

        switch(target.relative_to(root))
        if not initial:
            try:
                check(sha, checksum)
            except BaseException:
                if previous is not None:
                    switch(previous)
                else:
                    current.unlink()
                raise
        print('Active version', sha, checksum)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('sha')
    parser.add_argument('sha256')
    parser.add_argument('--site-zip', type=Path, help='Use a local palace-walk-site.zip with the same HTML digest')
    parser.add_argument('--initial', action='store_true', help='Stage the very first release before enabling HTTPS')
    args = parser.parse_args()
    os.umask(0o022)
    publish(ROOT, args.sha, args.sha256, initial=args.initial, site_zip=args.site_zip)
