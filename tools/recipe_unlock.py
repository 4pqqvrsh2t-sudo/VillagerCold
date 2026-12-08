"""Recipe unlock data. The game (checked against a real Bedrock Dedicated Server) wants `unlock` entries that are items or tags,
NOT {"context": ...} (that is "an invalid unlock ingredient" and every recipe fails to load). A recipe unlocks when the player
holds one of its ingredients, so we list the first real ingredient.
  python3 tools/recipe_unlock.py     rewrites every recipe in VillagerCold_BP/recipes (idempotent)"""
import glob, json, os

def first_ingredient(r):
    if "pattern" not in r and "ingredients" not in r:
        return None  # furnace, brewing and other recipe kinds: the game works the unlock out itself
    if "ingredients" in r:
        pool = r["ingredients"]
    else:
        pool = [r["key"][k] for k in sorted("".join(r["pattern"]).replace(" ", "")) if k in r.get("key", {})] or list(r.get("key", {}).values())
    for i in pool:
        if isinstance(i, dict) and ("item" in i or "tag" in i):
            return {k: i[k] for k in ("item", "tag") if k in i}
    return None

def add_unlock(body):
    """body: the inner recipe dict. Sets body['unlock'] and returns it."""
    u = first_ingredient(body)
    body.pop("unlock", None)
    if u:
        body["unlock"] = [u]
    return body

if __name__ == "__main__":
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "VillagerCold_BP", "recipes")
    n = 0
    for f in glob.glob(os.path.join(root, "*.json")):
        d = json.load(open(f))
        k = [x for x in d if x != "format_version"][0]
        add_unlock(d[k])
        json.dump(d, open(f, "w"), indent=2); open(f, "a").write("\n"); n += 1
    print("unlock set on", n, "recipes")
