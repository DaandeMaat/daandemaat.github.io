# daandemaat.github.io

Mijn portfolio-website. Het project bestaat uit drie delen die samenwerken:

- **De website** (React met Vite): wat de bezoeker in de browser ziet.
- **De API** (ASP.NET Core): geeft de blogs en projecten door en bepaalt wie iets mag aanpassen.
- **De database** (PostgreSQL): bewaart de blogs, projecten en gebruikers.

## Hoe alles samenwerkt

Een bezoeker opent een pagina. React vraagt de gegevens op bij de API, en de API haalt ze uit de database:

```
Browser (React-component)
   → fetch("/api/blog")                 de aanroep staat in een apart API-bestand
   → Vite-proxy (alleen lokaal)         stuurt /api door naar de API
   → Controller in de API               controleert eerst of de gebruiker iets mag
   → Service + Entity Framework Core    haalt de gegevens op
   → Database
```

Bij inloggen komt er een **cookie** in de browser. Bij elk volgend verzoek stuurt de browser die cookie mee. De API leest die cookie (Identity) en weet daardoor wie je bent en welke rol je hebt. De API controleert bij elke schrijfactie zelf de rol. React verbergt knoppen alleen om het voor de gebruiker duidelijk te maken, maar dat is geen beveiliging.

## Wat je nodig hebt

- .NET SDK 10
- Node.js (met npm)
- PostgreSQL (lokaal geïnstalleerd)
- Het hulpprogramma voor database-migraties. Installeer het eenmalig:

```
dotnet tool install --global dotnet-ef
```

## 1. De database klaarzetten

1. Maak in PostgreSQL een lege database aan, bijvoorbeeld `daandemaat`.
2. Vul de verbindingsgegevens in. Zet het wachtwoord **niet** in een bestand dat naar GitHub gaat, maar gebruik user-secrets. Typ in de map van het API-project:

```
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Database=daandemaat;Username=postgres;Password=JOUW_WACHTWOORD"
```

3. Maak de tabellen aan:

```
dotnet ef database update
```

Bij het opstarten van de API worden de blogs en projecten uit de seed-bestanden (`Data/Seed`) in de lege tabellen gezet. Ook worden de rollen en testaccounts aangemaakt, zie het stuk over inloggen.

## 2. De API starten

Open een terminal (menu **Terminal → New Terminal**) en typ:

```
dotnet run
```

Wacht tot je een regel ziet als `Now listening on: http://localhost:5049`. Het nummer achter `localhost:` kan bij jou anders zijn. Dat is normaal. Laat deze terminal open staan.

## 3. De website starten

Open een **tweede** terminal en typ:

```
npm install
npm run dev
```

(`npm install` hoef je maar één keer te doen.) Open daarna `http://localhost:5173` in je browser. De website en de API moeten allebei draaien, anders blijven de blogs en projecten leeg of krijg je een foutmelding.

## 4. Hoe de lokale koppeling werkt

De website draait op poort 5173 en de API op poort 5049. Voor een browser zijn dat twee verschillende adressen, wat normaal lastig doet met cookies en CORS. Daarom staat in `vite.config.js` een **proxy**:

```javascript
server: {
  proxy: {
    '/api': { target: 'http://localhost:5049' },
  },
},
```

Elke aanroep naar `/api/...` stuurt Vite door naar de API. De browser denkt dat alles van `localhost:5173` komt. Als je API op een andere poort draait, pas dan het nummer in `vite.config.js` aan en start `npm run dev` opnieuw.

## 5. De API uitproberen met Swagger

Swagger is een pagina in je browser waarmee je de gegevens van deze website (blogs en projecten) kunt opvragen, zonder dat je hoeft te programmeren. Je klikt gewoon op knoppen.

### Swagger openen

Start de API (zie hierboven). Ga in je browser naar het adres uit de terminal, met `/swagger` erachter. Bijvoorbeeld:

http://localhost:5049/swagger

Je ziet nu een overzicht van alle beschikbare data, zoals **Blog** en **Projecten**.

### Gegevens opvragen

Voorbeeld: alle blogs bekijken.

1. Klik op **GET /api/blog**.
2. Klik rechts op **Try it out**.
3. Klik op de blauwe knop **Execute**.
4. Scroll naar beneden. Onder **Response body** staan nu alle blogs.

