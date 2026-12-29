"""Check an unpacked, licensed GameAudioGDC collection locally. No downloads or writes."""
import argparse
from collections import defaultdict
import hashlib
import os
from pathlib import Path
import unicodedata
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]


def short_name(filename):
    # ZIP tools can alter punctuation, Unicode composition and case.
    return ''.join(c for c in unicodedata.normalize('NFKC', filename).casefold()
                   if c.isalnum())


def original(ref):
    return unquote(ref[0]).replace('/individual/', '/', 1)


def matches(file, ref):
    # REFS records [start, end) in bytes. Powertrain hashes the entire WAV.
    start, end = (ref[1], ref[2]) if len(ref) == 7 else (0, file.stat().st_size)
    if not 0 <= start < end <= file.stat().st_size:
        return False
    h = hashlib.sha256()
    with file.open('rb') as f:
        f.seek(start)
        remaining = end - start
        while remaining:
            block = f.read(min(remaining, 1024 * 1024))
            if not block:
                return False
            h.update(block)
            remaining -= len(block)
    return h.hexdigest() == ref[-1]


def locate(folder, refs):
    base = folder.resolve()
    if not base.is_dir() or base.is_relative_to(ROOT) or ROOT.is_relative_to(base):
        raise ValueError('Use a separate private folder for the unpacked licensed bundles.')
    names = defaultdict(list)
    for parent, dirs, files in os.walk(base):
        # Do not follow shortcuts into unrelated collections.
        dirs[:] = [d for d in dirs if not (Path(parent) / d).is_symlink()
                   and (Path(parent) / d).resolve().is_relative_to(base)]
        for name in files:
            if name.lower().endswith('.wav'):
                file = Path(parent) / name
                if not file.is_symlink() and file.is_file():
                    names[short_name(name)].append(file)
    selected, errors = {}, []
    for key, ref in refs.items():
        hint = original(ref)
        options = names[short_name(hint.rsplit('/', 1)[-1])]
        file = next((f for f in options if matches(f, ref)), None)
        if file is None:
            errors.append(('hash mismatch' if options else 'missing') + '  ' + hint)
        else:
            selected[key] = file
    if errors:
        raise ValueError('Source check failed. Verify your original extracts.\n' + '\n'.join(errors))
    return selected


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--list', action='store_true', help='List the required recordings and hashes.')
    mode.add_argument('--folder', type=Path, help='Root of already licensed and extracted WAV files.')
    args = parser.parse_args()

    from footwork import REFS as footsteps
    from streetscape import REFS as city
    from powertrain import RECORDINGS as cars
    entries = {group + '/' + key: ref
               for group, refs in [('footwork', footsteps), ('streetscape', city), ('car', cars)]
               for key, ref in refs.items()}
    if args.list:
        for key, ref in entries.items():
            scope = f'[{ref[1]},{ref[2]})' if len(ref) == 7 else 'full'
            print(key, original(ref), scope, ref[-1], sep='\t')
        return
    try:
        print(len(locate(args.folder, entries)), 'recording checks passed')
    except ValueError as error:
        parser.error(str(error))


if __name__ == '__main__':
    main()
