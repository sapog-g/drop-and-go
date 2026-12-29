"""Produce a portable offline demo from the checked-in snapshot, no network access."""
import base64
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent

def build():
    def read(name):
        return (HERE / name).read_text(encoding="utf-8")
    page = read("template.html")
    style = read("style.css")
    for weight in [400, 600]:
        name = f"../intelligence/G{weight}.ttf"
        encoded = base64.b64encode((HERE / name).read_bytes()).decode("ascii")
        style = style.replace(name, "data:font/ttf;base64," + encoded)
    data = {"csv":read("data/pairs.csv"),
            "areas":json.loads(read("data/areas.json")),
            "fields":json.loads(read("data/checks.json"))}
    js = json.dumps(data, ensure_ascii=False, separators=(",",":")).replace("<","\\u003c")
    license_text = "\n".join(line.rstrip() for line in read("../intelligence/GolosText-OFL.txt").splitlines())
    page = (page.replace("/*STYLE*/",style)
            .replace("/*DATA*/","const snapshot="+js+";")
            .replace("/*MODEL*/",read("model.js"))
            .replace("/*VIEW*/",read("view.js"))
            .replace("<!--OFL-->", "<!--"+license_text+"-->"))
    return page.encode("utf-8")

if __name__ == "__main__":
    (ROOT / "docs/Intelligence.html").write_bytes(build())
