"""Build separate portable source and static-host ZIPs without a Git dependency."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
out = root / 'release'
page = root / 'dist' / 'index.html'
if not page.is_file():
    raise SystemExit('Run npm run build first.')
out.mkdir(exist_ok=True)

# Deliberately omit credentials, optional fonts, previews, dependencies and build output.
files = [root / item for item in ('.gitattributes', '.gitignore', '.nvmrc', 'README.md',
                                  '.github/workflows/ci.yml', 'deploy/nginx.conf',
                                  'deploy/renew.sh', 'deploy/enable-site.sh',
                                  'package.json', 'package-lock.json')]
suffixes = {'.py', '.cpp', '.mjs', '.js', '.png', '.webp', '.css', '.txt', '.md', '.html'}
for folder in ('src', 'tools', 'assets', 'tests', 'references', 'deploy'):
    for path in sorted((root / folder).rglob('*')):
        if path.is_file() and not path.is_symlink() and path.suffix in suffixes:
            files.append(path)

def pack(name, entries):
    dest = out / name
    with ZipFile(dest, 'w', compression=ZIP_DEFLATED, compresslevel=7) as package:
        for path, key in entries:
            package.write(path, key)
    with ZipFile(dest) as package:
        if package.testzip() is not None:
            raise RuntimeError(f'Invalid ZIP: {dest}')
    print(f'{len(entries)} files · {dest.relative_to(root)} · {dest.stat().st_size/1048576:.2f} MiB')

pack('palace-walk-source.zip', [(p, 'palace-walk/' + p.relative_to(root).as_posix()) for p in files])
pack('palace-walk-site.zip', [(page, 'index.html')])
