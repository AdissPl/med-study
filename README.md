# MED.STUDY

Rozwijalny katalog interaktywnych materiałów do nauki na kierunku lekarskim. Strona jest statyczna – działa w GitHub Pages bez serwera, instalowania bibliotek i procesu kompilacji. 

## Struktura

- `index.html` – portal.
- `catalog.js` – katalog wszystkich modułów (tytuły, kategorie, opisy, statystyki, ścieżki).
- `assets/` – wygląd, logika portalu, znak graficzny.
- `modules/<identyfikator>/index.html` – samodzielna aplikacja edukacyjna.
- `tools/add_module.py` – opcjonalny pomocnik do dodawania kolejnych materiałów.

## Publikacja w GitHub Pages

W publicznym repozytorium wejdź w **Settings → Pages**. Wybierz **Deploy from a branch** i gałąź `main` oraz **/(root)**, a następnie zapisz. Po wdrożeniu strona pojawi się pod adresem podanym przez GitHub. Kolejne zmiany na wybranej gałęzi zostaną wdrożone automatycznie.

## Jak dodać kolejny przedmiot lub moduł

1. Umieść nowy samodzielny HTML w `modules/nazwa-modulu/index.html`.
2. Dodaj do tablicy w `catalog.js` kolejny obiekt:

```js
{
  "id": "biochemia-enzymy",
  "subject": "Biochemia",
  "title": "Enzymy",
  "category": "Nauki podstawowe",
  "description": "Kinetyka enzymatyczna, klasyfikacja i inhibicja.",
  "path": "modules/biochemia-enzymy/index.html",
  "icon": "flask",
  "color": "blue",
  "tags": ["Enzymy", "Kinetyka"],
  "counts": {"lessons": 0, "questions": 0, "cards": 0, "cases": 0},
  "updated": "2026-11-29"
}
```

Wpisz rzeczywiste liczby i datę. Pole `subject` grupuje kolejne bloki jednego przedmiotu, a `category` automatycznie tworzy filtr. Możliwe ikony: `book`, `conversation`, `heart`, `flask`; kolory: `teal`, `blue`, `plum`, `amber`.

W nowym module dodaj odnośnik do portalu: `<a href="../../index.html">← MED.STUDY</a>`. Po zapisaniu plików portal automatycznie wyświetli moduł. Nie trzeba edytować HTML portalu.

Alternatywnie można użyć pomocnika (Python 3):

```sh
python tools/add_module.py Enzymy.html --id biochemia-enzymy --subject Biochemia --title Enzymy --category "Nauki podstawowe" --description "Kinetyka enzymatyczna i inhibicja" --icon flask --color blue --tag Enzymy
```

Pomocnik kopiuje plik, dodaje wpis i sprawdza duplikaty. Do podania statystyk służą flagi `--lessons`, `--questions`, `--cards`, `--cases`.

## Postępy i prywatność

Portal przechowuje ulubione, motyw i ostatnio otwarty moduł lokalnie w przeglądarce. Moduły mają niezależne klucze localStorage. Opcjonalne pole:

```json
"progress": {"storageKey": "unikalny_klucz_modulu", "adapter": "clinical-v1"}
```

umożliwia odczyt statystyk z modułów używających schematu wersji 1 (`read`, `attempts`, `lastActivity`). Nie dodawaj go dla modułów z innym formatem zapisu; portal pokaże je jako samodzielne. Każdy moduł powinien mieć inny klucz. Podstawowy moduł komunikacji posiada również swój eksport/import postępów – przy przeniesieniu z pliku offline na domenę Pages użyj tej funkcji do zachowania danych.

Katalog nie wymaga logowania ani zewnętrznych usług. Nie zapisuj rzeczywistych danych pacjentów w notatkach ani w publicznym repozytorium. Treści mają charakter edukacyjny.
