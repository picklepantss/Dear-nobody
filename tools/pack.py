"""Make a single HTML copy of Dear Nobody, including voices and the font."""
import base64
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def data_uri(asset, mime):
    encoded = base64.b64encode(asset.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def embed_script(match):
    path = ROOT / match[1]
    source = path.read_text(encoding="utf8")
    if path.name == "sound.js":
        clips = {f"vo4/{p.name}": data_uri(p, "audio/mpeg")
                 for p in sorted((ROOT / "vo4").glob("*.mp3"))}
        source += f"\nconst bundledVoices = {json.dumps(clips)};"
    return f"<script>\n{source}\n</script>"


def bundle():
    html = (ROOT / "index.html").read_text(encoding="utf8")
    license_text = (ROOT / "data/font/OFL.txt").read_text(encoding="utf8")
    font = data_uri(ROOT / "data/font/pen.woff2", "font/woff2")
    html = html.replace("data/font/pen.woff2", font)
    html = html.replace("</head>", f"<!--\n{license_text}\n-->\n</head>")
    return re.sub(r'<script src="([^"?]+)\?v=[^"]+"></script>', embed_script, html)


if __name__ == "__main__":
    output = Path(sys.argv[1] if len(sys.argv) > 1 else "Dear-Nobody.html")
    if output.resolve() == ROOT / "index.html":
        sys.exit("Choose an output path other than the source index.html")
    output.write_text(bundle(), encoding="utf8")
