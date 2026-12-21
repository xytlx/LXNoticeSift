"""Build a local distribution from an explicit allowlist, without external libraries."""
from pathlib import Path
import hashlib
import json
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
EXTENSION = [
    'manifest.json', 'core.js', 'filters.js', 'content.js',
    'icons/16.png', 'icons/32.png', 'icons/48.png', 'icons/128.png'
]
SOURCE = [
    'CHROMEWEBSTORE.md', 'RIGHTS.md',
    '.gitattributes', '.gitignore', 'CHANGELOG.md', 'LICENSE', 'README.md', 'package.json',
    'XytlxNoticeSift.html', 'demo/demo.js', 'demo/index.html', 'demo/style.css',
    'docs/INSTALL.txt', 'docs/TESTING.md', 'docs/demo.png', 'docs/extension.png',
    'tests/core.test.cjs', 'tests/browser.cjs', 'tests/demo.cjs', 'tests/extension.cjs',
    'tests/inbox.html', 'tests/release.py', 'tools/build.cjs', 'tools/icons.cjs', 'tools/package.py',
    *('extension/'+file for file in EXTENSION)
]


def pack(target, mapping):
    with zipfile.ZipFile(target, 'x') as archive:
        for name in sorted(mapping):
            file = ROOT / mapping[name]
            if file.is_symlink() or not file.resolve().is_relative_to(ROOT):
                raise ValueError('Unexpected source path')
            info = zipfile.ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, file.read_bytes(), zipfile.ZIP_DEFLATED, compresslevel=9)


def build():
    subprocess.run(['node','tools/build.cjs','--check'], check=True, cwd=ROOT)
    version = json.loads((ROOT/'extension/manifest.json').read_text(encoding='utf8'))['version']
    out = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else ROOT.parent / ('XytlxNoticeSift-'+version)
    out.mkdir(parents=True, exist_ok=True)
    if any(out.iterdir()):
        raise FileExistsError('Choose an empty output folder')
    ext = {name:'extension/'+name for name in EXTENSION}
    ext.update({'LICENSE':'LICENSE', 'INSTALL.txt':'docs/INSTALL.txt'})
    pack(out/'XytlxNoticeSift-Extension.zip', ext)
    pack(out/'XytlxNoticeSift-Source.zip', {name:name for name in SOURCE})
    (out/'XytlxNoticeSift.html').write_bytes((ROOT/'XytlxNoticeSift.html').read_bytes())
    sums = ''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+f.name+'\n' for f in sorted(out.iterdir()))
    (out/'SHA256SUMS.txt').write_text(sums, encoding='utf8', newline='\n')
    print(sums)


if __name__=='__main__':
    build()
