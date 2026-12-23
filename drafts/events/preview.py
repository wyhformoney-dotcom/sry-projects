"""Build an isolated, non-production copy of the events draft."""
from pathlib import Path
import shutil
import sys

root = Path(__file__).resolve().parent
target = Path(sys.argv[1]).resolve()
if target.is_relative_to(root.parents[1]):
    raise SystemExit("Choose an output path outside the website repository")
target.mkdir(exist_ok=True, parents=True)
html = (root / 'events.html.in').read_text().replace('../../assets/navigation.css', 'navigation.css')
shutil.copyfile(root.parents[1] / 'assets/navigation.css', target / 'navigation.css')
shutil.copyfile(root / 'events.js', target / 'events.js')
shutil.copytree(root / 'images', target / 'images', dirs_exist_ok=True)
(target / 'index.html').write_text(html)
