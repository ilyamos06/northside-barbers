# Northside Barbers

Semestrální práce z předmětu BTWA2 – frontend webové aplikace pro barbershop (SPA).
Zákazník si může prohlédnout služby a barbery a vytvořit rezervaci, admin spravuje rezervace a ceník.
Backend není, data se ukládají do LocalStorage.

Technologie: React 19, TypeScript, Vite, React Router, Tailwind CSS, vite-plugin-pwa, Vitest.

## Rychlé spuštění bez instalace

Stačí otevřít soubor `northside-barbers.html` v prohlížeči (dvojklik). Je to hotový build celé aplikace v jednom souboru.

## Spuštění ze zdrojového kódu

Je potřeba Node.js 22 (nebo 20.19+).

```bash
npm install
npm run dev
```

Aplikace běží na http://localhost:5173

## Další příkazy

| Příkaz | Popis |
| --- | --- |
| `npm run build` | produkční build do složky `dist/` |
| `npm run build:file` | build do jednoho HTML souboru (`dist-file/index.html`), jde otevřít bez serveru |
| `npm run preview` | spustí produkční build (http://localhost:4173), tady funguje i PWA / offline režim |
| `npm test` | spustí testy (Vitest) |

## Administrace

Přihlášení přes odkaz Admin v patičce:

- uživatel: `admin`
- heslo: `barber123`

Tlačítko "Reset demo data" v administraci vrátí data do výchozího stavu.

## Struktura

```
src/
  components/   sdílené komponenty (Layout, Navbar, Footer, karty...)
  pages/        jednotlivé stránky, admin/ = administrace
  store/        stav aplikace (Context + useReducer), ukládání do LocalStorage
  utils/        validace, výpočet volných časů, formátování, přihlášení
  data/         výchozí data
  test/         nastavení testů
docs/
  dokumentace.pdf
northside-barbers.html   hotová verze v jednom souboru
```

Testy jsou u souborů, které testují (`*.test.ts`, `*.test.tsx`).

Fotky jsou z [Unsplash](https://unsplash.com) (Unsplash License).
