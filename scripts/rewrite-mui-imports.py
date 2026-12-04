"""Replace @mui imports with the local bridge. One import statement at a time."""
import os
import re

ROOT = "src"
BRIDGE = "src/components/ui/muiBridge.jsx"
IDENT = re.compile(r"^[A-Za-z_$][A-Za-z0-9_$]*$")


def parse_clause(clause):
    clause = " ".join(clause.split())
    defaults, named = [], []
    if clause.startswith("{"):
        body = clause[1:clause.rfind("}")]
    elif "{" in clause:
        before, rest = clause.split("{", 1)
        before = before.replace(",", "").strip()
        if before:
            defaults.append(before)
        body = rest[: rest.rfind("}")]
    else:
        if clause and clause != "type":
            defaults.append(clause)
        return defaults, named
    for part in body.split(","):
        part = part.strip()
        if not part:
            continue
        if " as " in part:
            a, b = part.split(" as ")
            named.append((a.strip(), b.strip()))
        else:
            named.append((part, part))
    return defaults, named


def rewrite(text):
    lines = text.splitlines(keepends=True)
    out = []
    bridge = []
    icons = []
    i = 0
    changed = False
    while i < len(lines):
        line = lines[i]
        if line.lstrip().startswith("import "):
            block = [line]
            while " from " not in "".join(block) and i + 1 < len(lines):
                i += 1
                block.append(lines[i])
            blob = "".join(block)
            m = re.search(r"from\s+['\"](@mui/[^'\"]+)['\"]", blob)
            if not m:
                out.extend(block)
                i += 1
                continue
            changed = True
            spec = m.group(1)
            clause = blob.split(" from ")[0]
            clause = re.sub(r"^import\s+", "", clause.strip())
            defaults, named = parse_clause(clause)
            if spec.startswith("@mui/icons-material/"):
                icon = spec.split("/")[-1]
                local = defaults[0] if defaults else icon
                icons.append((local, icon))
            else:
                export_name = spec.rsplit("/", 1)[-1]
                if spec in ("@mui/material", "@mui/material/styles", "@mui/system", "@mui/utils") or spec.startswith("@mui/x-") or spec.startswith("@mui/lab"):
                    export_name = None
                for local in defaults:
                    bridge.append((export_name or local, local))
                for exp, local in named:
                    bridge.append((exp, local))
            i += 1
            continue
        out.append(line)
        i += 1
    if not changed:
        return text, set()
    pieces = []
    if bridge:
        seen = set()
        parts = []
        for exp, local in bridge:
            key = (exp, local)
            if key in seen or not IDENT.match(exp) or not IDENT.match(local):
                continue
            seen.add(key)
            parts.append(exp if exp == local else f"{exp} as {local}")
        if parts:
            pieces.append("import { " + ", ".join(parts) + " } from 'src/components/ui/muiBridge'\n")
    if icons:
        pieces.append("import { muiIcon } from 'src/components/ui/icons'\n")
        for local, icon in icons:
            if IDENT.match(local) and IDENT.match(icon):
                pieces.append(f"const {local} = muiIcon('{icon}')\n")
    # Insert after the last import line.
    insert_at = 0
    for idx, line in enumerate(out):
        if line.lstrip().startswith("import ") or line.lstrip().startswith("const ") and "muiIcon" in line:
            insert_at = idx + 1
    # Prefer after the first contiguous import block.
    insert_at = 0
    for idx, line in enumerate(out):
        stripped = line.lstrip()
        if stripped.startswith("import ") or stripped.startswith("//") or stripped.startswith("/*") or stripped.strip() == "":
            if stripped.startswith("import "):
                insert_at = idx + 1
            continue
        if insert_at:
            break
    out[insert_at:insert_at] = pieces
    names = {exp for exp, _ in bridge if IDENT.match(exp)}
    return "".join(out), names


def main():
    needed = set()
    files = 0
    for dirpath, _, filenames in os.walk(ROOT):
        for fn in filenames:
            if not fn.endswith((".js", ".jsx")):
                continue
            path = os.path.join(dirpath, fn)
            if "/components/ui/" in path.replace("\\", "/"):
                continue
            text = open(path, encoding="utf-8").read()
            if "@mui/" not in text:
                continue
            new, names = rewrite(text)
            if new != text:
                open(path, "w", encoding="utf-8").write(new)
                files += 1
                needed |= names
    src = open(BRIDGE, encoding="utf-8").read()
    existing = set(re.findall(r"export (?:function|const|class|\{)\s*(\w+)", src))
    existing |= set(re.findall(r"export \{ ([^}]+) \}", src))
    # export { DataGrid }
    existing |= set(re.findall(r"export \{ ([A-Za-z0-9_, ]+) \}", src.replace("\n", " ")))
    flat = set()
    for item in existing:
        for part in item.split(","):
            flat.add(part.strip())
    missing = sorted(n for n in needed if n not in flat)
    if missing:
        extra = "\n".join(f"export const {n} = passthrough('div')" for n in missing) + "\n"
        open(BRIDGE, "a", encoding="utf-8").write("\n" + extra)
    print(f"rewrote {files} files, added {len(missing)} passthroughs")
    print(" ".join(missing))


if __name__ == "__main__":
    main()
