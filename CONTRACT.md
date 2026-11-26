# Seitenschmiede – Vertrag zwischen den Bauteilen (verbindlich)

Produkt: Kunde zahlt 199 € (Stripe), lädt Logo hoch, gibt Texte + Farben an, sieht Live-Vorschau, ändert, exportiert EINE HTML-Datei für seinen Hoster. Stil = unser Atelier/Cymation-Stil (Vorlage: /home/claude/cymation/cymation-website.html, Style-Guide /home/claude/council/styleguide.md).

## Projektstruktur (Vercel, kein Framework, Node 22, CommonJS)
```
package.json            {"dependencies":{"@fontsource/inter":"5.x"}}
vercel.json             Header (frame-ancestors *), includeFiles für Fonts
lib/template.js         module.exports = { render(config, opts), sampleConfig, derivePalette(colors) }   ← Agent 6
lib/auth.js             Token (HMAC) – Agent "Backend"
api/checkout.js         POST → {url}  Stripe Checkout 199 €
api/verify.js           GET ?session_id= → {token, expires}  (prüft paid bei Stripe)
api/preview.js          POST {config, token?} → text/html (render; ohne gültigen Token mit Wasserzeichen)
api/export.js           POST {config, token} → text/html attachment (Fonts eingebettet), 402 ohne Token
public/index.html       Editor-App                                                                    ← Agent 7
```

## render(config, opts)
opts = { watermark: bool, fontMode: 'url' | 'embed', fontBase: 'https://host/fonts/' (für url), fontData: {400:'base64',500:...,600:...,700:...} (für embed) }
Gibt komplettes HTML-Dokument (String) zurück. Reines Node, keine Abhängigkeiten. ALLE Nutzereingaben HTML-escapen (Text) bzw. Attribute escapen; Logo nur akzeptieren, wenn es mit `data:image/(png|jpeg|webp|svg+xml);base64,` beginnt (SVG-Logo: als <img src> einbinden, nie inline – XSS). Farben nur als /^#[0-9a-f]{6}$/i akzeptieren, sonst Default. Leere optionale Abschnitte werden weggelassen.
Wasserzeichen: fixierte diagonale halbtransparente Schrift "VORSCHAU" über der ganzen Seite + Band unten "Vorschau – Export nach Kauf", pointer-events:none.
Export-Seite ruft KEINE fremden Server auf (Fonts eingebettet, keine CDN), setzt keine Cookies, kein localStorage.

