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

Aplikacja: [http://localhost:18100](http://localhost:18100), w tailnecie `https://budzet.<tailnet>.ts.net`. Konto przykładowe (przy `SEED=1`): `demo@budzet.local` / `demo1234`.

`docker compose` czyta zmienne z pliku `.env` (nie trafia do repozytorium):

| Zmienna             | Opis                                                                        |
| ------------------- | --------------------------------------------------------------------------- |
| `SESSION_SECRET`    | Wymagana. Długi losowy ciąg do podpisu ciasteczek sesji                     |
| `POSTGRES_PASSWORD` | Wymagana. Hasło użytkownika `budzet` w Postgresie (litery i cyfry)          |
| `TS_AUTHKEY`        | Klucz Tailscale do pierwszego logowania kontenera `tailscale` (patrz niżej) |
| `APP_PORT`          | Opcjonalnie: port na hoście zamiast 18100                                   |

### Obraz produkcyjny i zasoby

Kontener `app` to build produkcyjny Next.js (`next build`, `output: "standalone"`, `NODE_ENV=production`): sam serwer Node.js z prześledzonymi zależnościami, bez narzędzi deweloperskich, menedżerów pakietów i biblioteki sharp (aplikacja nie używa `next/image`). Kompresja odpowiedzi jest włączona, nagłówek `X-Powered-By` wyłączony.

Usługi mają limity dopasowane do 1–2 użytkowników na komputerze, który jest też stacją roboczą:

| Usługa      | CPU  | RAM  | Uwagi                                                                       |
| ----------- | ---- | ---- | --------------------------------------------------------------------------- |
| `app`       | 1,0  | 256M | sterta V8 `--max-old-space-size=160`, pula połączeń z bazą: 5               |
| `db`        | 0,5  | 192M | `shared_buffers=32MB`, `max_connections=20`, bez zapytań równoległych i JIT |
| `tailscale` | 0,25 | 64M  | tryb userspace, `GOMEMLIMIT=48MiB`                                          |
| `migrate`   | 1,0  | 512M | uruchamia się raz przy starcie i kończy                                     |

W spoczynku całość zajmuje ok. 150 MB RAM. Logi kontenerów są rotowane (2 × 5 MB), a `app`, `db` i `tailscale` startują ponownie po restarcie komputera (`restart: unless-stopped`). Górny limit dla całego Dockera Desktop ustawia `%USERPROFILE%\.wslconfig` (`memory=`, `processors=`).

### Porty

| Port        | Przeznaczenie                                                        |
| ----------- | -------------------------------------------------------------------- |
| 3000        | `pnpm dev` — lokalny serwer deweloperski (tylko 127.0.0.1)           |
| 18100–18199 | Pula dla aplikacji udostępnianych na zewnątrz, przydzielana po kolei |
| **18100**   | Budżet domowy (kontener `app`)                                       |

Zasady dla aplikacji z puli:

- kontener publikuje port wyłącznie na `127.0.0.1` (`"127.0.0.1:18100:3000"`), więc nie jest widoczny w LAN ani bezpośrednio w tailnecie,
- na zewnątrz aplikację wystawia tylko jej własny kontener Tailscale (HTTPS z certyfikatem, osobna nazwa w tailnecie),
- baza danych i inne usługi pomocnicze nie publikują portów na hoście (komunikacja w sieci Dockera),
- kolejna aplikacja dostaje następny wolny port (18101, 18102, …) i własny kontener Tailscale z własną nazwą.

Pula leży poniżej zakresu portów dynamicznych (49152–65535 w Windows, 32768–60999 w Linuksie) i z dala od portów typowych narzędzi (3000, 5000, 5432, 8000, 8080).

### Dostęp z telefonu: własna nazwa w tailnecie (HTTPS) i PWA

Kontener `tailscale` dołącza do tailnetu jako osobne urządzenie `budzet` i wystawia aplikację po HTTPS pod `https://budzet.<tailnet>.ts.net` (konfiguracja: `tailscale/serve.json`). Wymaga włączonych w panelu Tailscale MagicDNS i certyfikatów HTTPS (zakładka **DNS**).

Pierwsze uruchomienie:

1. W panelu Tailscale dodaj do polityki (**Access controls**) właściciela tagu: `"tagOwners": { "tag:budzet": ["autogroup:admin"] }`.
2. W **Settings → Keys** wygeneruj klucz (Auth key) z tagiem `tag:budzet`. Urządzenia z tagiem nie mają wygasania klucza, więc kontener nie wyloguje się po 180 dniach.
3. Wpisz klucz do `.env` jako `TS_AUTHKEY=...` i uruchom `docker compose up -d`.

Po zalogowaniu stan urządzenia jest w wolumenie `tailscale-state`, więc klucz nie jest już potrzebny (można go usunąć z `.env`). Kolejna aplikacja dostaje własny kontener z inną nazwą hosta (`TS_HOSTNAME`) i własnym tagiem.

Ciasteczko sesji ma flagę `Secure` (`COOKIE_SECURE: "true"` w `docker-compose.yml`), więc logowanie działa tylko:

- po HTTPS, np. `https://budzet.<tailnet>.ts.net`,
- na `http://localhost:18100` (przeglądarki traktują localhost jako bezpieczny kontekst).

Po zwykłym http z innego adresu przeglądarka odrzuci ciasteczko i logowanie nie zadziała (domyślnie port i tak jest dostępny tylko na 127.0.0.1).

#### Rotacja klucza Tailscale

Wolumen `budzet-domowy_tailscale-state` zawiera klucz urządzenia `budzet`. Nie dodawaj wolumenów Dockera do kopii zapasowych w chmurze; dysk z danymi Dockera powinien być szyfrowany (BitLocker). Przy podejrzeniu wycieku albo przeniesieniu na inny komputer:

1. W panelu Tailscale (**Machines**) usuń urządzenie `budzet` — stary klucz przestaje działać.
2. `docker compose stop tailscale`, potem `docker volume rm budzet-domowy_tailscale-state`.
3. Wygeneruj nowy jednorazowy Auth key z tagiem `tag:budzet` i wpisz go do `.env` jako `TS_AUTHKEY`.
4. `docker compose up -d tailscale`, sprawdź adres w przeglądarce i usuń klucz z `.env`.

Nazwa `budzet` i adres HTTPS zostają te same, więc aplikacja na iPhonie działa dalej.

#### Ograniczenie portów w tailnecie

Usługi komputera nasłuchujące na wszystkich interfejsach (np. udostępnianie plików Windows na 445) są domyślnie osiągalne z innych urządzeń tailnetu. Żeby w tailnecie był dostępny tylko HTTPS aplikacji, zastąp w polityce Tailscale domyślną regułę „wszyscy do wszystkich” regułą ograniczoną do urządzeń aplikacji:

```jsonc
{
  "tagOwners": { "tag:budzet": ["autogroup:admin"] },
  "grants": [
    // Urządzenia aplikacji: tylko HTTPS
    { "src": ["autogroup:member"], "dst": ["tag:budzet"], "ip": ["tcp:443"] },
  ],
}
```

Aplikacja ma manifest PWA (`src/app/manifest.ts`) i ikony w `public/icons/`. Ikony PNG generuje się z `public/icons/icon.svg` poleceniem `node scripts/generate-icons.mjs`. Instalacja na iPhonie: otwórz adres HTTPS w Safari → **Udostępnij** → **Do ekranu początkowego** → **Dodaj**.

### Hasło bazy danych

Hasło użytkownika `budzet` jest w `.env` (`POSTGRES_PASSWORD`). Obraz Postgresa czyta tę zmienną tylko przy pierwszym utworzeniu bazy, więc na istniejącym wolumenie `db-data` zmiana hasła wymaga dwóch kroków:

```bash
# 1. nowe hasło w działającej bazie (połączenie lokalne w kontenerze nie wymaga hasła)
printf "ALTER USER budzet PASSWORD :'pw';\n" | docker compose exec -T db psql -U budzet -d budzet_domowy -v pw="<nowe hasło>"
# 2. to samo hasło w .env jako POSTGRES_PASSWORD, potem restart aplikacji
docker compose up -d
```

Baza nie publikuje portu na hoście; łączy się z nią tylko aplikacja w sieci Dockera.

### Lokalnie

**Wymagania:** Node.js 22+, pnpm 10, PostgreSQL

```bash
pnpm install
cp .env.example .env.local   # uzupełnij DATABASE_URL i SESSION_SECRET
pnpm db:migrate              # schemat bazy
pnpm seed                    # dane przykładowe (opcjonalnie)
pnpm dev                     # http://localhost:3000 (tylko 127.0.0.1)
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
