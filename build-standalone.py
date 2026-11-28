from pathlib import Path


root = Path(__file__).resolve().parent
page = (root / "index.html").read_text(encoding="utf-8")
stylesheet = (root / "styles.css").read_text(encoding="utf-8")
script = (root / "app.js").read_text(encoding="utf-8")

stylesheet_tag = '<link rel="stylesheet" href="styles.css">'
script_tag = '<script defer src="app.js"></script>'
assert page.count(stylesheet_tag) == page.count(script_tag) == 1
assert page.count("</body>") == 1
assert "</script" not in script.lower()

page = page.replace(stylesheet_tag, f"<style>\n{stylesheet}</style>")
page = page.replace(f"  {script_tag}\n", "")
page = page.replace("</body>", f"<script>\n{script}</script>\n</body>")

destination = root / "outputs" / "intern-search.html"
destination.parent.mkdir(exist_ok=True)
destination.write_text(page, encoding="utf-8")
print(destination)
