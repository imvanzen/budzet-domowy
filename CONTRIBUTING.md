# Zasady pracy z repozytorium

Dokument opisuje wzorce, których trzymamy się przy gałęziach, commitach, pull requestach i komentarzach w review. Każda zmiana w repozytorium przechodzi przez te same kroki, więc historia i opisy zmian mają jeden, przewidywalny format.

Treść (opisy, komentarze, tytuły) piszemy po polsku. Słowa kluczowe konwencji (`feat`, `fix`, `suggestion` itd.) zostają w oryginalnej, angielskiej formie.

## Przebieg zmiany

1. Utwórz gałąź od `praca-inzynierska` według konwencji nazw gałęzi.
2. Wprowadzaj zmiany w commitach zgodnych z Conventional Commits.
3. Przed otwarciem PR uruchom `pnpm lint`, `pnpm typecheck` i `pnpm test:run`.
4. Otwórz pull request do `praca-inzynierska`, z tytułem w formacie commita i opisem według szablonu.
5. Review prowadzimy komentarzami w formacie Conventional Comments.
6. Po akceptacji PR scalamy, a gałąź usuwamy.

## Typy zmian

Jeden zestaw typów obowiązuje w nazwach gałęzi, commitach i tytułach PR.

| Typ        | Kiedy                                                   |
| ---------- | ------------------------------------------------------- |
| `feat`     | nowa funkcja widoczna dla użytkownika                   |
| `fix`      | poprawka błędu                                          |
| `refactor` | zmiana kodu bez zmiany zachowania                       |
| `perf`     | poprawa wydajności                                      |
| `style`    | formatowanie, bez zmiany logiki                         |
| `test`     | dodanie lub poprawa testów                              |
| `docs`     | dokumentacja, README, zasady                            |
| `build`    | zależności, Docker, konfiguracja budowania              |
| `ci`       | konfiguracja ciągłej integracji                         |
| `chore`    | prace porządkowe, które nie pasują do pozostałych typów |
| `revert`   | wycofanie wcześniejszej zmiany                          |

## Nazwy gałęzi

Format:

```
<typ>/<krótki-opis>
```

- `<typ>` pochodzi z tabeli typów zmian.
- `<krótki-opis>` ma od dwóch do pięciu słów, małymi literami, rozdzielonych myślnikami, bez polskich znaków.
- Jedna gałąź odpowiada jednej zmianie i jednemu pull requestowi.

Przykłady:

```
feat/prognoza-budzetu
fix/saldo-transakcji-zaplanowanych
docs/zasady-repozytorium
build/obraz-docker-npmrc
```

Gałęzie stałe: `main` (gałąź domyślna) i `praca-inzynierska` (gałąź bazowa dla zmian do pracy inżynierskiej).

## Commity

