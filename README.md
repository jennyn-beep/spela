# Mordutredarna

Ett webbaserat multiplayer-mysterium för upp till tre utredare. Spelet använder Node.js, Express och Socket.IO för att dela utredningslogg, bevis och förhör mellan spelarna.

## Kör lokalt

1. Installera Node.js 18 eller senare.
2. Packa upp projektet.
3. Kör `npm install`.
4. Kör `npm start`.
5. Öppna `http://localhost:3000`.

För att spela från olika datorer behöver appen publiceras på en Node-kompatibel webbhotellstjänst. Exempelvis Render eller Railway.

## Publicera på Render (enkel väg)

1. Skapa ett privat eller publikt GitHub-repository och ladda upp projektets filer.
2. Skapa en ny **Web Service** på Render och koppla repositoryt.
3. Välj miljö **Node**.
4. Build command: `npm install`
5. Start command: `npm start`
6. Publicera tjänsten. Render ger er en HTTPS-adress.
7. Öppna adressen, skapa ett rum och skicka rumskoden till de andra spelarna via Discord.

Appen lyssnar på `process.env.PORT` och använder Socket.IO över samma webbadress.

## Funktioner i version 1.0

- Rumskod och upp till tre spelare.
- Gemensam synkroniserad utredningslogg.
- Fem misstänkta med separata förhör.
- Fem undersökningsplatser.
- Tio bevis och ledtrådar som låses upp.
- Gemensam teorichatt.
- Slutlig anklagelse och lösning.
- Lösningen ligger på servern och skickas inte ut förrän rätt person anklagas.

## Viktigt om drift

Den här första versionen lagrar aktiva rum i serverns minne. Om webbservern startas om försvinner pågående spelrum. Använd en stabil driftsättning medan ni spelar. För permanent sparade spelrum behövs databas i en senare version.

Detta är en spelprototyp, inte en säkerhetsgranskad produkt. Rumskoder är slumpmässiga och ska delas endast med spelgruppen.
