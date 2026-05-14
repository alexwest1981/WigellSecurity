# Wigell Alarm System v3.0

Ett interaktivt larmsystem utvecklat som en del av Inlämningsuppgift 3 i kursen Frontend-utveckling. Systemet simulerar en kontrollpanel för ett säkerhetssystem med PIN-kodshantering, händelselogg och panikknappar.

## 🚀 Funktioner

- **PIN-kodspanel:** Interaktiv numpad för att aktivera/avaktivera larmet (Standardkod: `1234`).
- **Säkerhetsspärr:** Systemet låses automatiskt i 30 sekunder efter tre misslyckade försök för att förhindra brute force-attacker.
- **Panikknappar:** Snabbknappar för att omedelbart trigga Brandlarm, Inbrottslarm eller Fullt larm.
- **Händelselogg:** Loggar alla viktiga händelser (felaktiga PIN-inmatningar, larmaktiveringar, systemlåsningar) och sparar dem i webbläsarens `localStorage`.
- **Responsiv Design:** Anpassad för både desktop och mobila enheter via `style.css` och `mobile.css`.
- **Persistens:** Systemstatus, loggar och eventuella pågående låsnings-timers sparas mellan sidomladdningar.

## 🛠 Teknikstack

- **HTML5:** Semantisk struktur med ARIA-attribut för tillgänglighet.
- **CSS3:** Flexbox och CSS Grid för layout, anpassade variabler för färgtema.
- **JavaScript (Vanilla):** All logik för PIN-validering, timers och DOM-manipulering utan externa bibliotek.

## 📂 Filstruktur

- `index.html`: Webbsidans struktur och gränssnitt.
- `script.js`: Applikationslogik, händelsehantering och tillståndshantering.
- `style.css`: Huvudsaklig stilmall med färgtema och layoutregler.
- `mobile.css`: Mediefrågor specifikt för mobila enheter.

## 🖥 Installation & Användning

1. Klona eller ladda ner repot.
2. Öppna `index.html` i din webbläsare.
3. Använd standardkoden `1234` för att testa systemet.

## 📝 Anteckningar

Systemet använder `localStorage` för att simulera en "backend"-lagring av loggar och säkerhetsstatus, vilket gör att informationen lever kvar även om du stänger webbläsaren.