Stosujemy [Conventional Commits 1.0.0](https://www.conventionalcommits.org/pl/v1.0.0/).

Format:

```
<typ>(<zakres>): <opis>

<treść>

<stopka>
```

- `<typ>` pochodzi z tabeli typów zmian.
- `<zakres>` jest opcjonalny i wskazuje obszar aplikacji: `transakcje`, `kategorie`, `budzety`, `dashboard`, `ustawienia`, `auth`, `db`, `ui`, `docker`.
- `<opis>` w trybie rozkazującym, małą literą, bez kropki na końcu, do 72 znaków w całej pierwszej linii („dodaj”, „popraw”, „usuń”).
- `<treść>` jest opcjonalna i wyjaśnia, dlaczego zmiana jest potrzebna. Linie do 72 znaków.
- `<stopka>` jest opcjonalna i zawiera odwołania do zgłoszeń (`Refs: #12`, `Closes: #12`) albo opis zmiany niezgodnej wstecz.
- Zmianę niezgodną wstecz oznaczamy `!` po typie lub zakresie i stopką `BREAKING CHANGE: <opis>`.

Przykłady:

```
feat(budzety): pokaż prognozę wykonania do końca miesiąca
fix(transakcje): pomiń transakcje zaplanowane w saldzie
docs: dodaj zasady pracy z repozytorium
refactor(db)!: przenieś kategorie transakcji do tabeli asocjacyjnej

BREAKING CHANGE: kolumna transactions.category_id została usunięta
```

## Pull requesty

### Tytuł

Tytuł PR ma format pierwszej linii commita: `<typ>(<zakres>): <opis>`. Przy scalaniu metodą squash tytuł staje się commitem w gałęzi bazowej.

### Opis

Opis wypełniamy według szablonu z [`.github/pull_request_template.md`](.github/pull_request_template.md). Sekcje zostają zawsze w tej samej kolejności. Sekcję, która nie dotyczy zmiany, uzupełniamy słowem „Nie dotyczy” zamiast ją usuwać.

| Sekcja          | Zawartość                                                       |
| --------------- | --------------------------------------------------------------- |
| Cel             | jedno lub dwa zdania: jaki problem rozwiązuje zmiana i dlaczego |
| Zmiany          | lista najważniejszych zmian, każda w jednej linii               |
| Jak sprawdzić   | kroki lub polecenia, którymi recenzent potwierdzi działanie     |
| Zrzuty ekranu   | stan przed i po dla zmian w interfejsie                         |
| Powiązane       | zgłoszenia, inne PR, rozdziały pracy                            |
| Lista kontrolna | odhaczone punkty wymagane przed review                          |

### Zakres

- Jeden PR dotyczy jednej zmiany. Niezależne zmiany trafiają do osobnych PR.
- PR otwieramy jako szkic (draft), dopóki nie jest gotowy do review.

## Komentarze w review

Stosujemy [Conventional Comments](https://conventionalcomments.org/) w prostej formie:

```
<etykieta>: <treść>
```

Opcjonalnie z dekoratorem w nawiasie:

```
<etykieta> (<dekorator>): <treść>
```

### Etykiety

| Etykieta     | Znaczenie                                             |
| ------------ | ----------------------------------------------------- |
| `praise`     | wyróżnienie dobrego rozwiązania                       |
| `nitpick`    | drobna uwaga, zwykle o stylu; nie blokuje             |
| `suggestion` | propozycja zmiany, z uzasadnieniem                    |
| `issue`      | konkretny problem, który trzeba rozwiązać             |
| `todo`       | mała, konieczna poprawka                              |
| `question`   | pytanie o intencję lub działanie kodu                 |
| `thought`    | luźna myśl do rozważenia, bez oczekiwania zmiany      |
| `chore`      | zadanie procesowe do wykonania przed scaleniem        |
| `note`       | informacja dla czytającego, bez oczekiwania działania |

### Dekoratory

| Dekorator      | Znaczenie                                        |
| -------------- | ------------------------------------------------ |
| `blocking`     | komentarz musi zostać rozwiązany przed scaleniem |
| `non-blocking` | komentarz nie wstrzymuje scalenia                |
| `if-minor`     | do poprawienia, jeśli zmiana jest drobna         |

Bez dekoratora `issue`, `todo` i `chore` traktujemy jako blokujące, a pozostałe etykiety jako nieblokujące.

Przykłady:

```
issue: saldo uwzględnia transakcje z datą w przyszłości, przez co bilans miesiąca jest zawyżony.

suggestion (non-blocking): wydzielenie obliczania prognozy do osobnej funkcji ułatwi test jednostkowy.

question: czy budżet bez kategorii ma liczyć wszystkie wydatki z miesiąca?

nitpick: nazwa `data2` niewiele mówi, może `zaplanowane`?

praise: dobre pokrycie testami przypadków granicznych dat.
```

Odpowiadając na komentarz, opisujemy wprowadzoną zmianę albo powód jej braku. Wątek zamyka osoba, która go otworzyła.
