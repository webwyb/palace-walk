"""Use a temporary site to test activation, rejection and recovery without network access."""
import gzip
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'deploy'))
from publish import MAX_SIZE, digest, publish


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

    def test_broken_download(self):
        meta, data = self.second
        with self.assertRaises(ValueError):
            self.activate((meta, data[:-1]))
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
