# MED.STUDY

Portal edukacyjny dla studentów kierunku lekarskiego. Biblioteka samodzielnych aplikacji HTML, bez logowania, serwera ani procesu kompilacji.

**GitHub Pages:** [adisspl.github.io/med-study](https://adisspl.github.io/med-study/)

## Katalog

Biblioteka jest podzielona na pełne platformy nauki i wcześniejsze materiały. Kursy w każdej sekcji są domyślnie uporządkowane malejąco według daty powstania materiału. Można je filtrować według przedmiotu, statusu lub ulubionych i sortować także alfabetycznie lub według postępów. Moduł ma własny zapis postępu; status „Ukończony” w bibliotece jest oddzielnym, ręcznie ustawianym oznaczeniem.

- `index.html` – pulpit i katalog.
- `catalog.js` – centralna lista modułów.
- `assets/` – wygląd i logika portalu.
- `modules/<id>/index.html` – samodzielne aplikacje.
- `tools/add_module.py` – pomocnik do rejestrowania nowych kursów.

## Dodawanie modułu

Skopiuj gotowy plik do `modules/nazwa-modulu/index.html` i dopisz obiekt do `catalog.js`. Przykład:

```json
{
  "id": "biochemia-enzymy",
  "subject": "Biochemia",
  "title": "Biochemia — enzymy",
  "category": "Nauki podstawowe",
  "description": "Kinetyka enzymatyczna i inhibicja.",
  "path": "modules/biochemia-enzymy/index.html",
  "icon": "flask",
  "color": "blue",
  "tags": ["Enzymy", "Kinetyka"],
  "counts": {"lessons": 0, "questions": 0, "cards": 0, "cases": 0},
  "added": "2026-11-29",
  "updated": "2026-11-29",
  "format": "Platforma · nauka i trening",
  "edition": "platform"
}
```

Uzupełnij rzeczywiste liczby. `subject` tworzy filtr przedmiotu, `added` jest datą powstania kursu (nie datą aktualizacji portalu). `updated` służy do metadanych. Ikony: book, conversation, heart, flask, molecule, microbe. Kolory: teal, blue, plum, amber, coral.

Dodaj przycisk powrotu `<a href="../../index.html">← MED.STUDY</a>`. Opcjonalnie wykonaj:

```sh
python tools/add_module.py Enzymy.html --id biochemia-enzymy --subject Biochemia --title "Biochemia — enzymy" --category "Nauki podstawowe" --description "Kinetyka enzymatyczna" --icon flask --color blue --tag Enzymy
```

Pomocnik wstawia link do portalu, jeżeli go nie ma, odrzuca duplikaty i dopisuje wpis. Opcje: `--lessons`, `--questions`, `--cards`, `--cases`, `--added`, `--format`.

## Postępy

Każdy kurs może mieć opcjonalny adapter i własny klucz localStorage:

```json
"progress": {"storageKey": "unikalny_klucz_modulu", "adapter": "clinical-v1"}
```

Pole `edition`: `platform` (pełna nowa platforma; domyślnie) lub `legacy` (wcześniejsze materiały).

Obsługiwane adaptery: records-v3 (records/lessons), clinical-v1 (attempts/read), events, history, attempts (historie prób), answers, checked (mapy odpowiedzi), learned (lista ID atlasu aminokwasów). Automatyczna miara to liczba rozwiązanych unikalnych zadań lub opanowanych aminokwasów. Domyślny status „W trakcie” wynika z zapisanej aktywności nauki, a samo otwarcie kursu nie zmienia statusu. Użytkownik może ustawić status ręcznie lub wrócić do trybu „Automatycznie”. Cofnięcie ukończenia przywraca status automatyczny. Wersja 3 zapisu portalu usuwa wcześniejsze niejednoznaczne statusy „W trakcie”, zachowując „Do zrobienia”, „Ukończony” i dane kursów. Portal nie zmienia zapisów poszczególnych modułów.

Eksport/import statusów kopiuje ręczne statusy, ulubione i ostatni kurs; nie kopiuje odpowiedzi, notatek ani zapisów wewnątrz kursów. Każda domena ma osobny localStorage. Przed przenosinami na własną subdomenę użyj eksportu statusów oraz dostępnych wewnątrz modułów funkcji eksportu postępów.

## Publikacja i domena

GitHub Pages: **Settings → Pages → Deploy from a branch → main → /(root)**.

Docelowo **medstudy.adiss.pl**. Ustawienie subdomeny nie wymaga zmiany rekordów głównego adiss.pl. Zweryfikuj subdomenę w ustawieniach Pages konta GitHub, następnie podaj ją w polu Custom domain w ustawieniach Pages repozytorium. W DNS dodaj tylko `medstudy CNAME adisspl.github.io` (bez protokołu i ścieżki); po weryfikacji DNS włącz Enforce HTTPS. Nie wprowadzaj rekordów wildcard. Jeżeli DNS jest zarządzany przez Cloudflare, początkowo ustaw ten rekord jako DNS only.

Materiały mają charakter edukacyjny, nie zastępują oceny klinicznej. Nie zapisuj rzeczywistych danych pacjentów w repozytorium.
