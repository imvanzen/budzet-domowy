# Budżet Domowy

Aplikacja webowa do zarządzania finansami osobistymi — rejestrowanie przychodów i wydatków, kategoryzacja transakcji oraz analiza bilansu w wybranym okresie.

> Projekt rozwijany w ramach pracy inżynierskiej „Implementacja aplikacji do zarządzania płynnością finansową i budżetowania osobistego” (WSTI). Pierwotnie projekt zaliczeniowy z przedmiotu **Systemy Sieciowe**.

## Informacje o projekcie

|               |                          |
| ------------- | ------------------------ |
| **Autor**     | Jakub Reczko             |
| **Nr albumu** | 09224                    |
| **E-mail**    | jakub.reczko@edu.wsti.pl |
| **Przedmiot** | Systemy Sieciowe         |

## Funkcjonalności

- Konta użytkowników (rejestracja, logowanie, sesja w ciasteczku HttpOnly) — dane każdego użytkownika są oddzielone
- Rejestracja transakcji (przychody i wydatki) z datą, kwotą, opisem i jedną lub kilkoma kategoriami
- Transakcje z przyszłą datą są **zaplanowane** — nie wchodzą do balansu, ale do prognozy
- Budżety miesięczne: plan kwotowy dla wybranych kategorii, wykonanie i prognoza
- Zarządzanie kategoriami budżetowymi
- Analiza finansowa w wybranym okresie (tygodniowy, miesięczny, roczny)
- Wizualizacja danych — wykres kołowy struktury wydatków, wykres słupkowy przychodów i wydatków
- Filtrowanie transakcji po dacie, typie i kategorii
- Ustawienia — wybór waluty (PLN / EUR / USD)

## Widoki aplikacji

| Widok          | Opis                                        |
| -------------- | ------------------------------------------- |
| **Dashboard**  | Podsumowanie finansów z wykresami           |
| **Transakcje** | Lista transakcji z filtrowaniem i paginacją |
| **Budżety**    | Plany miesięczne z wykonaniem i prognozą    |
| **Kategorie**  | Tworzenie i edycja kategorii                |
| **Ustawienia** | Konfiguracja waluty i motywu                |

## Stos technologiczny

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **PostgreSQL 17** + **Drizzle ORM** (migracje w `drizzle/`)
- **Docker Compose** — baza, migracje i aplikacja
- **HeroUI** + **Tailwind CSS 4**
- **Recharts** — wykresy
- **Vitest** + **Testing Library** + **PGlite** — testy jednostkowe i integracyjne (Postgres w pamięci)
- **Oxlint** + **Oxfmt** — lint i formatowanie
- **tsgo** (`@typescript/native-preview`) — sprawdzanie typów i kompilacja skryptów

## Uruchomienie

### Docker (zalecane)

```bash
docker compose up --build            # baza + migracje + aplikacja
SEED=1 docker compose up --build     # to samo z danymi przykładowymi
```

Aplikacja: [http://localhost:3000](http://localhost:3000). Konto przykładowe (przy `SEED=1`): `demo@budzet.local` / `demo1234`.
W środowisku innym niż lokalne ustaw własny `SESSION_SECRET`.

### Lokalnie

**Wymagania:** Node.js 22+, pnpm 10, PostgreSQL

```bash
pnpm install
cp .env.example .env.local   # uzupełnij DATABASE_URL i SESSION_SECRET
pnpm db:migrate              # schemat bazy
pnpm seed                    # dane przykładowe (opcjonalnie)
pnpm dev
```

## Testy

```bash
pnpm test        # tryb watch
pnpm test:run    # jednorazowe uruchomienie
pnpm lint        # Oxlint — lint
pnpm format      # Oxfmt — formatowanie
pnpm typecheck   # tsgo — sprawdzanie typów
```

## Struktura projektu

```
src/
├── app/                  # Routing (App Router), Server Actions
│   ├── page.tsx          # Dashboard
│   ├── transactions/     # Lista, dodawanie, edycja transakcji
│   ├── budgets/          # Budżety miesięczne
│   ├── login/, register/ # Logowanie i rejestracja
│   ├── categories/       # Zarządzanie kategoriami
│   └── settings/         # Ustawienia aplikacji
├── components/           # Komponenty React (UI)
├── services/             # Logika dostępu do bazy danych
├── db/                   # Schemat Drizzle, połączenie z PostgreSQL
├── lib/                  # Funkcje pomocnicze (formatowanie, daty)
├── types/                # Wspólne typy TypeScript
└── hooks/                # Hooki React
scripts/                  # Migracje i dane przykładowe
drizzle/                  # Migracje SQL
```

## Architektura

Warstwy aplikacji:

1. **`app/`** — strony Next.js i Server Actions (walidacja, revalidacja cache)
2. **`services/`** — operacje na bazie danych (CRUD, agregacje, raporty)
3. **`components/`** — interfejs użytkownika (Server i Client Components)

## Zasady pracy z repozytorium

Konwencje gałęzi, commitów, pull requestów i komentarzy w review opisuje [CONTRIBUTING.md](CONTRIBUTING.md).
