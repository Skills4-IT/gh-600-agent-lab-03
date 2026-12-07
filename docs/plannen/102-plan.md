# Plan voor #2: goedkeuringsniveau op basis van het bedrag

## Doel

Bepaal voor iedere vergoeding het goedkeuringsniveau op basis van het daadwerkelijk uit te keren bedrag.

## Analyse

- `src/vergoeding/tarieven.js:10-16` bevat de maxima per categorie: hotel heeft een maximum van € 250 en ov geen maximum.
- `src/vergoeding/bereken.js:23-28` berekent en retourneert de kilometervergoeding via een afzonderlijk pad, met eigen gegevens in `opbouw`.
- `src/vergoeding/bereken.js:31-40` leest het bedrag, past het categoriemaximum toe en rondt de uitkering af voordat het resultaat wordt teruggegeven.
- `src/vergoeding/bereken.js:58-59` rondt af op hele centen. Het goedkeuringsniveau moet worden bepaald uit hetzelfde afgeronde bedrag dat als `uitTeKeren` wordt teruggegeven.
- `test/vergoeding.test.js:1-3,26-30` gebruikt `node:test` en `node:assert/strict` en controleert reeds de uitkering en afgetopte opbouw. `src/server.js:15` geeft het berekeningsresultaat rechtstreeks terug.

## Stappen

1. Voeg in `test/vergoeding.test.js` de onderstaande gerichte tests toe en controleer met `node --test test/vergoeding.test.js` dat de nieuwe verwachtingen voor `opbouw.goedkeuring` eerst falen.
2. Exporteer in `src/vergoeding/tarieven.js` een constante `GOEDKEURING_DREMPEL` met waarde `250`, uitgedrukt in euro's.
3. Importeer de constante in `src/vergoeding/bereken.js`. Bepaal voor beide resultaatpaden eerst één keer de bestaande afgeronde `uitTeKeren`; voeg `goedkeuring` toe aan `opbouw` met `manager` als `uitTeKeren > GOEDKEURING_DREMPEL` en anders `teamleider`. Behoud alle bestaande velden, maxima, validatie en afronding.
4. Voer de gerichte test opnieuw uit en vervolgens `npm run check` voor lint en de volledige testsuite. Vermeld in de implementatie-PR de wijzigingen, reden, uitvoer van `npm run check` en risico's.

## Tests

Voeg in `test/vergoeding.test.js` assertions toe voor zowel `uitTeKeren` als `opbouw.goedkeuring`:

- Ov € 250,00 geeft € 250,00 en `teamleider`; ov € 250,01 geeft € 250,01 en `manager`.
- Hotel € 300 geeft € 250,00 en `teamleider`; controleer ook `opbouw.afgetopt === true`.
- Opleiding € 1.000 geeft € 1.000 en `manager`.
- Kilometerdeclaraties van 1, 151 en 200 km geven respectievelijk € 0, € 34,50 en € 34,50, alle met `teamleider`, zodat ook het afzonderlijke kilometerpad en de kilometerbegrenzing zijn afgedekt.
- Ov met € 250,004 en € 250,006 geeft na afronding respectievelijk € 250,00 en € 250,01, met `teamleider` en `manager`. Dit controleert dat de vergelijking de uitkering na afronding gebruikt.

Laat de bestaande tests voor maxima, invoer en fouten ongewijzigd slagen.

## Buiten scope

- Geen wijzigingen aan server, frontend, opslag, workflows, `package.json` of dependencies.
- Geen wijziging van bestaande kilometer-, maximum-, validatie- of afrondingsregels en geen daadwerkelijke goedkeuringsworkflow.

## Risico's en open vragen

- `opbouw.goedkeuring` is een extra veld in de bestaande serverrespons; controleer dat consumenten geen exacte objectvorm vereisen.
- De huidige kilometerregel trekt één kilometer af (`src/vergoeding/bereken.js:44-46`); dit plan verandert die bestaande regel niet.
- Een developer moet dit plan goedkeuren vóór implementatie. Er zijn verder geen open vragen voor de beschreven acceptatiecriteria.
