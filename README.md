# daandemaat.github.io

## De API uitproberen met Swagger

Swagger is een pagina in je browser waarmee je de gegevens van deze website (blogs en projecten) kunt opvragen, zonder dat je hoeft te programmeren. Je klikt gewoon op knoppen.

### 1. De applicatie starten

Open een terminal (menu **Terminal → New Terminal**). Typ het volgende commando en druk op Enter:

dotnet run

Wacht tot je een regel ziet als `Now listening on: https://localhost:5049`. Het nummer achter `localhost:` kan bij jou anders zijn. Dat is normaal.

### 2. Swagger openen

Open je browser en ga naar het adres uit de terminal, met `/swagger` erachter. Bijvoorbeeld:

https://localhost:5049/swagger

Je ziet nu een overzicht van alle beschikbare data, zoals **Blog** en **Projecten**.

### 3. Gegevens opvragen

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

## Inloggen en rollen

Gegevens **opvragen** (GET) mag iedereen, ook zonder in te loggen. Voor **toevoegen, aanpassen en verwijderen** moet je ingelogd zijn en de juiste **rol** hebben. De rol bepaalt wat je mag:

| Rol | Wat mag je? |
|---|---|
| Niet ingelogd | Alleen opvragen |
| **Gebruiker** | Alleen opvragen |
| **Editor** | Opvragen en aanpassen (PUT) |
| **Admin** | Alles: opvragen, toevoegen, aanpassen en verwijderen |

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

4. Klik op **Execute**. Bij code **200** ben je ingelogd. De browser onthoudt dit via een cookie, dus je hoeft niet bij elke actie opnieuw in te loggen.

Bij het opstarten worden drie testaccounts aangemaakt. Ze hebben alle drie hetzelfde wachtwoord, `Testwachtwoord123!`:

| E-mailadres | Rol |
|---|---|
| `admin@voorbeeld.com` | Admin |
| `editor@voorbeeld.com` | Editor |
| `gebruiker@voorbeeld.com` | Gebruiker |

Deze accounts zijn alleen bedoeld om lokaal te testen. Gebruik ze nooit op een echte, openbare website.

### Van rol wisselen

Je rol zit in de cookie op het moment van inloggen. Wil je als een andere rol testen, verwijder dan eerst de cookie (druk op **F12**, ga naar **Application → Cookies** en verwijder `.AspNetCore.Identity.Application`) en log daarna opnieuw in met een ander account.

### Als iets niet mag

Probeer je iets zonder in te loggen, dan krijg je code **401**. Ben je wel ingelogd maar heb je de verkeerde rol (bijvoorbeeld een Editor die iets probeert te verwijderen), dan krijg je code **403**.

Een nieuw account kun je maken met **POST /register**. Een nieuw account heeft nog geen rol, dus het mag alleen gegevens opvragen.

## Unittests uitvoeren

De map `daandemaat.github.io.UnitTests` bevat geautomatiseerde tests. Ze starten de API in het geheugen en doen alsof ze een gebruiker zijn: registreren, inloggen en gegevens toevoegen, opvragen, aanpassen en verwijderen. Ze controleren ook of de rollen kloppen, dus of een Editor of Gebruiker terecht een 403 krijgt en iemand zonder login een 401. De tests gebruiken een tijdelijke database in het geheugen, dus je echte gegevens blijven onaangetast.

### 1. De tests draaien

Typ in de terminal:

dotnet test daandemaat.github.io.UnitTests

Onderaan zie je een regel als `Test summary: total: 45; failed: 0; succeeded: 45`. Bij `failed: 0` is alles goed. Faalt er een test, dan staat erboven welke test het is en wat er niet klopte.

### 2. Een dekkingsrapport maken

Een dekkingsrapport laat zien hoeveel van de code door de tests is uitgevoerd. Installeer eenmalig de rapportage-tool:

Draai daarna de tests met dekking en maak het rapport:

dotnet test daandemaat.github.io.UnitTests --collect:"XPlat Code Coverage"
reportgenerator -reports:"daandemaat.github.io.UnitTests\TestResults\*\coverage.cobertura.xml" -targetdir:"coveragereport" -reporttypes:Html

Open daarna het bestand `coveragereport/index.html` in je browser. Hoe groener een regel, hoe meer die door de tests wordt gebruikt.