## config (JSON) – alle Felder Strings, falls nicht anders angegeben
```
{
  "brand":   { "name": "Firma GmbH", "logo": "data:image/...;base64,..." | "", "logoHeight": 36 (number 24–56) },
  "colors":  { "accent": "#E50000", "dark": "#0B0B0C", "light": "#F5F5F7" },
  "ribbon":  { "enabled": true, "text": "…", "linkText": "Jetzt anfragen" },
  "hero":    { "headline": "…", "sub": "…", "cta1": "Projekt besprechen", "cta2": "Leistungen ansehen" },
  "about":   { "enabled": true, "eyebrow": "Über uns", "title": "…", "text": "…" },
  "services":{ "enabled": true, "eyebrow": "Leistungen", "title": "Was wir für Sie tun.",
               "items": [ { "title": "…", "text": "…", "benefit": "…", "icon": "code|chat|chart|shield|gear|phone|cart|leaf|home|heart|truck|spark" } ]  (1–8) },
  "highlight":{ "enabled": false, "eyebrow": "…", "title": "…", "text": "…", "bullets": ["…"], "cta": "…" },
  "process": { "enabled": true, "eyebrow": "Vorgehen", "title": "Unser Vorgehen.", "intro": "…", "steps": ["…"] (2–10) },
  "team":    { "enabled": true, "eyebrow": "Team", "title": "…", "text": "…", "note": "Geschäftsführung: …" },
  "contact": { "headline": "…", "company": "…", "street": "…", "city": "PLZ Ort", "phone": "…", "email": "…" },
  "legal":   { "company": "…", "representative": "…", "register": "Amtsgericht …, HRB …", "vatId": "…", "authority": "" (zuständige Datenschutz-Aufsichtsbehörde, optional), "extra": "" }
}
```
Abschnitte & Navigation: Nav-Links nur für aktive Abschnitte (#ueber, #angebot, #highlight, #ablauf, #kontakt). Footer: Impressum + Datenschutz (automatisch generiert wie in cymation-website.html; Aufsichtsbehörde: wenn legal.authority leer → allgemeiner Satz nach Art. 77 DSGVO "bei einer Aufsichtsbehörde, insbesondere in dem Mitgliedstaat Ihres Aufenthaltsorts, Ihres Arbeitsplatzes oder des Orts des mutmaßlichen Verstoßes"). Hosting-Satz generisch. Kontaktformular = mailto-Entwurf + Kopieren (wie Cymation), nie "gesendet". Ohne E-Mail kein Formular.

## derivePalette(colors) → Tokens
accent, onAccent (#FFF oder #111 – höherer Kontrast), accentHover, linkOnLight (accent abgedunkelt bis ≥4.5:1 auf light), linkOnDark (accent aufgehellt bis ≥4.5:1 auf dark), inkOnLight (#1D1D1F-artig), ink2OnLight (≥4.5:1), inkOnDark, ink2OnDark, dark2 (dark leicht aufgehellt), plus warnings[] (deutsche Sätze, z. B. "Akzent und weißer Text haben nur 3,1:1 – wir verwenden dunklen Text."). Exportiere auch contrast(a,b).

## Editor (public/index.html) ruft auf
- Seite lädt: liest ?session_id= aus URL → GET /api/verify → bei ok Token + session_id in localStorage (try/catch), URL bereinigen (history.replaceState). Gespeicherter Token wird beim Laden wiederverwendet; abgelaufen → erneut verify mit gespeicherter session_id.
- Gesperrt (kein Token): Verkaufsansicht + Demo-Vorschau (POST /api/preview mit sampleConfig, Wasserzeichen) + Kaufbereich: Preis "199 € inkl. MwSt.", Pflicht-Checkboxen (AGB/Datenschutz gelesen; ausdrückliche Zustimmung: "Ich stimme ausdrücklich zu, dass mit der Bereitstellung vor Ablauf der Widerrufsfrist begonnen wird, und weiß, dass ich dadurch mein Widerrufsrecht verliere."), Button "Zahlungspflichtig bestellen" → POST /api/checkout {consent:true} → {url} → window.top.location.href = url (Fallback: Link target=_top).
- Entsperrt: Assistent/Editor mit allen config-Feldern, Logo-Upload (Canvas → max 600px breit, PNG wenn transparent sonst WebP/JPEG, < 300 KB; SVG als data-URI durchreichen), "Farben aus Logo übernehmen" (Canvas: dominante gesättigte Farbe), Presets (Graphit & Blau #0068D9, Sand & Waldgrün #1F6B45, Nacht & Kupfer #A9562A, Nebel & Koralle #C8423A, Logo-Rot #E50000), Kontrast-Hinweise (gleiche Logik client-seitig gespiegelt, nur Anzeige). Live-Vorschau: debounced 500 ms POST /api/preview {config, token} → iframe.srcdoc; Umschalter Desktop/Tablet/Handy (iframe-Breite 1280/768/390 skaliert). Autosave localStorage. "Website herunterladen" → POST /api/export {config, token} → Blob → <a download="index.html">. Hinweisbox "So kommt die Seite online" (per FTP/Hosting-Panel als index.html hochladen). Anzeige "Ihr persönlicher Bearbeitungslink" = origin + '/?session_id=' + id mit Kopieren-Button (30 Tage gültig).
- Fehler sichtbar anzeigen (z. B. 402, Stripe nicht konfiguriert).
- Eigenständig im iframe einbettbar (responsive ab 360px), Branding des Tools: Name "Seitenschmiede", gleicher Atelier-Stil, Akzent #0068D9.
- Footer des Tools: Links Impressum / AGB / Widerruf / Datenschutz → `/rechtliches.html#…` (Datei liefert Backend mit Platzhaltern).

---------------------------------------------------------------
# NACHTRAG 1: Themen (Branchen) – verbindlich

Der Kunde gibt ein Thema ein (z. B. "Bäckerei", "Elektriker", "Anwalt", "Yoga") oder wählt es aus einer Galerie. Die Seite ändert sich dann individuell: Design-Familie (Hero-Motiv, Überschriften-Schrift, Formen), Farbvorschläge, Icons, Abschnittsaufbau und Starttexte. Themen sind in Kategorien gruppiert; mehrere Themen teilen sich eine Kategorie, Kategorien sind einer Design-Familie zugeordnet.

## Datei lib/themes.js
module.exports = { families, categories, themes, findTheme(query) → {theme, score, suggestions[]}, buildConfig(themeId, base) → config }

### families (8 Stück, feste IDs – das Rendering kennt genau diese)
| id | Charakter | Überschrift-Schrift | Hero | Motiv (SVG, animiert, Akzentfarbe) |
|---|---|---|---|---|
| tech | digital, präzise | Inter 600 | dunkel | fließende Wellenlinien + feine Kreise (wie Cymation) |
| trust | seriös, ruhig | Fraunces 600 | dunkel | vertikale Säulen-/Linienraster, langsam einblendend |
| craft | robust, handfest | Barlow Condensed 700, UPPERCASE-Headlines erlaubt | dunkel | diagonale Streifen/Blöcke, Werkstatt-Raster |
| organic | warm, natürlich | Fraunces 600 | hell (warm) | weiche organische Blob-Formen, sanft atmend |
| calm | sanft, sauber | Inter 500 | hell | große weiche Kreise/Verläufe, langsames Schweben |
| energy | dynamisch | Barlow Condensed 700 | dunkel | schräge Speed-Lines, schnellerer Puls |
| editorial | gestaltet, minimal | Fraunces 500 | hell | großes Typo-Raster, feine Linien, Akzent-Punkt |
| friendly | freundlich, nahbar | Inter 700 | hell | runde Punkte/Konfetti-Kreise, verspielt hüpfend |
Fonts: @fontsource/fraunces (600,500) und @fontsource/barlow-condensed (700) zusätzlich zu Inter; Dateinamen fraunces-latin-600-normal.woff2, fraunces-latin-500-normal.woff2, barlow-condensed-latin-700-normal.woff2. Export bettet nur die tatsächlich benötigte Überschrift-Schrift ein.

### category
{ id, name, family, description (1 Satz), palettes: [ {name, accent, dark, light} ×3 (WCAG-geprüft wie in derivePalette) ],
  defaults: { ribbon, about{eyebrow,title,text}, servicesTitle, highlight{enabled,eyebrow,title,text,bullets[]}, process{title,intro,steps[]}, team{title,text} } }

### theme
{ id (slug), name, category, synonyms: [mind. 4 Suchbegriffe inkl. Berufsbezeichnungen/Umgangssprache], 
  hero: {headline, sub, cta1, cta2}, services: [4–6 × {title, text, benefit, icon}], (optional überschreibt: about, highlight, process, palettes) }
Texte dürfen {firma} und {ort} enthalten (render ersetzt mit brand.name bzw. Stadt aus contact.city ohne PLZ; fehlt etwas → neutral formulieren).
Icons (erweitert, render muss alle kennen): code chat chart shield gear phone cart leaf home heart truck spark + wrench hammer brush bolt drop flame scissors cup bread fork camera music dumbbell paw car key scale book graduation calendar star sun tooth stethoscope baby users globe megaphone.

## config-Erweiterung
config.theme = "<themeId>", config.family = "<familyId>" (render nutzt family; fehlt → aus theme/category; sonst "tech").

## render-Erweiterung
opts.teaser = true → nur Nav + Hero + erste Zeile Leistungen, darunter weicher Verlauf ins Leere + Schloss-Badge "Vollständige Seite nach dem Kauf", Wasserzeichen, Höhe max ~1100px, keine Formulare/Impressum.
opts.fonts für embed: { inter:{400,500,600,700}, heading:{family-css-name, weight, base64} }; für url: fontBase.

## API
/api/preview akzeptiert zusätzlich {theme:"<id>", teaser:true} (ohne config) → render(buildConfig(id), {teaser:true, watermark:true}); und {config:"sample"}.
/api/themes (GET) → { families:[{id,name}], categories:[{id,name,family,description}], themes:[{id,name,category,synonyms}] } (ohne Texte, klein, gecacht).
