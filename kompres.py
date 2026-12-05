# Resize photos in media/, convert them to WebP and update the code.
# Run from inside the website folder:  python3 kompres.py
import re, shutil, time
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    raise SystemExit("Pillow belum terpasang. Jalankan: python3 -m pip install Pillow")

root = Path.cwd()
if not (root / "index.html").exists() or not (root / "media").is_dir():
    raise SystemExit("Jalankan dari folder website (yang ada index.html dan media).")

# originals are moved here, outside the website folder
backup = root.parent / f"{root.name}-foto-asli-{time.strftime('%Y%m%d-%H%M%S')}"
done, before, after = {}, 0, 0

for f in sorted((root / "media").rglob("*")):
    if f.suffix.lower() not in (".jpg", ".jpeg", ".png"):
        continue
    new = f.with_suffix(".webp")
    if new.exists():
        print("DILEWATI (sudah ada .webp dengan nama sama):", f.relative_to(root))
        continue
    try:
        im = ImageOps.exif_transpose(Image.open(f))
        im = im.convert("RGBA" if im.has_transparency_data else "RGB")
        limit = 320 if "thumbs" in f.parts else 2000
        im.thumbnail((limit, limit), Image.LANCZOS)
        im.save(new, "WEBP", quality=82, method=6)
    except Exception as e:
        print("GAGAL:", f.relative_to(root), e)
        continue
    old_size, new_size = f.stat().st_size, new.stat().st_size
    before += old_size
    after += new_size
    done[f.relative_to(root).as_posix()] = new.relative_to(root).as_posix()
    keep = backup / f.relative_to(root)
    keep.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(f, keep)
    print(f"{f.relative_to(root)}  {old_size // 1024} KB -> {new_size // 1024} KB")

def swap_names(block, folder):
    """swap bare file names such as "1.png" that live in the given folder"""
    def one(m):
        old = f"{folder}/{m[1]}"
        return f'"{Path(done[old]).name}"' if old in done else m[0]
    return re.sub(r'"([^"/\n]+\.(?:jpe?g|png))"', one, block, flags=re.I)

changed = []
for page in [*root.glob("*.html"), *root.glob("*.css"), *root.glob("*.js")]:
    text = original = page.read_text(encoding="utf-8")
    # full paths, e.g. media/thumbs/name.jpg
    for old, new in done.items():
        text = re.sub(re.escape(old) + r"(?![\w.])", lambda m: new, text)
    # image lists in viewer.js
    if page.name == "viewer.js":
        text = re.sub(r'"([\w-]+)":\s*\[[^\]]*\]',
                      lambda m: swap_names(m[0], f"media/albums/{m[1]}"), text)
    # screenshot lists in websites.html
    if page.name == "websites.html":
        text = re.sub(r'folder:\s*"([^"]+)",\s*shots:\s*\[[^\]]*\]',
                      lambda m: swap_names(m[0], f"media/websites/{m[1]}"), text)
    if text != original:
        page.write_text(text, encoding="utf-8")
        changed.append(page.name)

if done:
    print(f"\n{len(done)} foto: {before / 1e6:.1f} MB -> {after / 1e6:.1f} MB")
    print("Kode yang diperbarui:", ", ".join(changed) or "-")
    print("Foto asli disimpan di:", backup)
else:
    print("Tidak ada foto JPG/PNG yang perlu diubah.")
