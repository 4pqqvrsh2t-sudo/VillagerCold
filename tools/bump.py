"""Bump the add-on version everywhere at once: python3 tools/bump.py [minor]   (default: patch, 0.49.0 -> 0.49.1)
Minecraft calls two packs with the same uuid + version a DUPLICATE and refuses to replace the old one, so EVERY build sent to the
owner needs a higher version than the last. Changes both manifests (header, script module, BP dependency on the RP, pack names)
and the "Current version" line in CLAUDE.md. Then commit and push the bump together with the build."""
import json, os, re, sys, datetime
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
BP, RP = "VillagerCold_BP/manifest.json", "VillagerCold_RP/manifest.json"
old = json.load(open(BP))["header"]["version"]
new = [old[0], old[1] + 1, 0] if "minor" in sys.argv[1:] else [old[0], old[1], old[2] + 1]
o, n = "%d.%d.%d" % tuple(old), "%d.%d.%d" % tuple(new)
for path in (BP, RP):
    s = open(path, encoding="utf-8").read()
    s = s.replace("[%d, %d, %d]" % tuple(old), "[%d, %d, %d]" % tuple(new))            # header, script module, dependency
    s = re.sub(r"(\"version\": )\[\s*%d,\s*%d,\s*%d\s*\]" % tuple(old), r"\g<1>[%d, %d, %d]" % tuple(new), s)
    s = s.replace(" v" + o, " v" + n)
    open(path, "w", encoding="utf-8").write(s)
LANG = "VillagerCold_RP/texts/en_US.lang"      # a stamp the scripts can show ({"translate": "vc.rp.version"}): an old resource pack on the phone shows the old number
l = open(LANG, encoding="utf-8").read()
l = re.sub(r"^vc\.rp\.version=.*\n?", "", l, flags=re.M)
open(LANG, "w", encoding="utf-8").write(l.rstrip("\n") + "\nvc.rp.version=v%s\n" % n)
VJ = "VillagerCold_BP/scripts/version.js"      # the behavior pack's own stamp, shown on join next to the resource pack's
if os.path.exists(VJ):
    j = open(VJ, encoding="utf-8").read()
    j = re.sub(r'VC_VERSION = "[^"]*"', 'VC_VERSION = "v%s"' % n, j)
    open(VJ, "w", encoding="utf-8").write(j)
c = open("CLAUDE.md", encoding="utf-8").read()
c = re.sub(r"\*Current version: v[\d.]+ \([^)]*\)\.\*", "*Current version: v%s (%s).*" % (n, datetime.date.today().strftime("%B %-d, %Y")), c, count=1)
open("CLAUDE.md", "w", encoding="utf-8").write(c)
print("version", o, "->", n)
