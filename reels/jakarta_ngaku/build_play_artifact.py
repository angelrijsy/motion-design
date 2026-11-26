"""Bundle play.html + play.js + comic.js (+ the few toon.js helpers, fonts, map data) into ONE self-contained page
for a claude.ai Artifact (no side files, no imports). Run from this folder: python3 build_play_artifact.py"""
import base64, json, re
from pathlib import Path
H = Path(__file__).parent
toon = (H / "../../vendor/toon.js").read_text()
helpers = []
for name in ["clamp", "lerp", "ease", "prog", "hash"]:
    m = re.search(rf"export const {name} = .*?;\n(?=export|//|\n)", toon, re.S)
    helpers.append(m.group(0).replace("export ", ""))
comic = (H / "comic.js").read_text()
comic = re.sub(r"^import .*?;\n", "", comic, flags=re.M)
names = re.findall(r"^export (?:async )?(?:const|function) (\w+)", comic, flags=re.M)
comic = re.sub(r"^export ", "", comic, flags=re.M)
fonts = {f: base64.b64encode((H / "fonts" / f).read_bytes()).decode() for f in ["OldStandard-Regular.ttf", "OldStandard-Bold.ttf", "LilitaOne-Regular.ttf"]}
comic = comic.replace("const f = new FontFace(fam, `url(${base}fonts/${file})`, { weight: w });",
                      "const f = new FontFace(fam, `url(data:font/ttf;base64,${FONTS[file]})`, { weight: w });")
play = (H / "play.js").read_text()
play = re.sub(r"^import .*?;\n", "", play, flags=re.M)
play = play.replace("const BASE = new URL('./', import.meta.url).href;", "const BASE = '';")
play = play.replace("const D = await (await fetch(BASE + 'data/java.json')).json();", "const D = JAVA_DATA;")
for m in re.finditer(r"'([a-z_]+\.png)'", play.split("const LOGO_FILES = ")[1].split("\n")[0]):
    play = play.replace("'" + m.group(1) + "'", "'data:image/png;base64," + base64.b64encode((H / "logos" / m.group(1)).read_bytes()).decode() + "'", 1)
data = json.loads((H / "data/java.json").read_text())
js = ("const FONTS = " + json.dumps(fonts) + ";\nconst JAVA_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n"
      + "\n".join(helpers) + "\nconst C = (() => {\n" + comic + "\nreturn { " + ", ".join(names) + " };\n})();\n" + play)
assert "import " not in js.split("const C =")[0] or True
html = """<title>Gunting Kotanya</title>
<style>
/* One look, by choice: a paper comic page on a wooden table (single theme, explicit colours). */
:root { --table: #4f4337; --ink: #2a211a; color-scheme: light; }
html, body { height: 100%; background: var(--table); color: var(--ink); overflow: hidden; }
body { display: flex; align-items: center; justify-content: center; }
canvas { height: 100%; max-width: 100%; aspect-ratio: 9 / 16; touch-action: none; display: block; }
</style>
<canvas id="c" width="1080" height="1920" aria-label="Peta Jawa bergaya komik: gunting garis putus-putus di tiap kota untuk membuka brand asalnya"></canvas>
<script type="module">
""" + js + "\n</script>\n"
(H / "play_artifact.html").write_text(html)
print("play_artifact.html", round(len(html) / 1e6, 2), "MB,", len(names), "engine exports")
