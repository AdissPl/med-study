#!/usr/bin/env python3
"""Dodaj gotowy, samodzielny HTML do katalogu MED.STUDY."""
import argparse
import datetime as dt
import json
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
CATALOG = ROOT / "catalog.js"
PATTERN = re.compile(r"window\.MED_STUDY_CATALOG\s*=\s*(\[.*\])\s*;\s*$", re.S)

def parse_catalog():
    text = CATALOG.read_text(encoding="utf-8")
    match = PATTERN.search(text)
    if not match:
        raise ValueError("Nieprawidłowy format catalog.js.")
    data = json.loads(match.group(1))
    if not isinstance(data, list):
        raise ValueError("Katalog musi być listą.")
    return text[:match.start()], data

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("file", type=pathlib.Path, help="samodzielny plik HTML z modułem")
    p.add_argument("--id", required=True, help="unikalna nazwa URL, np. biochemia-enzymy")
    p.add_argument("--title", required=True)
    p.add_argument("--subject", help="nazwa przedmiotu (domyślnie tytuł)")
    p.add_argument("--category", required=True)
    p.add_argument("--description", required=True)
    p.add_argument("--tag", action="append", default=[])
    p.add_argument("--icon", choices=("conversation", "book", "heart", "flask"), default="book")
    p.add_argument("--color", choices=("teal", "blue", "plum", "amber"), default="teal")
    for name in ("lessons", "questions", "cards", "cases"):
        p.add_argument("--"+name, type=int, default=0)
    p.add_argument("--storage-key", help="opcjonalnie: klucz localStorage zgodny z adapterem clinical-v1")
    args = p.parse_args()
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", args.id):
        p.error("Identyfikator musi składać się z małych liter ASCII, cyfr i myślników.")
    if not args.file.is_file() or args.file.suffix.lower() not in {".html", ".htm"}:
        p.error("Podaj istniejący plik HTML.")
    if any(getattr(args,n)<0 for n in ("lessons","questions","cards","cases")):
        p.error("Liczby nie mogą być ujemne.")
    prefix, catalog = parse_catalog()
    dest = ROOT / "modules" / args.id / "index.html"
    if dest.exists() or any(m.get("id")==args.id for m in catalog):
        p.error("Moduł jest już w katalogu. Zaktualizuj go świadomie zamiast nadpisywać.")
    if args.storage_key and any(m.get("progress",{}).get("storageKey")==args.storage_key for m in catalog):
        p.error("Podany klucz postępów jest już używany przez inny moduł.")
    m = {"id":args.id,"subject":args.subject or args.title,"title":args.title,
         "category":args.category,"description":args.description,
         "path":f"modules/{args.id}/index.html","icon":args.icon,"color":args.color,
         "tags":args.tag,"counts":{key:getattr(args,key) for key in ("lessons","questions","cards","cases")},
         "updated":dt.date.today().isoformat()}
    if args.storage_key: m["progress"] = {"storageKey":args.storage_key,"adapter":"clinical-v1"}
    catalog.append(m)
    new_text = prefix + "window.MED_STUDY_CATALOG = " + json.dumps(catalog, ensure_ascii=False, indent=2) + ";\n"
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        shutil.copyfile(args.file,dest)
        CATALOG.write_text(new_text,encoding="utf-8")
    except Exception:
        if dest.exists(): dest.unlink()
        raise
    print(f"Dodano {dest.relative_to(ROOT)} oraz wpis do catalog.js.")

if __name__ == "__main__":
    main()
