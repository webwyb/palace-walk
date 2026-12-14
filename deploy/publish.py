#!/usr/bin/python3
"""Install a specific, checksum-pinned Palace Walk release, or reuse it for rollback."""
import argparse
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


ROOT = Path('/srv/palace-walk')
SOURCE = 'https://github.com/webwyb/palace-walk/releases/download/site-'
HOST = 'yunyou.binnwu.top'
MAX_SIZE = 32 * 1024 * 1024


def digest(data):
    return hashlib.sha256(data).hexdigest()


def download(url, limit, *extra):
    command = [
        'curl', '-q', '--fail', '--location', '--silent', '--show-error',
        '--proto', '=https', '--proto-redir', '=https', '--max-redirs', '4',
        '--max-filesize', str(limit), '--connect-timeout', '8', '--max-time', '90',
        *extra, url
    ]
    # Do not let a failed retry append partial output to the page.
    for attempt in range(3):
        response = subprocess.run(command, stdout=subprocess.PIPE)
        if response.returncode == 0 and len(response.stdout) <= limit:
            return response.stdout
    raise RuntimeError('Download failed or exceeds size limit')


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


def stage(releases, sha, checksum, fetch):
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

    url = SOURCE + sha + '/'
    metadata = fetch(url + 'version.json', 2048)
    manifest = json.loads(metadata)
    if manifest.get('sha') != sha or manifest.get('sha256') != checksum:
        raise ValueError('Release mismatch')
    zipped = fetch(url + 'index.html.gz', MAX_SIZE)
    page = verify(manifest, zipped, sha, checksum)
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


def publish(root, sha, checksum, *, initial=False, fetch=download, check=health):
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
        target = stage(releases, sha, checksum, fetch)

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
    parser.add_argument('--initial', action='store_true', help='Stage the very first release before enabling HTTPS')
    args = parser.parse_args()
    os.umask(0o022)
    publish(ROOT, args.sha, args.sha256, initial=args.initial)
