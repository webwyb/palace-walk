"""Use a temporary site to test activation, rejection and recovery without network access."""
import gzip
import json
from pathlib import Path
import sys
import tempfile
import unittest
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'deploy'))
from publish import CHUNK, MAX_SIZE, digest, fetch_page, publish


class PublishTest(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)
        self.current = self.root / 'current'
        self.calls = []
        self.first = self.create('a')
        self.second = self.create('b')
        self.activate(self.first, initial=True)

    def create(self, key):
        page = b'<canvas id="world"></canvas>' + key.encode()
        zipped = gzip.compress(page)
        meta = dict(sha=key * 40, sha256=digest(page), bytes=len(page),
                    gzip_sha256=digest(zipped), gzip_bytes=len(zipped))
        return meta, zipped

    def activate(self, release, initial=False, check=None):
        meta, data = release

        def fetch(url, limit):
            self.calls.append(url)
            return data if url.endswith('.gz') else json.dumps(meta).encode()

        publish(self.root, meta['sha'], meta['sha256'], initial=initial, fetch=fetch,
                check=check or (lambda sha, checksum: self.assertEqual(self.active(), sha)))

    def active(self):
        return json.loads((self.current / 'version.json').read_text())['sha']

    def test_upgrades_and_local_rollback(self):
        self.activate(self.second)
        self.assertEqual(self.active(), 'b' * 40)
        self.calls.clear()
        self.activate(self.first)
        self.assertEqual(self.active(), 'a' * 40)
        self.assertEqual(self.calls, [])

    def test_resume_only_missing_ranges(self):
        data = b'a' * CHUNK + b'b' * CHUNK + b'c' * 79
        meta = dict(gzip_bytes=len(data), gzip_sha256=digest(data))
        received = []

        def partial(url, limit, flag, interval):
            self.assertEqual(flag, '--range')
            start, end = map(int, interval.split('-'))
            self.assertEqual(limit, end - start + 1)
            received.append(start)
            if start == CHUNK and received.count(start) == 1:
                raise RuntimeError('Timed out')
            return data[start:end + 1]

        with self.assertRaises(RuntimeError):
            fetch_page(self.root, 'test', meta, partial)
        self.assertEqual(fetch_page(self.root, 'test', meta, partial), data)
        self.assertEqual(received.count(0), 1)
        self.assertEqual(received.count(CHUNK), 2)
        self.assertEqual(received.count(2 * CHUNK), 1)
        self.assertFalse(list(self.root.glob('.parts-*')))

    def test_reject_wrong_ranges(self):
        meta = dict(gzip_bytes=CHUNK + 1, gzip_sha256='0' * 64)
        with self.assertRaises(ValueError):
            fetch_page(self.root, 'test', meta, lambda url, limit, *args: b'x' * limit)
        self.assertFalse(list(self.root.glob('.parts-*')))

    def test_broken_download(self):
        meta, data = self.second
        with self.assertRaises(ValueError):
            self.activate((meta, data[:-1]))
        self.assertEqual(self.active(), 'a' * 40)

    def test_verified_local_package(self):
        path = self.root / 'site.zip'
        meta, zipped = self.second
        with zipfile.ZipFile(path, 'w') as archive:
            archive.writestr('index.html', gzip.decompress(zipped))
        with self.assertRaises(ValueError):
            publish(self.root, meta['sha'], '0' * 64, site_zip=path)
        self.assertEqual(self.active(), 'a' * 40)
        publish(self.root, meta['sha'], meta['sha256'], site_zip=path,
                check=lambda sha, checksum: self.assertEqual(sha, self.active()))
        self.assertEqual(self.active(), 'b' * 40)

    def test_reject_other_archive_entries(self):
        path = self.root / 'site.zip'
        with zipfile.ZipFile(path, 'w') as archive:
            archive.writestr('index.html', b'page')
            archive.writestr('other.txt', b'other')
        with self.assertRaises(ValueError):
            publish(self.root, 'b' * 40, digest(b'page'), site_zip=path)
        self.assertEqual(self.active(), 'a' * 40)

    def test_unexpected_content(self):
        meta, data = self.second
        meta['sha256'] = '0' * 64
        with self.assertRaises(ValueError):
            self.activate((meta, data))
        self.assertEqual(self.active(), 'a' * 40)

    def test_size_limits(self):
        meta, data = self.second
        for size in (0, 7, MAX_SIZE + 1):
            meta['bytes'] = size
            with self.assertRaises(ValueError):
                self.activate((meta, data))
        self.assertEqual(self.active(), 'a' * 40)

    def test_bad_path(self):
        self.second[0]['sha'] = '../../bad'
        with self.assertRaises(ValueError):
            self.activate(self.second)
        self.assertEqual(self.active(), 'a' * 40)

    def test_failed_check_restores_previous_page(self):
        def fail(sha, checksum):
            self.assertEqual(self.active(), 'b' * 40)
            raise RuntimeError('HTTPS failed')

        with self.assertRaises(RuntimeError):
            self.activate(self.second, check=fail)
        self.assertEqual(self.active(), 'a' * 40)
        self.assertEqual((self.current / 'index.html').read_bytes(), gzip.decompress(self.first[1]))

    def test_cannot_bypass_check_on_upgrade(self):
        with self.assertRaises(ValueError):
            self.activate(self.second, initial=True)
        self.assertEqual(self.active(), 'a' * 40)

    def test_check_local_copy_before_rollback(self):
        self.activate(self.second)
        previous = self.root / 'releases' / ('a' * 40)
        (previous / 'index.html').write_bytes(b'changed')
        with self.assertRaises(ValueError):
            self.activate(self.first)
        self.assertEqual(self.active(), 'b' * 40)


if __name__ == '__main__':
    unittest.main()