Voor één specifieke blog:

1. Klik op **GET /api/blog/{id}** en dan op **Try it out**.
2. Vul bij **id** een nummer in, bijvoorbeeld `1`.
3. Klik op **Execute**.

Voor de projecten werkt het precies hetzelfde via **/api/project**.

### Wat betekenen de kleuren en meldingen?

| Kleur / code | Betekenis |
|---|---|
| Blauw (GET) | Gegevens opvragen |
| Groen (POST) | Nieuwe gegevens toevoegen |
| Oranje (PUT) | Bestaande gegevens aanpassen |
| Rood (DELETE) | Gegevens verwijderen |
| Code **200** | Gelukt |
| Code **201** | Succesvol aangemaakt |
| Code **204** | Gelukt, er komt geen tekst terug (bij aanpassen en verwijderen) |
| Code **400** | Er klopt iets niet aan wat je hebt ingevuld |
| Code **401** | Je bent niet ingelogd |
| Code **403** | Je bent ingelogd, maar je rol mag dit niet |
| Code **404** | Niet gevonden (bijvoorbeeld een id dat niet bestaat) |

### Gegevens toevoegen, aanpassen of verwijderen

- **Toevoegen:** klik op **POST**, dan **Try it out**, vul de velden in en klik op **Execute**. Een datum schrijf je als `2026-11-01` (jaar-maand-dag). Het id hoef je niet in te vullen, dat wordt automatisch gekozen.
- **Aanpassen (PUT):** vul bij **id** het nummer in van wat je wilt wijzigen, en pas de tekst hieronder aan.
- **Verwijderen (DELETE):** vul het id in en klik op **Execute**. Dit kan niet ongedaan worden gemaakt.

Toevoegen, aanpassen en verwijderen mag niet door iedereen. Je moet daarvoor eerst inloggen, zie hieronder.

## 6. Inloggen en rollen

Gegevens **opvragen** (GET) mag iedereen, ook zonder in te loggen. Voor **toevoegen, aanpassen en verwijderen** moet je ingelogd zijn en de juiste **rol** hebben. Het inloggen en de rollen worden beheerd door ASP.NET Core Identity. De gebruikers en rollen staan in de database.

| Rol | Wat mag je? |
|---|---|
| Niet ingelogd | Alleen opvragen |
| **Gebruiker** | Alleen opvragen |
| **Editor** | Opvragen en aanpassen (PUT) |
| **Admin** | Alles: opvragen, toevoegen, aanpassen en verwijderen |

### Testaccounts

Bij het opstarten van de API worden drie testaccounts aangemaakt (als ze nog niet bestaan). Ze hebben alle drie hetzelfde wachtwoord, `Testwachtwoord123!`:

| E-mailadres | Rol |
|---|---|
| `admin@voorbeeld.com` | Admin |
| `editor@voorbeeld.com` | Editor |
| `gebruiker@voorbeeld.com` | Gebruiker |

Deze accounts zijn alleen bedoeld om lokaal te testen. Gebruik ze nooit op een echte, openbare website.

### Inloggen in Swagger

1. Klik op **POST /login** en dan op **Try it out**.
2. Zet bij **useCookies** de waarde op `true`.
3. Vul bij de tekst eronder een e-mailadres en wachtwoord in, bijvoorbeeld:

```json
{
  "email": "editor@voorbeeld.com",
  "password": "Testwachtwoord123!"
}
```

4. Klik op **Execute**. Bij code **200** ben je ingelogd. De browser onthoudt dit via een cookie (`.AspNetCore.Identity.Application`), dus je hoeft niet bij elke actie opnieuw in te loggen.

Met **GET /api/auth/me** zie je welke naam en rollen de API in je cookie ziet. Met **POST /api/auth/logout** log je uit. Een nieuw account kun je maken met **POST /register**. Een nieuw account heeft nog geen rol, dus het mag alleen gegevens opvragen.

### Van rol wisselen

Je rol zit in de cookie op het moment van inloggen. Wil je als een andere rol testen, log dan eerst uit (`POST /api/auth/logout`) en log opnieuw in met een ander account.

### Als iets niet mag

