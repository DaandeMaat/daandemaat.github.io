# daandemaat.github.io

Mijn portfolio-website, in drie delen:

- **De website** (React met Vite): wat de bezoeker ziet.
- **De API** (ASP.NET Core): levert de blogs en projecten en bepaalt wie iets mag aanpassen.
- **De database** (PostgreSQL): bewaart blogs, projecten en gebruikers.

## Hoe alles samenwerkt

React-component → fetch("/api/blog") → Vite-proxy (lokaal) → Controller → Service + EF Core → Database

Bij inloggen krijgt de browser een **cookie**, die bij elk volgend verzoek wordt meegestuurd. De API herkent daaraan wie je bent (Identity) en controleert bij elke schrijfactie zelf de rol. React verbergt knoppen alleen om het duidelijk te maken, dat is geen beveiliging.

## Wat je nodig hebt

.NET SDK 10, Node.js (met npm) en een lokale PostgreSQL. Installeer eenmalig het migratiehulpmiddel: `dotnet tool install --global dotnet-ef`.

## Starten

### 1. Database

Maak in PostgreSQL een lege database (bijvoorbeeld `daandemaat`). Zet de verbindingsgegevens in user-secrets, niet in een bestand dat naar GitHub gaat:

dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Database=daandemaat;Username=postgres;Password=JOUW_WACHTWOORD"
dotnet ef database update

Bij het opstarten van de API worden de blogs en projecten uit `Data/Seed` in de lege tabellen gezet. Ook worden de rollen en testaccounts aangemaakt.

### 2. De API

Open een terminal (**Terminal → New Terminal**) en typ:

dotnet run

Wacht op een regel als `Now listening on: http://localhost:5049`. Het nummer kan bij jou anders zijn. Laat de terminal open.

### 3. De website

Open een **tweede** terminal:

npm install
npm run dev

(`npm install` is maar één keer nodig.) Open `http://localhost:5173`. De API moet blijven draaien, anders blijven de blogs en projecten leeg.

### De lokale koppeling

De website draait op poort 5173 en de API op 5049. Dat zijn voor de browser twee adressen, wat cookies en CORS lastig maakt. Daarom stuurt een **proxy** in `vite.config.js` elke aanroep naar `/api/...` door naar de API:

server: { proxy: { '/api': { target: 'http://localhost:5049' } } },

De browser denkt dat alles van `localhost:5173` komt. Draait je API op een andere poort, pas dan het nummer aan en start `npm run dev` opnieuw.

## De API uitproberen met Swagger

Swagger is een pagina waarmee je de API kunt gebruiken zonder te programmeren. Ga naar `http://localhost:5049/swagger` (het adres uit de terminal, met `/swagger` erachter).

**Alle blogs bekijken:** klik op **GET /api/blog**, dan **Try it out** en **Execute**. Onder **Response body** staan de blogs. Voor één blog gebruik je **GET /api/blog/{id}** met een nummer bij **id**. De projecten werken hetzelfde via **/api/project**.

**Toevoegen, aanpassen, verwijderen:** gebruik **POST**, **PUT** (vul het id in) of **DELETE** (kan niet ongedaan worden gemaakt). Een datum schrijf je als `2026-11-01`. Het id van een nieuw item wordt automatisch gekozen. Hiervoor moet je eerst inloggen, zie hieronder.

| Code | Betekenis |
|---|---|
| **200** / **201** / **204** | Gelukt / aangemaakt / gelukt zonder tekst terug |
| **400** | Er klopt iets niet aan wat je hebt ingevuld |
| **401** | Je bent niet ingelogd |
| **403** | Je bent ingelogd, maar je rol mag dit niet |
| **404** | Niet gevonden (bijvoorbeeld een id dat niet bestaat) |

## Inloggen en rollen

Opvragen (GET) mag iedereen. Voor toevoegen, aanpassen en verwijderen moet je ingelogd zijn en de juiste **rol** hebben. Inloggen en rollen worden beheerd door ASP.NET Core Identity, de gegevens staan in de database.

| Rol | Wat mag je? |
|---|---|
| Niet ingelogd, **Gebruiker** | Alleen opvragen |
| **Editor** | Opvragen en aanpassen (PUT) |
| **Admin** | Alles |

### Testaccounts

