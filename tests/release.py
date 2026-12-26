"""Verify the three artifacts against the local source. Only run on trusted builds."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]).resolve()
ASSETS = {'LXNoticeSift.html', 'LXNoticeSift-Extension.zip', 'LXNoticeSift-Source.zip'}
SUMS = 'SHA256SUMS.txt'


def check(condition, message):
    if not condition:
        raise ValueError(message)


def verify():
    check({file.name for file in OUT.iterdir()} == ASSETS | {SUMS}, 'unexpected or missing assets')
    for file in OUT.iterdir():
        check(file.is_file() and not file.is_symlink(), 'unsafe file')
    want = {hashlib.sha256((OUT / n).read_bytes()).hexdigest() + '  ' + n for n in ASSETS}
    lines = (OUT / SUMS).read_text(encoding='utf8').splitlines()
    check(len(lines) == len(want) and set(lines) == want, 'bad checksum list')
    check((OUT / 'LXNoticeSift.html').read_bytes() == (ROOT / 'LXNoticeSift.html').read_bytes(), 'HTML drift')
    tracked = subprocess.check_output(['git','ls-files','-z'], cwd=ROOT).decode().strip(chr(0)).split(chr(0))
    source = {n: ROOT / n for n in tracked}
    ext = {k[10:]: v for k, v in source.items() if k.startswith('extension/')}
    ext['RIGHTS.md'] = ROOT / 'RIGHTS.md'
    folder = 'LXNoticeSift-' + json.loads((ROOT/'package.json').read_text(encoding='utf8'))['version']
    source = {folder + '/' + key:file for key,file in source.items()}
    ext['LICENSE'] = ROOT / 'LICENSE'
    ext['INSTALL.txt'] = ROOT / 'docs/INSTALL.txt'
    dest = ROOT / '.qa'
    dest.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest, prefix='unpacked-') as tmp:
        temp = Path(tmp)
        for name, files in [('Source',source),('Extension',ext)]:
            with zipfile.ZipFile(OUT / f'LXNoticeSift-{name}.zip') as archive:
                entries = archive.namelist()
                check(len(entries) == len(set(n.casefold() for n in entries)), 'duplicate paths')
                check(set(entries)==set(files), f'{name} file list mismatch {set(entries)^set(files)}')
                for n in entries:
                    member = Path(n)
                    check(not member.is_absolute() and not member.drive and not {'..','.qa','.git','node_modules'} & set(member.parts), 'unexpected path')
                    check('\\' not in n and ':' not in n and not n.startswith('/'), 'unsafe name')
                    check(archive.getinfo(n).external_attr >> 28 != 10, 'unexpected link')
                    check(archive.read(n)==files[n].read_bytes(), 'changed bytes in '+n)
                archive.extractall(temp / name)
                print('Verified',name,len(entries),'files',flush=True)
        manifest = json.loads((temp/'Extension/manifest.json').read_text(encoding='utf8'))
        check(manifest['manifest_version']==3 and manifest.get('permissions') == ['storage']
              and not manifest.get('host_permissions') and not manifest.get('background'), 'unexpected capabilities')
        check([item['matches'] for item in manifest['content_scripts']]==[['https://github.com/*']], 'unexpected site')
        check(manifest['version'] == json.loads((temp/'Source'/folder/'package.json').read_text())['version'], 'version mismatch')
        for size,file in manifest['icons'].items():
            png = (temp/'Extension'/file).read_bytes()
            check(png[:8]==bytes.fromhex('89504e470d0a1a0a') and png[16:24]==int(size).to_bytes(4,'big')*2, 'bad icon')
        source_dir = temp/'Source'/folder
        def node(*args):
            subprocess.run(['node', *args], check=True, cwd=source_dir)
        node('--test')
        node('tools/build.cjs')
        check((source_dir/'LXNoticeSift.html').read_bytes()==(OUT/'LXNoticeSift.html').read_bytes(),'build drift')
        demo_dir = temp/'离线 试用'
        demo_dir.mkdir()
        standalone = demo_dir/'LXNoticeSift.html'
        standalone.write_bytes((OUT/'LXNoticeSift.html').read_bytes())
        node('tests/demo.cjs',standalone)
        node('tests/extension.cjs',temp/'Extension')
    print('PASS SHA-256, both ZIPs, rebuild, moved file and unpacked MV3 extension')


if __name__ == '__main__':
    verify()