Probeer je iets zonder in te loggen, dan krijg je code **401**. Ben je wel ingelogd maar heb je de verkeerde rol (bijvoorbeeld een Editor die iets probeert te verwijderen), dan krijg je code **403**.

## 7. De website

### Pagina's

| Adres | Pagina | Wie mag erbij? |
|---|---|---|
| `/#/` | Home | Iedereen |
| `/#/whoami` | WhoAmI | Iedereen |
| `/#/projecten` | Projecten, uit de API, met sorteren op datum | Iedereen |
| `/#/blog` | Blogposts, uit de API, nieuwste eerst | Iedereen |
| `/#/invoerformulier` | Invoerformulier met controle op de invoer | Iedereen |
| `/#/api-aanroepen` | Pokémon-team en Pokémon uit de PokéAPI | Alleen **Admin** |

De adressen hebben een `#` omdat de site op GitHub Pages moet kunnen draaien. Daar werkt een gewone router niet na het verversen van een pagina.

### Laden, lege lijst en fouten

Bij de blogs en projecten ziet de bezoeker een melding als de gegevens nog laden, als de lijst leeg is of als de API niet bereikbaar is.

### Hoe de website weet wie je bent

Zodra de pagina opent (en ook na verversen), vraagt de website aan de API `GET /api/auth/me`. Het antwoord bevat je naam en rol. Dit staat in een React-context (`AuthProvider` en `useAuth`), zodat elke pagina het kan gebruiken. Er wordt niets over je rol in `localStorage` bewaard, want dat kan iedereen zelf aanpassen. Wachtwoorden worden nooit in de website bewaard.

### Pagina's afschermen

`ProtectedRoute` beschermt een pagina voor bepaalde rollen. De pagina **API aanroepen** is alleen voor Admin. Wie niet is ingelogd, ziet "Niet ingelogd (401)". Wie de verkeerde rol heeft, ziet "Toegang geweigerd (403)". De link in het menu verschijnt alleen voor een Admin. Ook zonder die link blijft de pagina afgeschermd als je het adres zelf intypt.

### Zo test je het

Een login in Swagger werkt ook voor de website, omdat een cookie bij de computernaam (`localhost`) hoort en niet bij een poort.

1. Log in via Swagger (`POST /login?useCookies=true`).
2. Open `http://localhost:5173/#/` en ververs met **F5**.
3. Controleer in DevTools (F12), tabblad **Network**, het verzoek `me`. Daar staan je naam en rol.

| Ingelogd als | Link "API aanroepen" in het menu | `/#/api-aanroepen` intypen |
|---|---|---|
| Niemand | Nee | Melding 401 |
| Gebruiker of Editor | Nee | Melding 403 |
| Admin | Ja | De pagina wordt getoond |

### Mappen

| Map | Inhoud |
|---|---|
| `src/pages` | Eén bestand per pagina |
| `src/components` | Onderdelen die op meer plekken gebruikt worden, zoals de navigatie en `ProtectedRoute` |
| `src/utils` | Alle aanroepen naar de API (`Client.js`, `BlogApi.js`, `ProjectenApi.js`, `AuthApi.js`) en hulpfuncties |
| `src/styling` | De CSS-bestanden |

De pagina's roepen niet zelf `fetch` aan, maar gebruiken de functies uit de API-bestanden. Daardoor staan de adressen van de API op één plek.

## 8. Tests uitvoeren

De map `daandemaat.github.io.UnitTests` bevat geautomatiseerde tests. Ze starten de API in het geheugen en doen alsof ze een gebruiker zijn: registreren, inloggen en gegevens toevoegen, opvragen, aanpassen en verwijderen. Ze controleren ook of de rollen kloppen, dus of een Editor of Gebruiker terecht een 403 krijgt en iemand zonder login een 401. Ook `/api/auth/me` en uitloggen worden getest. De tests gebruiken een tijdelijke database in het geheugen, dus je echte gegevens blijven onaangetast.

### Een dekkingsrapport maken

Een dekkingsrapport laat zien hoeveel van de code door de tests is uitgevoerd. Installeer eenmalig de rapportage-tool:

```
dotnet tool install -g dotnet-reportgenerator-globaltool
```

Draai daarna de tests met dekking en maak het rapport:


Open daarna het bestand `coveragereport/index.html` in je browser.