Bij het opstarten worden deze accounts aangemaakt, alle drie met wachtwoord `Testwachtwoord123!`. Gebruik ze alleen lokaal, nooit op een echte website.

| E-mailadres | Rol |
|---|---|
| `admin@voorbeeld.com` | Admin |
| `editor@voorbeeld.com` | Editor |
| `gebruiker@voorbeeld.com` | Gebruiker |

### Inloggen in Swagger

1. Klik op **POST /login**, dan **Try it out**.
2. Zet **useCookies** op `true` en vul in:

{ "email": "editor@voorbeeld.com", "password": "Testwachtwoord123!" }

3. Klik op **Execute**. Bij **200** ben je ingelogd en onthoudt de browser dit via de cookie `.AspNetCore.Identity.Application`.

Met **GET /api/auth/me** zie je welke naam en rollen de API in je cookie ziet. Met **POST /api/auth/logout** log je uit. Wil je als een andere rol testen, log dan eerst uit en daarna opnieuw in. Een nieuw account maak je met **POST /register**, en dat heeft nog geen rol.

## De website

| Adres | Pagina | Toegang |
|---|---|---|
| `/#/` | Home | Iedereen |
| `/#/whoami` | WhoAmI | Iedereen |
| `/#/projecten` | Projecten uit de API, sorteren op datum | Iedereen |
| `/#/blog` | Blogposts uit de API, nieuwste eerst | Iedereen |
| `/#/invoerformulier` | Formulier met controle op de invoer | Iedereen |
| `/#/api-aanroepen` | Pokémon-team en Pokémon uit de PokéAPI | Alleen **Admin** |

De `#` in de adressen zorgt dat de site na verversen ook op GitHub Pages werkt. Bij blogs en projecten ziet de bezoeker een melding als de gegevens laden, de lijst leeg is of de API niet bereikbaar is.

**Hoe de website weet wie je bent:** bij het openen en verversen vraagt React aan de API `GET /api/auth/me` (naam en rol). Dit staat in een React-context (`AuthProvider` en `useAuth`). Er wordt niets over je rol in `localStorage` bewaard, want dat kan iedereen zelf aanpassen, en wachtwoorden worden nooit in de website bewaard.

**Pagina's afschermen:** `ProtectedRoute` toont "Niet ingelogd (401)" of "Toegang geweigerd (403)". De menulink naar `API aanroepen` verschijnt alleen voor een Admin, maar de pagina blijft ook afgeschermd als je het adres intypt.

**Zo test je het:** een login in Swagger werkt ook voor de website, omdat een cookie bij `localhost` hoort en niet bij een poort. Log in via Swagger, open `http://localhost:5173/#/` en druk op **F5**. In DevTools (F12) → **Network** zie je bij het verzoek `me` je naam en rol.

| Ingelogd als | Link in menu | `/#/api-aanroepen` intypen |
|---|---|---|
| Niemand | Nee | 401 |
| Gebruiker of Editor | Nee | 403 |
| Admin | Ja | De pagina wordt getoond |

**Mappen:** `src/pages` (één bestand per pagina), `src/components` (onderdelen zoals de navigatie en `ProtectedRoute`), `src/utils` (alle aanroepen naar de API en hulpfuncties) en `src/styling` (CSS). Pagina's roepen niet zelf `fetch` aan, zodat de API-adressen op één plek staan.

## Tests en bouwen

### Tests

`daandemaat.github.io.UnitTests` bevat tests die de API in het geheugen starten en zich gedragen als een gebruiker: registreren, inloggen en blogs en projecten toevoegen, opvragen, aanpassen en verwijderen. Ze controleren ook de rollen (401 zonder login, 403 bij een verkeerde rol), `/api/auth/me` en uitloggen. Ze gebruiken een tijdelijke database in het geheugen, dus je echte gegevens blijven onaangetast.

dotnet test daandemaat.github.io.UnitTests

**Dekkingsrapport** (hoeveel code door de tests wordt gebruikt). Installeer eenmalig `dotnet tool install -g dotnet-reportgenerator-globaltool`, en draai dan:

dotnet test daandemaat.github.io.UnitTests --collect:"XPlat Code Coverage"
reportgenerator -reports:"daandemaat.github.io.UnitTests\TestResults\*\coverage.cobertura.xml" -targetdir:"coveragereport" -reporttypes:Html

Open daarna `coveragereport/index.html`.