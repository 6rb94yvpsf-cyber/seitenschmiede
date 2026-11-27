'use strict';
/*
 * Seitenschmiede – Themen-Katalog
 * families (8, feste IDs) → categories (Branchen-Gruppen, je eine Familie) → themes (konkrete Branchen)
 * Kompaktformat: Leistungen als 'Titel|Text|Nutzen|icon'. Wird beim Laden expandiert.
 * Alle Paletten sind per test/themes_test.js gegen WCAG geprüft (onAccent ≥ 4.5:1, dark/light ≥ 7:1 zum Text).
 */

const ICONS = ['code','chat','chart','shield','gear','phone','cart','leaf','home','heart','truck','spark','wrench','hammer','brush','bolt','drop','flame','scissors','cup','bread','fork','camera','music','dumbbell','paw','car','key','scale','book','graduation','calendar','star','sun','tooth','stethoscope','baby','users','globe','megaphone'];

const families = [
  { id: 'tech',      name: 'Digital & präzise',     heading: 'Inter',            weight: 600, hero: 'dark',  motif: 'waves' },
  { id: 'trust',     name: 'Seriös & ruhig',        heading: 'Fraunces',         weight: 600, hero: 'dark',  motif: 'pillars' },
  { id: 'craft',     name: 'Robust & handfest',     heading: 'Barlow Condensed', weight: 700, hero: 'dark',  motif: 'stripes' },
  { id: 'organic',   name: 'Warm & natürlich',      heading: 'Fraunces',         weight: 600, hero: 'light', motif: 'blobs' },
  { id: 'calm',      name: 'Sanft & sauber',        heading: 'Inter',            weight: 500, hero: 'light', motif: 'circles' },
  { id: 'energy',    name: 'Dynamisch & kraftvoll', heading: 'Barlow Condensed', weight: 700, hero: 'dark',  motif: 'speedlines' },
  { id: 'editorial', name: 'Gestaltet & minimal',   heading: 'Fraunces',         weight: 500, hero: 'light', motif: 'typegrid' },
  { id: 'friendly',  name: 'Freundlich & nahbar',   heading: 'Inter',            weight: 700, hero: 'light', motif: 'dots' }
];

const P = (name, accent, dark, light) => ({ name, accent, dark, light });
const PROC = {
  craft: ['Anfrage', 'Besichtigung vor Ort', 'Angebot', 'Ausführung', 'Abnahme'],
  service: ['Kontakt aufnehmen', 'Bedarf klären', 'Angebot', 'Umsetzung', 'Betreuung'],
  advice: ['Erstgespräch', 'Analyse', 'Empfehlung', 'Umsetzung', 'Laufende Begleitung'],
  care: ['Anfrage', 'Kennenlernen', 'Planung', 'Begleitung', 'Regelmäßige Abstimmung'],
  booking: ['Anfragen', 'Termin abstimmen', 'Bestätigung', 'Ihr Termin'],
  project: ['Briefing', 'Konzept', 'Entwurf', 'Feinschliff', 'Übergabe']
};

/* ---------------------------------------------------------------- Kategorien
 * c(id, name, family, description, palettes, defaults, themes)
 * themes: t(id, name, synonyms, headline, sub, services[, overrides])
 */
const t = (id, name, synonyms, headline, sub, services, extra) => Object.assign({ id, name, synonyms, hero: { headline, sub }, services }, extra || {});
const RAW = [];
const c = (id, name, family, description, palettes, defaults, themes) => RAW.push({ id, name, family, description, palettes, defaults, themes });

/* Handwerk & Bau → craft: Werkstatt-Charakter, kräftige Kontraste, kondensierte Headlines wirken handfest und verlässlich. */
c('handwerk', 'Handwerk & Bau', 'craft', 'Betriebe, die bauen, renovieren und Räume gestalten.',
  [P('Signalorange & Anthrazit', '#C2410C', '#1C1D1F', '#F4F4F2'), P('Bauhelm-Gelb & Schwarz', '#F2B705', '#141414', '#F5F5F3'), P('Werkstatt-Blau', '#1D4E89', '#121820', '#F3F5F8')],
  { ribbon: 'Termine für Besichtigungen frei – jetzt unverbindlich anfragen.', about: { eyebrow: 'Über uns', title: 'Fachgerecht. Sauber. Pünktlich.', text: 'Wir sind ein inhabergeführter Handwerksbetrieb. Bei uns haben Sie einen festen Ansprechpartner vom ersten Termin bis zur Abnahme – mit klaren Absprachen und einer Baustelle, die wir ordentlich hinterlassen.' },
    servicesTitle: 'Was wir für Sie bauen.', highlight: { enabled: true, eyebrow: 'Unser Anspruch', title: 'Ein Angebot, das hält.', text: 'Sie erhalten ein verständliches Angebot mit allen Positionen. Änderungen sprechen wir vorher mit Ihnen ab.', bullets: ['Festpreisangebote', 'Fester Ansprechpartner', 'Saubere Baustelle', 'Termintreue'] },
    process: { title: 'So läuft Ihr Auftrag.', intro: 'Klare Schritte, damit Sie jederzeit wissen, woran Sie sind.', steps: PROC.craft }, team: { title: 'Ein Team, das anpackt.', text: 'Gelernte Fachkräfte und Auszubildende, die ihr Handwerk ernst nehmen.' } },
  [
    t('maler', 'Maler & Lackierer', ['maler', 'malerbetrieb', 'anstreicher', 'malermeister', 'lackierer', 'tapezierer'], 'Farbe, die bleibt.', 'Innenanstriche, Fassaden und Tapezierarbeiten – sauber abgeklebt und termingerecht.',
      ['Innenanstrich|Wände und Decken in Ihrer Wunschfarbe, inklusive Abdecken und Aufräumen.|Wohnen ohne Baustellenchaos.|brush', 'Fassadengestaltung|Reinigung, Ausbesserung und Anstrich Ihrer Fassade.|Schutz und frisches Aussehen.|home', 'Tapezierarbeiten|Vlies, Raufaser oder Designtapete – fachgerecht verklebt.|Saubere Kanten, glatte Flächen.|hammer', 'Lackierarbeiten|Türen, Fenster und Heizkörper neu lackiert.|Langlebige Oberflächen.|drop', 'Bodenbeschichtung|Garagen, Keller und Werkstätten strapazierfähig beschichtet.|Pflegeleichte Böden.|gear']),
    t('schreiner', 'Schreinerei & Tischlerei', ['schreiner', 'tischler', 'schreinerei', 'tischlerei', 'moebelbau', 'innenausbau'], 'Holz in Form gebracht.', 'Möbel nach Maß, Innenausbau und Reparaturen aus der eigenen Werkstatt.',
      ['Möbel nach Maß|Schränke, Regale und Einbauten, die exakt passen.|Jeder Zentimeter genutzt.|hammer', 'Innentüren|Beratung, Lieferung und Montage neuer Türen.|Ruhige Räume, schönes Bild.|home', 'Küchen & Bäder|Fronten, Arbeitsplatten und Waschtischunterbauten.|Alles aus einer Hand.|wrench', 'Reparaturen|Wir richten Schubladen, Fenster und Holzböden wieder her.|Länger Freude am Bestand.|gear']),
    t('dachdecker', 'Dachdecker', ['dachdecker', 'dachdeckerei', 'bedachung', 'dachsanierung', 'dach', 'zimmerei dach'], 'Ein Dach, auf das Verlass ist.', 'Neueindeckung, Sanierung und Reparaturen – vom Steildach bis zum Flachdach.',
      ['Dachsanierung|Erneuerung von Eindeckung, Lattung und Dämmung.|Werterhalt für Ihr Haus.|home', 'Flachdach|Abdichtung mit Bitumen oder Kunststoffbahnen.|Dicht bei jedem Wetter.|shield', 'Dachfenster|Einbau und Austausch von Wohndachfenstern.|Mehr Licht unterm Dach.|sun', 'Reparatur & Wartung|Schnelle Hilfe bei losen Ziegeln und undichten Stellen.|Kleine Schäden bleiben klein.|wrench', 'Dachrinnen|Montage, Reinigung und Erneuerung der Entwässerung.|Wasser läuft ab, wo es soll.|drop']),
    t('bauunternehmen', 'Bauunternehmen & Maurer', ['bauunternehmen', 'maurer', 'rohbau', 'baufirma', 'hochbau', 'bauunternehmer'], 'Wir bauen auf festem Grund.', 'Rohbau, Umbau und Sanierung für private und gewerbliche Bauherren.',
      ['Rohbau|Fundament, Mauerwerk und Decken nach Plan.|Solide Basis für Ihr Projekt.|hammer', 'Umbau & Anbau|Mehr Platz durch Anbau, Aufstockung oder neue Grundrisse.|Ihr Haus wächst mit.|home', 'Sanierung|Feuchte Keller, Risse und alte Bausubstanz fachgerecht saniert.|Gesunde Bausubstanz.|shield', 'Pflaster & Außenanlagen|Einfahrten, Terrassen und Wege.|Alles fertig bis zur Haustür.|truck']),
    t('fliesenleger', 'Fliesenleger', ['fliesenleger', 'fliesen', 'fliesenleger meister', 'badfliesen', 'plattenleger'], 'Fliesen, die passen.', 'Bäder, Küchen und Böden – präzise verlegt, sauber verfugt.',
      ['Badsanierung|Komplette Badrenovierung mit neuen Fliesen und Abdichtung.|Ein Bad wie neu.|drop', 'Bodenfliesen|Großformate, Feinsteinzeug und Naturstein.|Robuste, edle Böden.|home', 'Küchenspiegel|Fliesen und Platten hinter Herd und Spüle.|Pflegeleicht und schön.|brush', 'Balkon & Terrasse|Frostsichere Beläge im Außenbereich.|Draußen sicher stehen.|sun']),
    t('zimmerei', 'Zimmerei & Holzbau', ['zimmerer', 'zimmerei', 'holzbau', 'carport', 'dachstuhl', 'holzhaus'], 'Bauen mit Holz.', 'Dachstühle, Carports, Anbauten und Holzrahmenbau – fachgerecht geplant und gebaut.',
      ['Dachstuhl|Neubau und Sanierung von Dachkonstruktionen.|Tragfähig für Jahrzehnte.|home', 'Carport & Terrassendach|Maßgefertigt aus Holz, geplant für Ihr Grundstück.|Geschützt parken und sitzen.|car', 'Holzrahmenbau|Anbauten und Aufstockungen in Holzbauweise.|Schnell und nachhaltig.|leaf', 'Fassaden aus Holz|Verkleidungen mit Lärche, Douglasie oder Thermoholz.|Natürliche Optik.|hammer']),
    t('bodenleger', 'Bodenleger & Parkett', ['bodenleger', 'parkett', 'parkettleger', 'laminat', 'vinylboden', 'bodenbelag'], 'Der Boden unter Ihren Füßen.', 'Parkett, Vinyl, Laminat und Teppich – verlegt, geschliffen und gepflegt.',
      ['Parkett verlegen|Landhausdielen und Stabparkett fachgerecht verlegt.|Wärme und Wertigkeit.|home', 'Parkett schleifen|Alte Böden abschleifen, ölen oder versiegeln.|Wie neu, ohne Austausch.|brush', 'Vinyl & Designboden|Robuste Beläge für Küche, Flur und Gewerbe.|Pflegeleicht im Alltag.|gear', 'Untergrund & Ausgleich|Estrich prüfen, spachteln und vorbereiten.|Ein Boden ohne Wellen.|hammer']),
    t('metallbau', 'Metallbau & Schlosserei', ['schlosser', 'schlosserei', 'metallbau', 'stahlbau', 'gelaender', 'schweisser'], 'Stahl mit Haltung.', 'Geländer, Treppen, Tore und Konstruktionen aus Stahl und Edelstahl.',
      ['Geländer & Treppen|Innen und außen, aus Stahl, Edelstahl oder Glas.|Sicher und formschön.|hammer', 'Tore & Zäune|Einfahrtstore, Zäune und Briefkastenanlagen.|Ihr Grundstück im Blick.|shield', 'Vordächer & Balkone|Konstruktionen nach statischer Berechnung.|Geschützte Eingänge.|home', 'Schweiß- & Reparaturarbeiten|Instandsetzung von Bauteilen aus Metall.|Bewährtes bleibt erhalten.|wrench'])
  ]);

/* Haustechnik & Energie → craft: technische Gewerke mit Werkstattbezug; Energie-Themen profitieren vom klaren, kräftigen Auftritt. */
c('haustechnik', 'Haustechnik & Energie', 'craft', 'Strom, Wasser, Wärme und Energie fürs Gebäude.',
  [P('Strom-Blau & Graphit', '#0B5FA5', '#15181C', '#F3F6F9'), P('Energie-Grün', '#1E7A46', '#121A15', '#F3F7F4'), P('Wärme-Rot', '#B42318', '#1A1414', '#F7F4F3')],
  { ribbon: 'Wartungstermine und Beratung – rufen Sie uns an.', about: { eyebrow: 'Über uns', title: 'Technik, die einfach funktioniert.', text: 'Wir planen, installieren und warten die Haustechnik in Wohnungen, Häusern und Gewerbeobjekten. Sie bekommen verständliche Beratung und saubere Arbeit nach den geltenden Normen.' },
    servicesTitle: 'Unsere Leistungen.', highlight: { enabled: true, eyebrow: 'Service', title: 'Wartung, die sich rechnet.', text: 'Regelmäßige Wartung hält Anlagen effizient und verlängert ihre Lebensdauer. Wir erinnern Sie an fällige Termine.', bullets: ['Wartungsverträge', 'Fachgerechte Dokumentation', 'Ersatzteile vom Hersteller', 'Feste Ansprechpartner'] },
    process: { title: 'So gehen wir vor.', intro: 'Von der ersten Frage bis zur fertigen Anlage.', steps: ['Anfrage', 'Vor-Ort-Termin', 'Planung & Angebot', 'Installation', 'Einweisung & Wartung'] }, team: { title: 'Fachleute aus der Region.', text: 'Elektro-, Sanitär- und Heizungsfachkräfte mit regelmäßigen Schulungen.' } },
  [
    t('elektriker', 'Elektriker', ['elektriker', 'elektroinstallateur', 'elektro', 'elektrofirma', 'elektrotechnik', 'elektromeister'], 'Strom sicher im Griff.', 'Elektroinstallation, Sanierung und Prüfung für Haus und Gewerbe.',
      ['Elektroinstallation|Neubau und Sanierung nach aktueller Norm.|Sicherheit in jedem Raum.|bolt', 'Zählerschrank|Erneuerung und Erweiterung von Verteilungen.|Bereit für neue Verbraucher.|gear', 'Wallbox|Planung und Installation von Ladestationen.|Zuhause bequem laden.|car', 'E-Check & Prüfung|Prüfung ortsveränderlicher und fester Anlagen.|Nachweis für Versicherung und Betrieb.|shield', 'Smart Home|Licht, Rollläden und Heizung vernetzt steuern.|Komfort per Knopfdruck.|phone']),
    t('sanitaer-heizung', 'Sanitär & Heizung', ['sanitaer', 'heizung', 'shk', 'installateur', 'klempner', 'heizungsbauer', 'gas wasser'], 'Wärme und Wasser, zuverlässig.', 'Heizung, Bad und Installation – Beratung, Einbau und Wartung.',
      ['Heizungsmodernisierung|Beratung zu Wärmepumpe, Gas- und Hybridlösungen.|Effizient heizen.|flame', 'Badsanierung|Planung und Umbau inklusive bodengleicher Dusche.|Ein Bad, das zu Ihnen passt.|drop', 'Wartung|Jährliche Wartung Ihrer Heizungsanlage.|Weniger Ausfälle.|wrench', 'Notdienst|Schnelle Hilfe bei Rohrbruch und Heizungsausfall.|Hilfe, wenn es drängt.|phone']),
    t('photovoltaik', 'Solar & Photovoltaik', ['photovoltaik', 'solar', 'pv anlage', 'solaranlage', 'solarteur', 'stromspeicher'], 'Eigener Strom vom Dach.', 'Planung und Installation von Photovoltaik und Speichern.',
      ['Photovoltaikanlage|Auslegung nach Dach und Verbrauch.|Strom selbst erzeugen.|sun', 'Stromspeicher|Speicher für mehr Eigenverbrauch am Abend.|Unabhängiger vom Netz.|bolt', 'Wallbox-Kombination|E-Auto mit Sonnenstrom laden.|Fahren mit eigenem Strom.|car', 'Wartung & Monitoring|Regelmäßige Prüfung und Ertragskontrolle.|Die Anlage im Blick.|chart']),
    t('klima-kaelte', 'Klima & Kältetechnik', ['klimaanlage', 'klimatechnik', 'kaeltetechnik', 'lueftung', 'klima', 'kuehlung'], 'Das richtige Klima.', 'Klimaanlagen, Lüftung und Kältetechnik für Wohnung und Gewerbe.',
      ['Split-Klimaanlagen|Leise Geräte für Schlafzimmer und Büro.|Angenehme Temperaturen.|sun', 'Lüftungsanlagen|Kontrollierte Wohnraumlüftung mit Wärmerückgewinnung.|Frische Luft, weniger Wärmeverlust.|leaf', 'Gewerbekälte|Kühlräume und Kühltechnik für Gastronomie und Handel.|Ware sicher gekühlt.|gear', 'Wartung & Dichtheitsprüfung|Vorgeschriebene Prüfungen und Reinigung.|Effizient und regelkonform.|shield']),
    t('schornsteinfeger', 'Schornsteinfeger', ['schornsteinfeger', 'kaminkehrer', 'schornstein', 'kaminfeger', 'bezirksschornsteinfeger'], 'Sicher heizen, sauber atmen.', 'Kehren, Messen und Beraten rund um Feuerstätten.',
      ['Kehr- & Messarbeiten|Termingerechte Überprüfung Ihrer Anlagen.|Betriebssicherheit.|flame', 'Feuerstättenschau|Begutachtung von Öfen, Kaminen und Abgasanlagen.|Klare Auskunft.|shield', 'Energieberatung|Hinweise zur effizienten Heizung.|Weniger Verbrauch.|leaf', 'Kaminofen-Abnahme|Prüfung neuer Feuerstätten vor Inbetriebnahme.|Sicher starten.|home']),
    t('energieberater', 'Energieberatung', ['energieberater', 'energieberatung', 'gebaeudeenergieberater', 'energieausweis', 'sanierungsfahrplan'], 'Sanieren mit Plan.', 'Energieausweise, Sanierungsfahrpläne und Fördermittelberatung.',
      ['Energieausweis|Bedarfs- und Verbrauchsausweise für Verkauf und Vermietung.|Pflichtdokument ohne Aufwand.|book', 'Sanierungsfahrplan|Schritt für Schritt zum effizienten Haus.|Sanierung in sinnvoller Reihenfolge.|chart', 'Fördermittel|Unterstützung bei Anträgen für Förderprogramme.|Förderung nicht verschenken.|key', 'Baubegleitung|Fachliche Begleitung während der Sanierung.|Qualität gesichert.|shield'])
  ]);

/* Auto & Mobilität → craft: Werkstätten und Autohäuser leben von Technik-Kompetenz; Fahrschule bewusst hier, da Fahrzeugbezug stärker als Bildung. */
c('auto', 'Auto & Mobilität', 'craft', 'Werkstätten, Autohäuser und alles rund ums Fahren.',
  [P('Racing-Rot & Asphalt', '#C1121F', '#141516', '#F4F4F5'), P('Petrol & Stahl', '#0F6E7A', '#111718', '#F2F6F6'), P('Werkstatt-Gelb', '#E0A100', '#151515', '#F5F5F2')],
  { ribbon: 'Werkstatttermine diese Woche noch frei.', about: { eyebrow: 'Über uns', title: 'Ihr Fahrzeug in guten Händen.', text: 'Wir kümmern uns um Wartung, Reparatur und Pflege – herstellerunabhängig und mit ehrlicher Beratung, bevor wir etwas tauschen.' },
    servicesTitle: 'Alles für Ihr Fahrzeug.', highlight: { enabled: true, eyebrow: 'Transparenz', title: 'Erst fragen, dann schrauben.', text: 'Wir rufen Sie an, bevor zusätzliche Arbeiten anfallen. Keine Überraschungen bei der Abholung.', bullets: ['Kostenvoranschlag', 'Original- oder Qualitätsteile', 'Hol- und Bringservice nach Absprache', 'Ersatzwagen nach Verfügbarkeit'] },
    process: { title: 'So einfach geht’s.', intro: 'Termin machen, abgeben, abholen.', steps: ['Termin vereinbaren', 'Fahrzeugannahme', 'Diagnose & Rücksprache', 'Reparatur', 'Abholung'] }, team: { title: 'Mechaniker mit Leidenschaft.', text: 'Kfz-Mechatroniker, die Fahrzeuge aller Marken kennen.' } },
  [
    t('kfz-werkstatt', 'Kfz-Werkstatt', ['kfz werkstatt', 'autowerkstatt', 'werkstatt', 'kfz meister', 'mechaniker', 'autoreparatur', 'kfz'], 'Gut gewartet ankommen.', 'Inspektion, Reparatur und HU-Vorbereitung für alle Marken.',
      ['Inspektion|Wartung nach Herstellervorgaben.|Garantie bleibt erhalten.|wrench', 'Bremsen & Fahrwerk|Prüfung und Austausch verschlissener Teile.|Sicher unterwegs.|car', 'HU/AU-Vorbereitung|Vorab-Check und Abnahme durch Prüforganisation vor Ort.|Plakette ohne Umwege.|shield', 'Klimaservice|Desinfektion und Befüllung der Klimaanlage.|Frische Luft im Auto.|sun', 'Fehlerdiagnose|Auslesen und Prüfen der Fahrzeugelektronik.|Ursache statt Raten.|gear']),
    t('autohaus', 'Autohaus & Gebrauchtwagen', ['autohaus', 'gebrauchtwagen', 'autohandel', 'autohaendler', 'fahrzeughandel', 'neuwagen'], 'Ihr nächstes Auto wartet.', 'Geprüfte Gebrauchtwagen, Inzahlungnahme und Finanzierungsvermittlung.',
      ['Fahrzeugangebot|Geprüfte Fahrzeuge mit nachvollziehbarer Historie.|Kaufen mit gutem Gefühl.|car', 'Inzahlungnahme|Faire Bewertung Ihres bisherigen Fahrzeugs.|Ein Weg, zwei Erledigungen.|key', 'Finanzierung|Vermittlung von Finanzierung und Leasing über Partnerbanken.|Planbare Raten.|chart', 'Zulassungsservice|Wir übernehmen An- und Ummeldung.|Sofort losfahren.|book']),
    t('reifenservice', 'Reifenservice', ['reifen', 'reifenservice', 'reifenwechsel', 'reifenhandel', 'raeder', 'vulkaniseur'], 'Mit gutem Profil.', 'Reifenwechsel, Einlagerung und Achsvermessung.',
      ['Reifenwechsel|Saisonwechsel mit Wuchten und Drehmomentkontrolle.|Schnell fertig.|car', 'Einlagerung|Fachgerechte Lagerung Ihrer Räder.|Kein Platzproblem zuhause.|home', 'Achsvermessung|Exakte Einstellung des Fahrwerks.|Weniger Verschleiß.|gear', 'Neureifen|Beratung und Verkauf aller Marken.|Der passende Reifen.|cart']),
    t('fahrschule', 'Fahrschule', ['fahrschule', 'fuehrerschein', 'fahrlehrer', 'fahrstunden', 'motorradfuehrerschein'], 'Sicher zum Führerschein.', 'Theorie und Praxis für Auto, Motorrad und Anhänger.',
      ['Klasse B|Pkw-Führerschein mit geduldigen Fahrlehrern.|Gut vorbereitet zur Prüfung.|car', 'Motorrad|Klassen A, A1 und A2.|Zwei Räder, volle Freiheit.|star', 'Theorieunterricht|Abwechslungsreicher Unterricht und Lern-App.|Theorie verstehen.|book', 'Auffrischungsstunden|Wieder sicher fahren nach längerer Pause.|Neue Routine am Steuer.|calendar']),
    t('autopflege', 'Fahrzeugaufbereitung', ['autopflege', 'aufbereitung', 'fahrzeugaufbereitung', 'autoaufbereitung', 'car detailing', 'keramikversiegelung'], 'Glanz bis ins Detail.', 'Innen- und Außenaufbereitung, Politur und Versiegelung.',
      ['Innenreinigung|Polster, Leder und Kunststoffe gründlich gereinigt.|Wie frisch übernommen.|drop', 'Politur|Kratzer und Hologramme schonend entfernt.|Lack mit Tiefe.|spark', 'Versiegelung|Langzeitschutz für Lack und Felgen.|Pflege leicht gemacht.|shield', 'Verkaufsaufbereitung|Ihr Auto bereit für den Verkauf.|Besserer erster Eindruck.|star']),
    t('abschleppdienst', 'Abschlepp- & Pannendienst', ['abschleppdienst', 'pannendienst', 'abschleppen', 'pannenhilfe', 'bergung'], 'Hilfe, wenn nichts mehr geht.', 'Pannenhilfe, Abschleppen und Überführungen.',
      ['Pannenhilfe|Starthilfe und kleine Reparaturen vor Ort.|Schnell weiter.|wrench', 'Abschleppen|Transport in die Werkstatt Ihrer Wahl.|Ihr Fahrzeug sicher an Ort.|truck', 'Überführung|Fahrzeugtransporte für Privat und Gewerbe.|Zuverlässig ans Ziel.|car', 'Bergung|Unterstützung nach Unfällen.|Ruhe in stressigen Momenten.|phone']),
    t('fahrradladen', 'Fahrrad & E-Bike', ['fahrradladen', 'fahrrad', 'e bike', 'radladen', 'fahrradwerkstatt', 'zweirad'], 'Mehr Freude am Fahren.', 'Fahrräder, E-Bikes, Zubehör und Werkstattservice.',
      ['Beratung & Probefahrt|Das passende Rad für Alltag, Tour und Gelände.|Ein Rad, das passt.|star', 'Werkstatt|Inspektion, Reparatur und Umbau.|Sicher unterwegs.|wrench', 'E-Bike-Service|Akkupflege, Diagnose und Software-Updates.|Volle Reichweite.|bolt', 'Leasing|Dienstradleasing über gängige Anbieter.|Rad über den Arbeitgeber.|key'])
  ]);

/* Logistik & Transport → craft: Bewegung, Lastwagen und Lager – robust, verlässlich, ohne Verspieltheit. */
c('logistik', 'Logistik & Transport', 'craft', 'Umzüge, Kurierfahrten, Transporte und Lager.',
  [P('Fracht-Blau', '#1F4FA3', '#111622', '#F3F5F9'), P('Warnorange', '#D2550B', '#171513', '#F6F4F2'), P('Container-Grün', '#2C6E49', '#121815', '#F3F6F4')],
  { ribbon: 'Kurzfristige Aufträge möglich – fragen Sie an.', about: { eyebrow: 'Über uns', title: 'Pünktlich angekommen.', text: 'Wir bringen Waren, Möbel und Dokumente sicher an ihr Ziel. Mit eigener Flotte, geschulten Fahrern und festen Ansprechpartnern.' },
    servicesTitle: 'Was wir für Sie bewegen.', highlight: { enabled: true, eyebrow: 'Verlässlich', title: 'Sie wissen, wo Ihre Sendung ist.', text: 'Klare Zeitfenster und Rückmeldung bei Zustellung.', bullets: ['Feste Zeitfenster', 'Versicherter Transport', 'Eigene Fahrzeuge', 'Ansprechpartner erreichbar'] },
    process: { title: 'So läuft es ab.', intro: 'Von der Anfrage bis zur Zustellung.', steps: ['Anfrage', 'Angebot', 'Abholung', 'Transport', 'Zustellung'] }, team: { title: 'Fahrer und Disponenten.', text: 'Ein eingespieltes Team, das Termine ernst nimmt.' } },
  [
    t('umzug', 'Umzugsunternehmen', ['umzug', 'umzugsfirma', 'umzugsunternehmen', 'umzugshelfer', 'moebelspedition', 'umzugsservice'], 'Umziehen ohne Stress.', 'Privat- und Firmenumzüge mit Packservice und Montage.',
      ['Privatumzug|Vom Einpacken bis zum Aufbau in der neuen Wohnung.|Sie behalten den Kopf frei.|home', 'Firmenumzug|Planung, die den Betrieb kaum unterbricht.|Montag geht es weiter.|truck', 'Möbelmontage|Abbau, Aufbau und Küchenmontage.|Alles steht, wo es soll.|hammer', 'Halteverbotszone|Beantragung und Aufstellung der Schilder.|Kurze Wege beim Laden.|key']),
    t('kurier', 'Kurier & Express', ['kurier', 'kurierdienst', 'express', 'botendienst', 'direktfahrt', 'eilkurier'], 'Heute noch zugestellt.', 'Direktfahrten, Express und Botendienste für Unternehmen.',
      ['Direktfahrt|Ohne Umwege vom Absender zum Empfänger.|Schnellstmöglich am Ziel.|truck', 'Same-Day|Zustellung am selben Tag in der Region.|Frist gehalten.|calendar', 'Regelmäßige Touren|Feste Botenfahrten für Kanzleien, Praxen und Betriebe.|Planbare Abläufe.|users', 'Dokumentenkurier|Vertrauliche Unterlagen gegen Unterschrift.|Sicher übergeben.|shield']),
    t('spedition', 'Spedition', ['spedition', 'logistik', 'lkw transporte', 'gueterverkehr', 'frachtfuehrer', 'transportunternehmen'], 'Fracht in sicheren Händen.', 'Teil- und Komplettladungen, Lager und Distribution.',
      ['Komplettladungen|Transporte im Nah- und Fernverkehr.|Planbare Lieferketten.|truck', 'Teilladungen|Sammelgut zu fairen Konditionen.|Nur zahlen, was Sie brauchen.|chart', 'Lagerlogistik|Einlagerung, Kommissionierung und Versand.|Mehr Platz im Betrieb.|home', 'Sondertransporte|Planung für besondere Güter.|Auch das Schwierige.|gear']),
    t('taxi', 'Taxi & Fahrdienst', ['taxi', 'taxiunternehmen', 'fahrdienst', 'krankenfahrten', 'flughafentransfer', 'chauffeur'], 'Gut gefahren.', 'Taxi, Krankenfahrten und Flughafentransfers.',
      ['Taxifahrten|Rund um die Uhr nach Verfügbarkeit.|Ankommen ohne Parkplatzsuche.|car', 'Krankenfahrten|Fahrten zu Behandlungen, Abrechnung nach Verordnung.|Hilfe beim Ein- und Aussteigen.|heart', 'Flughafentransfer|Pünktliche Abholung mit Gepäck.|Entspannt in den Urlaub.|globe', 'Kurierfahrten|Kleine Sendungen schnell zugestellt.|Wenn es eilt.|truck']),
    t('entruempelung', 'Entrümpelung & Haushaltsauflösung', ['entruempelung', 'haushaltsaufloesung', 'wohnungsaufloesung', 'sperrmuell', 'raeumung', 'entsorgung'], 'Platz schaffen, Ruhe finden.', 'Entrümpelungen und Haushaltsauflösungen – besenrein übergeben.',
      ['Haushaltsauflösung|Diskret und respektvoll, auch im Trauerfall.|Wir übernehmen die Arbeit.|home', 'Keller & Dachboden|Räumung inklusive Entsorgung.|Endlich wieder Platz.|truck', 'Wertanrechnung|Verwertbares wird fair angerechnet.|Geringere Kosten.|chart', 'Besenreine Übergabe|Übergabe bereit für Vermieter oder Käufer.|Termin sicher geschafft.|key']),
    t('self-storage', 'Lager & Self-Storage', ['self storage', 'lagerraum', 'lagerbox', 'einlagerung', 'lager mieten'], 'Platz, wenn Sie ihn brauchen.', 'Lagerräume in verschiedenen Größen, flexibel mietbar.',
      ['Lagerboxen|Verschiedene Größen, monatlich kündbar.|Flexibel bleiben.|home', 'Zugang|Bequemer Zugang zu den Öffnungszeiten.|Kommen, wann es passt.|key', 'Sicherheit|Videoüberwachung und eigene Schlösser.|Ihr Eigentum geschützt.|shield', 'Umzugsbedarf|Kartons, Folie und Transporthilfen vor Ort.|Alles an einem Ort.|cart'])
  ]);

/* Gastronomie & Café → organic: Genuss braucht Wärme, weiche Formen, Serifen mit Charakter. Bars bleiben hier (Gastgeber-Gefühl > Party). */
c('gastro', 'Gastronomie & Café', 'organic', 'Restaurants, Cafés, Bars und Catering.',
  [P('Terrakotta & Creme', '#A8432A', '#1E1714', '#FAF6F0'), P('Olive & Leinen', '#556B2F', '#171A12', '#F7F5EE'), P('Bordeaux', '#7B1E3A', '#1B1216', '#FAF5F3')],
  { ribbon: 'Jetzt Tisch reservieren – auch für Gruppen.', about: { eyebrow: 'Willkommen', title: 'Gastgeber aus Leidenschaft.', text: 'Bei uns sollen Sie sich wohlfühlen: frisch zubereitete Gerichte, ehrliche Zutaten und ein Team, das sich Zeit für Sie nimmt.' },
    servicesTitle: 'Was wir für Sie zubereiten.', highlight: { enabled: true, eyebrow: 'Für Ihre Feier', title: 'Feiern Sie bei uns.', text: 'Geburtstag, Firmenfeier oder Familienessen – wir stellen Menü und Getränke nach Ihren Wünschen zusammen.', bullets: ['Gruppenmenüs', 'Separater Bereich nach Verfügbarkeit', 'Vegetarische Auswahl', 'Gutscheine'] },
    process: { title: 'So reservieren Sie.', intro: 'Ein kurzer Weg zu Ihrem Tisch.', steps: PROC.booking }, team: { title: 'Küche und Service.', text: 'Ein Team, das gerne kocht und gerne bewirtet.' } },
  [
    t('restaurant', 'Restaurant', ['restaurant', 'gasthaus', 'gaststaette', 'wirtshaus', 'speiselokal', 'bistro'], 'Gut essen, gern wiederkommen.', 'Saisonale Küche, frische Zutaten und ein herzlicher Service.',
      ['Mittagstisch|Wechselnde Gerichte zur Mittagszeit.|Gut essen in der Pause.|fork', 'Abendkarte|Saisonale Gerichte und Klassiker des Hauses.|Genuss am Abend.|star', 'Feiern & Gruppen|Menüs für Ihre Veranstaltung.|Gemeinsam genießen.|users', 'Außer Haus|Gerichte zum Mitnehmen.|Unsere Küche bei Ihnen.|cart']),
    t('cafe', 'Café', ['cafe', 'kaffee', 'kaffeehaus', 'coffee shop', 'kaffeebar', 'konditorei cafe'], 'Zeit für eine gute Tasse.', 'Kaffeespezialitäten, hausgemachter Kuchen und Frühstück.',
      ['Kaffeespezialitäten|Sorgfältig zubereitet aus ausgewählten Bohnen.|Jede Tasse mit Sorgfalt.|cup', 'Hausgemachter Kuchen|Täglich frisch aus der eigenen Backstube.|Wie bei Oma, nur schöner.|bread', 'Frühstück|Süß oder herzhaft, bis in den Mittag.|Guter Start in den Tag.|sun', 'Torten auf Bestellung|Für Geburtstag, Taufe und Feste.|Ihr Anlass, unsere Torte.|star']),
    t('pizzeria', 'Pizzeria & Italienisch', ['pizzeria', 'pizza', 'italiener', 'trattoria', 'pasta', 'ristorante'], 'Wie in Italien, nur näher.', 'Pizza aus dem Steinofen, frische Pasta und italienische Klassiker.',
      ['Pizza|Langer Teig, Steinofen, gute Zutaten.|Knusprig und luftig.|flame', 'Pasta|Hausgemachte Nudeln und klassische Saucen.|Ehrliche italienische Küche.|fork', 'Lieferservice|Bestellen und zuhause genießen.|Ohne Kochen satt.|truck', 'Feiern|Pizza- und Pastabuffet für Gruppen.|Unkompliziert feiern.|users']),
    t('bar', 'Bar & Kneipe', ['bar', 'kneipe', 'cocktailbar', 'pub', 'weinbar', 'lounge'], 'Der Abend beginnt hier.', 'Drinks, gute Musik und ein Ort zum Ankommen.',
      ['Cocktails|Klassiker und eigene Kreationen.|Für jeden Geschmack.|cup', 'Bier & Wein|Ausgewählte Sorten vom Fass und aus der Region.|Gutes im Glas.|star', 'Veranstaltungen|Quiz, Live-Musik und Themenabende.|Immer etwas los.|music', 'Private Feiern|Die Bar für Ihren Anlass mieten.|Ihr Abend, Ihre Gäste.|users']),
    t('catering', 'Catering & Partyservice', ['catering', 'partyservice', 'buffet', 'eventcatering', 'firmencatering'], 'Genuss, der zu Ihnen kommt.', 'Catering für Feiern, Firmen und Veranstaltungen.',
      ['Buffets|Kalt, warm oder gemischt – nach Ihren Wünschen.|Für jede Gästezahl.|fork', 'Fingerfood|Kleine Häppchen für Empfang und Stehtisch.|Elegant und unkompliziert.|star', 'Firmencatering|Lunch für Meetings und Betriebsfeiern.|Mitarbeiter gut versorgt.|users', 'Service & Equipment|Personal, Geschirr und Aufbau auf Wunsch.|Sie feiern, wir kümmern uns.|truck']),
    t('imbiss', 'Imbiss & Foodtruck', ['imbiss', 'foodtruck', 'grill', 'doener', 'burger', 'schnellrestaurant'], 'Schnell, frisch, lecker.', 'Frisch zubereitet zum Mitnehmen oder vor Ort.',
      ['Speisekarte|Unsere Klassiker frisch zubereitet.|Satt in wenigen Minuten.|fork', 'Mittagsangebot|Wechselnde Tagesgerichte.|Gut und günstig.|calendar', 'Foodtruck-Buchung|Wir kommen zu Ihrem Event.|Hingucker mit Geschmack.|truck', 'Vorbestellung|Telefonisch bestellen, ohne Wartezeit abholen.|Keine Schlange.|phone']),
    t('eiscafe', 'Eiscafé', ['eiscafe', 'eisdiele', 'eis', 'gelateria', 'eismanufaktur'], 'Eis mit Liebe gemacht.', 'Hausgemachtes Eis, Becher und Kaffee.',
      ['Hausgemachtes Eis|Täglich frisch in vielen Sorten.|Echte Zutaten.|star', 'Eisbecher|Klassiker und saisonale Kreationen.|Kleine Auszeit.|cup', 'Eistorten|Auf Bestellung für Ihren Anlass.|Kühle Überraschung.|calendar', 'Vegane Sorten|Fruchtig und cremig ohne Milch.|Genuss für alle.|leaf'])
  ]);

/* Lebensmittel & Hofladen → organic: handgemachte Lebensmittel, Herkunft und Region – warmes Creme, Erdtöne, Serifen. */
c('lebensmittel', 'Lebensmittel & Hofladen', 'organic', 'Bäckereien, Metzgereien, Hofläden und Feinkost.',
  [P('Brot & Creme', '#8A4B1F', '#1D1611', '#FAF5EC'), P('Wiesengrün', '#3F6B2A', '#141A12', '#F6F7EF'), P('Weinrot', '#7A2335', '#1B1215', '#FAF5F2')],
  { ribbon: 'Vorbestellungen nehmen wir gerne telefonisch entgegen.', about: { eyebrow: 'Unsere Herkunft', title: 'Handwerk, das man schmeckt.', text: 'Wir stellen unsere Produkte mit Sorgfalt her und kennen die Herkunft unserer Zutaten. Was bei uns in der Theke liegt, machen wir am liebsten selbst.' },
    servicesTitle: 'Aus unserem Sortiment.', highlight: { enabled: true, eyebrow: 'Regional', title: 'Kurze Wege, frische Ware.', text: 'Viele Zutaten beziehen wir von Betrieben aus der Umgebung.', bullets: ['Eigene Herstellung', 'Regionale Partner', 'Vorbestellung', 'Saisonale Spezialitäten'] },
    process: { title: 'So bestellen Sie vor.', intro: 'Für Feste und größere Mengen.', steps: ['Anrufen oder schreiben', 'Wunsch besprechen', 'Abholtermin', 'Frisch abholen'] }, team: { title: 'Mit Herz und Hand.', text: 'Ein Familienbetrieb mit erfahrenen Fachkräften.' } },
  [
    t('baeckerei', 'Bäckerei', ['baeckerei', 'baecker', 'backstube', 'brot', 'broetchen', 'backwaren'], 'Jeden Morgen frisch.', 'Brot, Brötchen und Gebäck aus eigener Backstube.',
      ['Brot|Sauerteig und lange Teigführung für vollen Geschmack.|Brot, das länger frisch bleibt.|bread', 'Brötchen & Snacks|Frisch belegt für unterwegs.|Gutes Frühstück auf die Hand.|sun', 'Kuchen & Feingebäck|Saisonal und nach Hausrezept.|Süße Momente.|star', 'Vorbestellung|Größere Mengen für Feiern und Firmen.|Pünktlich bereit.|calendar']),
    t('metzgerei', 'Metzgerei', ['metzgerei', 'metzger', 'fleischerei', 'fleischer', 'wurst', 'schlachterei'], 'Gutes Fleisch braucht Zeit.', 'Fleisch und Wurst aus eigener Herstellung, Partyservice und Mittagstisch.',
      ['Frischfleisch|Von Tieren aus der Region.|Herkunft, die man kennt.|fork', 'Hausgemachte Wurst|Nach eigenen Rezepten hergestellt.|Geschmack mit Tradition.|star', 'Grillpakete|Zusammengestellt für Ihre Feier.|Gut vorbereitet grillen.|flame', 'Partyservice|Platten und Buffets auf Bestellung.|Feiern ohne Aufwand.|users']),
    t('hofladen', 'Hofladen', ['hofladen', 'direktvermarktung', 'bauernladen', 'hofverkauf', 'regionalladen'], 'Direkt vom Hof.', 'Eier, Gemüse, Milchprodukte und mehr aus eigener Erzeugung.',
      ['Obst & Gemüse|Je nach Saison frisch geerntet.|Erntefrisch auf den Tisch.|leaf', 'Eier & Milch|Von unseren Tieren.|Kurze Wege.|home', 'Selbstbedienung|Verkaufsautomat und Regal mit Vertrauenskasse.|Einkaufen, wann es passt.|key', 'Geschenkkörbe|Regionale Spezialitäten zusammengestellt.|Ein Geschenk mit Herkunft.|heart']),
    t('konditorei', 'Konditorei', ['konditorei', 'konditor', 'torten', 'patisserie', 'hochzeitstorte'], 'Kleine Kunstwerke zum Genießen.', 'Torten, Pralinen und Feingebäck nach eigenen Rezepten.',
      ['Torten|Klassisch oder modern, für jeden Anlass.|Der Mittelpunkt Ihrer Feier.|star', 'Hochzeitstorten|Beratung und Probierstück nach Absprache.|Ihr Tag, Ihre Torte.|heart', 'Pralinen|Handgemacht in kleinen Mengen.|Feines zum Verschenken.|spark', 'Café|Genießen Sie vor Ort.|Pause mit Stil.|cup']),
    t('feinkost', 'Feinkost & Delikatessen', ['feinkost', 'delikatessen', 'feinkostladen', 'kaese', 'spezialitaeten'], 'Ausgesuchtes für Genießer.', 'Käse, Öle, Pasta und Spezialitäten von kleinen Erzeugern.',
      ['Käsetheke|Ausgewählte Sorten, fachkundig beraten.|Probieren erwünscht.|star', 'Öl & Essig|Von kleinen Mühlen und Manufakturen.|Qualität, die man schmeckt.|drop', 'Präsentkörbe|Individuell für Kunden und Freunde.|Geschenke mit Geschmack.|heart', 'Verkostungen|Abende rund um Käse, Wein und Öl.|Genuss erleben.|calendar']),
    t('weingut', 'Weingut & Weinhandel', ['weingut', 'weinhandel', 'winzer', 'weinhandlung', 'wein', 'weinladen'], 'Wein mit Herkunft.', 'Weine aus eigenem Anbau oder sorgfältig ausgewählt – mit Beratung.',
      ['Weinverkauf|Ab Hof oder im Laden.|Der passende Wein.|cup', 'Weinproben|Für Gruppen und Firmen auf Anfrage.|Gemeinsam entdecken.|users', 'Geschenke|Weinpräsente für jeden Anlass.|Freude verschenken.|heart', 'Versand|Lieferung im Inland.|Ihr Lieblingswein zuhause.|truck']),
    t('brauerei', 'Brauerei', ['brauerei', 'craft beer', 'brauhaus', 'bier', 'gasthausbrauerei'], 'Gebraut mit Geduld.', 'Biere aus eigener Brauerei, Führungen und Ausschank.',
      ['Unsere Biere|Klassische und saisonale Sorten.|Frisch aus dem Sudhaus.|cup', 'Brauereiführung|Blick hinter die Kulissen.|Wissen, was im Glas ist.|users', 'Fassbier für Feste|Fässer und Zapfanlage zum Ausleihen.|Feiern mit eigenem Hahn.|calendar', 'Shop|Biere und Geschenke zum Mitnehmen.|Für Zuhause.|cart'])
  ]);

/* Handel & Einzelhandel → editorial: Boutiquen und Fachgeschäfte inszenieren Produkte; minimal, mit Raum für Bilder. */
c('handel', 'Handel & Einzelhandel', 'editorial', 'Fachgeschäfte, Boutiquen und Läden vor Ort.',
  [P('Ink & Messing', '#8C6A1F', '#141414', '#F7F6F3'), P('Salbei', '#3F6E5A', '#121715', '#F4F6F4'), P('Mitternacht', '#2B3A67', '#0F121B', '#F4F5F8')],
  { ribbon: 'Neue Kollektion eingetroffen – besuchen Sie uns.', about: { eyebrow: 'Unser Laden', title: 'Ausgewählt mit Sorgfalt.', text: 'Wir führen Produkte, hinter denen wir stehen, und nehmen uns Zeit für Ihre Beratung. Kommen Sie vorbei – oder rufen Sie an, wir legen Ihnen gern etwas zurück.' },
    servicesTitle: 'Bei uns finden Sie.', highlight: { enabled: true, eyebrow: 'Service', title: 'Mehr als ein Kassenbon.', text: 'Persönliche Beratung, Bestellservice und Geschenkverpackung gehören bei uns dazu.', bullets: ['Persönliche Beratung', 'Bestellservice', 'Geschenkverpackung', 'Gutscheine'] },
    process: { title: 'So einfach geht’s.', intro: 'Wie wir Ihren Wunsch erfüllen.', steps: ['Vorbeikommen oder anrufen', 'Beratung', 'Bestellen oder mitnehmen', 'Abholen'] }, team: { title: 'Menschen mit Fachwissen.', text: 'Wir kennen unser Sortiment und beraten ehrlich.' } },
  [
    t('modeboutique', 'Modeboutique', ['boutique', 'modeladen', 'mode', 'bekleidung', 'damenmode', 'herrenmode'], 'Kleidung mit Haltung.', 'Ausgewählte Mode und persönliche Stilberatung.',
      ['Kollektionen|Ausgewählte Marken und kleine Labels.|Mode, die nicht jeder trägt.|star', 'Stilberatung|Wir nehmen uns Zeit für Sie.|Sicher im eigenen Stil.|chat', 'Änderungsservice|Kürzen und Anpassen nach Absprache.|Passt perfekt.|scissors', 'Gutscheine|Für jeden Betrag.|Freude zum Aussuchen.|heart']),
    t('buchhandlung', 'Buchhandlung', ['buchhandlung', 'buchladen', 'buecher', 'buchhaendler', 'antiquariat'], 'Gute Bücher, gut beraten.', 'Romane, Sachbücher und Kinderbücher – mit Bestellservice.',
      ['Sortiment|Neuerscheinungen und Lieblingsbücher des Teams.|Entdecken statt suchen.|book', 'Bestellservice|Jedes lieferbare Buch, oft schon am nächsten Tag.|Schnell zum Wunschtitel.|truck', 'Lesungen|Veranstaltungen mit Autorinnen und Autoren.|Literatur erleben.|users', 'Schulbücher|Bestellung nach Listen der Schulen.|Bequem erledigt.|graduation']),
    t('juwelier', 'Juwelier & Goldschmied', ['juwelier', 'goldschmied', 'schmuck', 'trauringe', 'uhrmacher'], 'Schmuck, der bleibt.', 'Schmuck, Trauringe und Uhren – mit eigener Werkstatt.',
      ['Trauringe|Beratung und Anfertigung nach Ihren Wünschen.|Ein Symbol für immer.|heart', 'Unikate|Schmuck nach eigenem Entwurf.|Einzigartig wie Sie.|spark', 'Reparatur|Ketten, Ringe und Uhren instand gesetzt.|Erbstücke bewahren.|wrench', 'Altgold|Faire Bewertung und Ankauf.|Transparent bewertet.|scale']),
    t('moebelhaus', 'Möbel & Wohnen', ['moebel', 'moebelhaus', 'wohnaccessoires', 'einrichtung', 'interior shop', 'wohnen'], 'Wohnen mit Gefühl.', 'Möbel, Leuchten und Accessoires für ein schönes Zuhause.',
      ['Möbel|Sofas, Tische und Stauraum in guter Qualität.|Lange Freude daran.|home', 'Einrichtungsberatung|Ideen für Ihre Räume.|Stimmiges Gesamtbild.|chat', 'Lieferung & Montage|Wir bringen und bauen auf.|Ohne Schleppen.|truck', 'Accessoires|Textilien, Leuchten und Deko.|Der letzte Schliff.|star']),
    t('handyshop', 'Elektronik & Handyshop', ['handyshop', 'elektronik', 'handyreparatur', 'handy reparatur', 'smartphone', 'mobilfunk', 'elektrofachhandel'], 'Technik, die Sie verstehen.', 'Smartphones, Zubehör, Verträge und Reparatur.',
      ['Reparatur|Display, Akku und Ladebuchse oft am selben Tag.|Schnell wieder erreichbar.|wrench', 'Geräte & Zubehör|Smartphones, Tablets und Zubehör.|Gut ausgestattet.|phone', 'Verträge|Beratung zu Tarifen verschiedener Anbieter.|Der passende Tarif.|chat', 'Datenübertragung|Umzug Ihrer Daten aufs neue Gerät.|Nichts geht verloren.|gear']),
    t('optiker', 'Optiker & Hörakustik', ['optiker', 'brillen', 'augenoptiker', 'kontaktlinsen', 'hoerakustiker', 'hoergeraete'], 'Gut sehen, gut hören.', 'Brillen, Kontaktlinsen und Hörsysteme mit Fachberatung.',
      ['Sehtest|Augenglasbestimmung durch Fachpersonal.|Klare Werte.|star', 'Brillen|Fassungen bekannter und unabhängiger Marken.|Eine Brille, die zu Ihnen passt.|spark', 'Kontaktlinsen|Anpassung und Nachkontrolle.|Freie Sicht.|drop', 'Hörsysteme|Hörtest, Anpassung und Service.|Wieder mittendrin.|heart']),
    t('geschenkeladen', 'Geschenke & Concept Store', ['geschenkeladen', 'concept store', 'geschenke', 'dekoladen', 'papeterie', 'lifestyle shop'], 'Kleine Dinge, große Freude.', 'Geschenke, Papeterie und Lieblingsstücke von kleinen Herstellern.',
      ['Geschenkideen|Für jeden Anlass und jedes Budget.|Nie mehr ratlos.|heart', 'Papeterie|Karten, Notizbücher und Schreibwaren.|Schönes für jeden Tag.|book', 'Geschenkverpackung|Liebevoll verpackt.|Sofort bereit.|star', 'Lokale Hersteller|Produkte aus der Region.|Etwas Besonderes.|leaf'])
  ]);

/* Gesundheit & Praxis → calm: Vertrauen, Hygiene, Ruhe. Helle Flächen, Petrol/Blau. Keine Heilversprechen (HWG). Physiotherapie bewusst hier, nicht bei Fitness. */
c('gesundheit', 'Gesundheit & Praxis', 'calm', 'Arzt-, Zahnarzt- und Therapiepraxen.',
  [P('Petrol & Weiß', '#0F6B73', '#0E1A1C', '#F3F7F7'), P('Klinik-Blau', '#1F5FA6', '#0F1620', '#F4F7FB'), P('Salbeigrün', '#2F6B57', '#101815', '#F3F7F5')],
  { ribbon: 'Termine nach Vereinbarung – rufen Sie uns an.', about: { eyebrow: 'Unsere Praxis', title: 'Zeit für Ihre Fragen.', text: 'In unserer Praxis legen wir Wert auf eine ruhige Atmosphäre, verständliche Erklärungen und eine sorgfältige Behandlung nach aktuellem fachlichen Stand.' },
    servicesTitle: 'Unser Leistungsspektrum.', highlight: { enabled: true, eyebrow: 'Praxisinformationen', title: 'Gut vorbereitet zum Termin.', text: 'Bitte bringen Sie Ihre Versichertenkarte und vorhandene Befunde mit. Bei Verhinderung sagen Sie Ihren Termin bitte rechtzeitig ab.', bullets: ['Termine nach Vereinbarung', 'Barrierearmer Zugang', 'Alle Kassen und Privat', 'Hausbesuche nach Absprache'] },
    process: { title: 'Ihr Weg zu uns.', intro: 'So läuft Ihr Besuch ab.', steps: ['Termin vereinbaren', 'Anmeldung', 'Gespräch', 'Untersuchung bzw. Behandlung', 'Nachsorge'] }, team: { title: 'Unser Praxisteam.', text: 'Ein erfahrenes Team, das sich Zeit für Sie nimmt.' } },
  [
    t('hausarzt', 'Hausarztpraxis', ['hausarzt', 'allgemeinmedizin', 'arztpraxis', 'praxis', 'internist', 'arzt'], 'Ihre Hausarztpraxis.', 'Allgemeinmedizinische Versorgung für die ganze Familie.',
      ['Vorsorge|Check-up und Früherkennungsuntersuchungen.|Frühzeitig informiert.|stethoscope', 'Impfungen|Beratung und Impfung nach STIKO-Empfehlung.|Gut geschützt.|shield', 'Chronische Erkrankungen|Begleitung und regelmäßige Kontrollen.|Kontinuität in der Betreuung.|heart', 'Hausbesuche|Für Patientinnen und Patienten, die nicht in die Praxis kommen können.|Versorgung zuhause.|home']),
    t('zahnarzt', 'Zahnarztpraxis', ['zahnarzt', 'zahnarztpraxis', 'zahnmedizin', 'kieferorthopaede', 'zahnreinigung', 'dentist'], 'Für ein gesundes Lächeln.', 'Vorsorge, Zahnerhalt und Zahnersatz in angenehmer Atmosphäre.',
      ['Prophylaxe|Professionelle Zahnreinigung und Kontrolle.|Vorsorge statt Nachsorge.|tooth', 'Zahnerhalt|Füllungen und Wurzelbehandlungen.|Eigene Zähne bewahren.|shield', 'Zahnersatz|Kronen, Brücken und Prothesen.|Sorgfältig geplant.|star', 'Angstpatienten|Ruhige Behandlung mit ausführlicher Aufklärung.|Zeit und Ruhe für Sie.|heart']),
    t('physiotherapie', 'Physiotherapie', ['physiotherapie', 'physiotherapeut', 'krankengymnastik', 'physio', 'manuelle therapie', 'lymphdrainage'], 'Bewegung mit Plan.', 'Krankengymnastik, manuelle Therapie und Lymphdrainage auf Verordnung und privat.',
      ['Krankengymnastik|Individuelle Übungen für Ihren Alltag.|Übungen, die zu Ihnen passen.|dumbbell', 'Manuelle Therapie|Gezielte Behandlung von Gelenken und Muskulatur.|Individuell abgestimmt.|heart', 'Lymphdrainage|Sanfte Entstauungstherapie.|Behutsam angewendet.|drop', 'Hausbesuche|Behandlung zuhause auf Verordnung.|Therapie ohne Anfahrt.|home']),
    t('ergotherapie', 'Ergotherapie & Logopädie', ['ergotherapie', 'logopaedie', 'ergotherapeut', 'logopaede', 'sprachtherapie'], 'Selbstständig im Alltag.', 'Therapie für Kinder und Erwachsene auf ärztliche Verordnung.',
      ['Ergotherapie Kinder|Förderung von Motorik, Wahrnehmung und Konzentration.|Spielerisch Fortschritte machen.|baby', 'Ergotherapie Erwachsene|Alltagstraining nach Erkrankung oder Unfall.|An Ihren Zielen orientiert.|users', 'Logopädie|Sprach-, Sprech-, Stimm- und Schlucktherapie.|Individuell abgestimmt.|chat', 'Elternberatung|Tipps für den Alltag zuhause.|Gemeinsam am Ziel.|heart']),
    t('psychotherapie', 'Psychotherapie', ['psychotherapie', 'psychotherapeut', 'psychologe', 'therapie', 'verhaltenstherapie'], 'Ein Ort zum Durchatmen.', 'Psychotherapeutische Behandlung für Erwachsene in vertraulichem Rahmen.',
      ['Erstgespräch|Klärung Ihres Anliegens in der Sprechstunde.|Orientierung finden.|chat', 'Einzeltherapie|Behandlung nach anerkannten Verfahren.|Vertraulich und strukturiert.|heart', 'Gruppentherapie|Austausch in kleinen Gruppen.|Sie sind nicht allein.|users', 'Kostenübernahme|Informationen zu Kasse und Privatversicherung.|Klarheit vor dem Start.|book']),
    t('heilpraktiker', 'Naturheilpraxis', ['heilpraktiker', 'naturheilpraxis', 'naturheilkunde', 'osteopathie', 'akupunktur'], 'Ganzheitlich betrachtet.', 'Naturheilkundliche Verfahren als Ergänzung – mit ausführlichem Gespräch.',
      ['Anamnese|Ausführliches Gespräch zu Ihrer Situation.|Zeit für Ihre Fragen.|chat', 'Osteopathie|Manuelle Behandlung nach osteopathischen Grundsätzen.|Achtsam behandelt.|heart', 'Akupunktur|Behandlung nach traditionellen Methoden.|Ergänzend zur Schulmedizin.|leaf', 'Beratung|Hinweise zu Lebensstil und Alltag.|Bewusster leben.|sun']),
    t('apotheke', 'Apotheke', ['apotheke', 'apotheker', 'pharmazie', 'medikamente', 'arzneimittel'], 'Gut beraten, gut versorgt.', 'Arzneimittel, Beratung und Service in Ihrer Nähe.',
      ['Beratung|Fachkundige Auskunft zu Arzneimitteln.|Sicher einnehmen.|chat', 'Vorbestellung|Rezept senden, später abholen.|Keine Wartezeit.|phone', 'Botendienst|Lieferung nach Hause nach Absprache.|Versorgt, ohne loszugehen.|truck', 'Messungen|Blutdruck- und weitere Messungen.|Werte im Blick.|stethoscope'])
  ]);

/* Pflege & Betreuung → calm: Fürsorge braucht Ruhe und Wärme, aber keine Verspieltheit; warmes Pflaume/Petrol statt Klinikblau. */
c('pflege', 'Pflege & Betreuung', 'calm', 'Pflegedienste, Tagespflege und Seniorenbetreuung.',
  [P('Pflaume & Sand', '#7A3E6B', '#1A1219', '#F8F5F6'), P('Petrolgrün', '#16726A', '#0E1817', '#F2F7F6'), P('Vertrauensblau', '#2C5C99', '#10151E', '#F4F6FA')],
  { ribbon: 'Freie Kapazitäten – sprechen Sie uns an.', about: { eyebrow: 'Über uns', title: 'Pflege mit Herz und Verstand.', text: 'Wir begleiten Menschen, die Unterstützung brauchen, und entlasten ihre Angehörigen. Verlässlich, respektvoll und mit festen Bezugspersonen.' },
    servicesTitle: 'Wie wir unterstützen.', highlight: { enabled: true, eyebrow: 'Beratung', title: 'Wir helfen bei Anträgen.', text: 'Pflegegrad, Entlastungsbetrag, Verhinderungspflege: Wir erklären die Leistungen der Pflegeversicherung und unterstützen bei Anträgen.', bullets: ['Beratung nach § 37.3 SGB XI', 'Unterstützung bei Anträgen', 'Abrechnung mit der Kasse', 'Feste Bezugspersonen'] },
    process: { title: 'So beginnen wir.', intro: 'In Ruhe und Schritt für Schritt.', steps: PROC.care }, team: { title: 'Menschen, die da sind.', text: 'Examinierte Pflegefachkräfte und Betreuungskräfte mit Erfahrung.' } },
  [
    t('pflegedienst', 'Ambulanter Pflegedienst', ['pflegedienst', 'ambulante pflege', 'krankenpflege', 'haeusliche pflege', 'altenpflege'], 'Zuhause gut versorgt.', 'Grund- und Behandlungspflege in Ihrer gewohnten Umgebung.',
      ['Grundpflege|Unterstützung bei Körperpflege und Mobilität.|Würdevoll im Alltag.|heart', 'Behandlungspflege|Medikamente, Verbände und Injektionen nach ärztlicher Verordnung.|Fachlich sicher versorgt.|stethoscope', 'Verhinderungspflege|Vertretung, wenn Angehörige eine Pause brauchen.|Entlastung für die Familie.|users', 'Beratungseinsätze|Pflichtberatung bei Pflegegeldbezug.|Gut informiert.|chat']),
    t('tagespflege', 'Tagespflege', ['tagespflege', 'seniorentagespflege', 'tagesstaette senioren', 'tagesbetreuung'], 'Gemeinsam durch den Tag.', 'Betreuung tagsüber mit Fahrdienst, Mahlzeiten und Aktivitäten.',
      ['Tagesstruktur|Gemeinsame Mahlzeiten und Aktivitäten.|Ein Tag mit Rhythmus.|calendar', 'Fahrdienst|Abholung und Heimfahrt.|Bequem hin und zurück.|car', 'Aktivierung|Gedächtnistraining, Bewegung und Gespräch.|Fit und eingebunden.|spark', 'Entlastung|Angehörige gewinnen freie Zeit.|Kraft schöpfen.|heart']),
    t('seniorenbetreuung', 'Seniorenbetreuung & Alltagshilfe', ['seniorenbetreuung', 'alltagshilfe', 'alltagsbegleitung', 'betreuungsdienst', 'seniorenhilfe'], 'Hilfe im Alltag.', 'Begleitung, Haushalt und Gesellschaft – abrechenbar über den Entlastungsbetrag.',
      ['Begleitung|Arzttermine, Einkäufe und Spaziergänge.|Nicht allein unterwegs.|users', 'Haushaltshilfe|Unterstützung bei Wohnung und Wäsche.|Ein gepflegtes Zuhause.|home', 'Gesellschaft|Gespräche, Spiele und Vorlesen.|Gemeinsame Zeit.|heart', 'Abrechnung|Direkt mit der Pflegekasse nach Anerkennung.|Unkompliziert finanziert.|book']),
    t('intensivpflege', 'Außerklinische Intensivpflege', ['intensivpflege', 'beatmungspflege', 'ausserklinische intensivpflege', '1 zu 1 pflege'], 'Intensiv betreut, zuhause.', 'Versorgung beatmeter und intensivpflegebedürftiger Menschen.',
      ['1:1-Versorgung|Pflege rund um die Uhr durch Fachkräfte.|Fachlich betreut, Tag und Nacht.|shield', 'Überleitung|Begleitung vom Krankenhaus nach Hause.|Gut vorbereiteter Übergang.|home', 'Angehörigenberatung|Anleitung und Unterstützung im Alltag.|Mehr Sicherheit.|chat', 'Koordination|Zusammenarbeit mit Ärzten und Therapeuten.|Alles aus einer Hand.|users']),
    t('betreutes-wohnen', 'Betreutes Wohnen', ['betreutes wohnen', 'seniorenwohnen', 'servicewohnen', 'wohngemeinschaft senioren'], 'Selbstständig wohnen, sicher leben.', 'Barrierefreie Wohnungen mit Service und Ansprechpartnern vor Ort.',
      ['Wohnungen|Barrierefreie Apartments in verschiedenen Größen.|Ein eigenes Zuhause.|home', 'Notruf|Hausnotruf rund um die Uhr.|Hilfe auf Knopfdruck.|phone', 'Gemeinschaft|Veranstaltungen und Treffpunkte im Haus.|Nachbarn, die man kennt.|users', 'Zusatzleistungen|Pflege und Haushaltshilfe nach Bedarf.|Unterstützung bei Bedarf.|heart'])
  ]);

/* Beauty & Kosmetik → editorial: Salons verkaufen Stil – Serifen, viel Raum, Bilder. Barbershop & Tattoo in dunklen Paletten derselben Familie. */
c('beauty', 'Beauty & Kosmetik', 'editorial', 'Friseure, Kosmetik-, Nagel- und Tattoostudios.',
  [P('Rosé & Espresso', '#9E4A5A', '#1A1314', '#FAF5F5'), P('Schwarz & Gold', '#8A6A1E', '#101010', '#F7F5F0'), P('Puder & Pflaume', '#6E3B6E', '#171117', '#F8F5F8')],
  { ribbon: 'Online-Termine auf Anfrage – rufen Sie uns an.', about: { eyebrow: 'Studio', title: 'Zeit für Sie.', text: 'Bei uns stehen Sie im Mittelpunkt. Wir beraten ehrlich, arbeiten mit hochwertigen Produkten und nehmen uns Zeit für jede Behandlung.' },
    servicesTitle: 'Unsere Behandlungen.', highlight: { enabled: true, eyebrow: 'Verschenken', title: 'Gutscheine für Ihre Liebsten.', text: 'Für jede Behandlung oder einen freien Betrag – schön verpackt.', bullets: ['Gutscheine', 'Pflegeprodukte zum Mitnehmen', 'Termine nach Vereinbarung', 'Hochwertige Produkte'] },
    process: { title: 'So buchen Sie.', intro: 'Wenige Schritte zu Ihrem Termin.', steps: PROC.booking }, team: { title: 'Unser Team.', text: 'Ausgebildete Fachkräfte mit Gespür für Stil.' } },
  [
    t('friseur', 'Friseur', ['friseur', 'friseursalon', 'frisoer', 'haarstudio', 'coiffeur', 'salon'], 'Haare mit Charakter.', 'Schnitt, Farbe und Styling für Damen, Herren und Kinder.',
      ['Schnitt & Styling|Ein Schnitt, der zu Ihnen passt.|Gut aussehen, jeden Tag.|scissors', 'Farbe|Strähnen, Balayage und Glossing.|Farbe mit Tiefe.|brush', 'Pflege|Pflegebehandlungen für Kopfhaut und Haar.|Gesundes Haargefühl.|drop', 'Hochsteckfrisuren|Für Hochzeit und besondere Anlässe.|Ihr großer Auftritt.|star']),
    t('kosmetikstudio', 'Kosmetikstudio', ['kosmetik', 'kosmetikstudio', 'kosmetikerin', 'gesichtsbehandlung', 'beauty salon', 'hautpflege'], 'Schöne Haut beginnt hier.', 'Gesichtsbehandlungen, Pflege und Beratung.',
      ['Gesichtsbehandlung|Reinigung, Peeling und Pflege nach Hauttyp.|Ein frisches Hautgefühl.|drop', 'Augenbrauen & Wimpern|Färben, Zupfen und Lifting.|Ausdrucksvoller Blick.|star', 'Make-up|Tages- und Anlass-Make-up.|Bereit für Ihren Moment.|brush', 'Hautberatung|Empfehlungen für Ihre Pflege zuhause.|Die richtige Routine.|chat']),
    t('nagelstudio', 'Nagelstudio', ['nagelstudio', 'naegel', 'maniküre', 'manikuere', 'gelnaegel', 'nail design'], 'Hände, die auffallen.', 'Maniküre, Gel und Nageldesign.',
      ['Maniküre|Pflege für Hände und Nägel.|Gepflegte Hände.|spark', 'Gel & Modellage|Haltbare Nägel in Ihrer Wunschform.|Schön für Wochen.|star', 'Nail Art|Designs von dezent bis auffällig.|Kleine Kunstwerke.|brush', 'Pediküre|Pflege für die Füße.|Leichte Schritte.|drop']),
    t('barbershop', 'Barbershop', ['barbershop', 'barber', 'herrenfriseur', 'bartpflege', 'rasur'], 'Schnitt. Bart. Haltung.', 'Herrenschnitte, Bartpflege und klassische Rasur.',
      ['Haarschnitt|Fades, Klassiker und moderne Schnitte.|Sauber bis ins Detail.|scissors', 'Bartpflege|Konturen, Trimmen und Pflege.|Ein Bart mit Form.|star', 'Nassrasur|Mit heißem Tuch und Messer.|Ein Ritual.|drop', 'Pflegeprodukte|Bartöl, Pomade und mehr.|Der Look für zuhause.|cart']),
    t('tattoo', 'Tattoostudio', ['tattoo', 'tattoostudio', 'taetowierer', 'piercing', 'tattoo artist'], 'Kunst, die unter die Haut geht.', 'Individuelle Tattoos nach Beratung und eigenem Entwurf.',
      ['Beratung|Wir besprechen Motiv, Stelle und Größe.|Ihre Idee, durchdacht.|chat', 'Eigene Entwürfe|Motive, die nur Sie tragen.|Einzigartig.|brush', 'Cover-ups|Überarbeitung bestehender Tattoos.|Neu gedacht.|spark', 'Hygiene|Steriles Arbeiten nach Hygienestandards.|Sicher gestochen.|shield']),
    t('wimpern', 'Wimpern & Brows', ['wimpernverlaengerung', 'wimpern', 'lash studio', 'brow bar', 'augenbrauen', 'lashes'], 'Ein Blick, der wirkt.', 'Wimpernverlängerung, Lifting und Augenbrauenstyling.',
      ['Wimpernverlängerung|Natürlich bis voluminös.|Wach aussehen ohne Mascara.|star', 'Lash Lifting|Schwung für Ihre Naturwimpern.|Pflegeleicht schön.|spark', 'Brow Styling|Formen, Färben und Lamination.|Gerahmter Blick.|brush', 'Auffüllen|Regelmäßige Termine für dauerhaft schöne Wimpern.|Immer gepflegt.|calendar'])
  ]);

/* Wellness & Yoga → calm: Entschleunigung – große weiche Kreise, langsame Bewegung; bewusst getrennt von Fitness (energy). Keine Heilversprechen. */
c('wellness', 'Wellness & Yoga', 'calm', 'Yoga, Massage, Pilates und Entspannung.',
  [P('Salbei & Leinen', '#4E6B52', '#131813', '#F6F7F2'), P('Lavendel', '#6A4C93', '#16121C', '#F7F5FA'), P('Sandstein', '#8C5A3C', '#1A1512', '#F9F5F0')],
  { ribbon: 'Probestunde vereinbaren – wir freuen uns auf Sie.', about: { eyebrow: 'Willkommen', title: 'Ankommen. Durchatmen.', text: 'Unser Studio ist ein ruhiger Ort für Bewegung und Entspannung. Unsere Angebote richten sich an Einsteiger ebenso wie an Erfahrene.' },
    servicesTitle: 'Unsere Angebote.', highlight: { enabled: true, eyebrow: 'Kurse', title: 'Kleine Gruppen, viel Aufmerksamkeit.', text: 'In unseren Kursen achten wir auf jede Teilnehmerin und jeden Teilnehmer.', bullets: ['Probestunde', '10er-Karten', 'Gutscheine', 'Workshops'] },
    process: { title: 'So starten Sie.', intro: 'Einfach ausprobieren.', steps: ['Probestunde buchen', 'Kennenlernen', 'Kurs wählen', 'Regelmäßig üben'] }, team: { title: 'Unsere Lehrenden.', text: 'Ausgebildete Trainerinnen und Trainer mit Erfahrung.' } },
  [
    t('yoga', 'Yogastudio', ['yoga', 'yogastudio', 'yogalehrerin', 'yogalehrer', 'hatha yoga', 'vinyasa'], 'Yoga für jeden Tag.', 'Kurse für Einsteiger und Geübte in ruhiger Atmosphäre.',
      ['Hatha Yoga|Ruhige Abfolgen mit Fokus auf Atmung.|Ausgleich zum Alltag.|sun', 'Vinyasa Flow|Fließende Bewegung im Atemrhythmus.|Kraft und Beweglichkeit.|spark', 'Yin Yoga|Lang gehaltene, passive Haltungen.|Zur Ruhe kommen.|leaf', 'Workshops|Vertiefung zu Themen und Techniken.|Neues entdecken.|calendar']),
    t('massage', 'Massagepraxis', ['massage', 'massagepraxis', 'masseur', 'wellnessmassage', 'thai massage', 'hot stone'], 'Zeit zum Entspannen.', 'Wellness- und Entspannungsmassagen in ruhiger Atmosphäre.',
      ['Klassische Massage|Lockernde Massage für Rücken und Nacken.|Spürbar entspannter.|heart', 'Hot Stone|Wärme und Massage mit warmen Steinen.|Tiefe Entspannung.|flame', 'Aromaöl-Massage|Sanfte Massage mit ausgewählten Ölen.|Wohlgefühl für die Sinne.|drop', 'Gutscheine|Entspannung verschenken.|Ein besonderes Geschenk.|star']),
    t('pilates', 'Pilates', ['pilates', 'pilates studio', 'reformer', 'pilates trainerin'], 'Stark von innen.', 'Matten- und Gerätekurse für eine kräftige Körpermitte.',
      ['Mattenkurse|Kräftigung und Mobilität auf der Matte.|Kraft aus der Mitte.|dumbbell', 'Reformer|Training an Pilates-Geräten.|Präzise und effektiv.|gear', 'Einzelstunden|Training ganz nach Ihrem Tempo.|Volle Aufmerksamkeit.|star', 'Rücken-Kurse|Sanfte Übungen für den Alltag.|Bewegung, die guttut.|heart']),
    t('meditation', 'Meditation & Achtsamkeit', ['meditation', 'achtsamkeit', 'mbsr', 'entspannungskurs', 'stressbewaeltigung', 'autogenes training'], 'Still werden, klar sehen.', 'Meditations- und Achtsamkeitskurse für mehr Gelassenheit im Alltag.',
      ['Meditationskurse|Einführung und regelmäßige Praxis.|Ruhe finden.|sun', 'Achtsamkeitstraining|Mehrwöchige Kurse in kleinen Gruppen.|Bewusster leben.|leaf', 'Firmenangebote|Entspannungseinheiten für Teams.|Gelassener arbeiten.|users', 'Retreats|Tage der Stille und Einkehr.|Abstand gewinnen.|calendar']),
    t('ernaehrungsberatung', 'Ernährungsberatung', ['ernaehrungsberatung', 'ernaehrungsberater', 'oekotrophologe', 'diaetassistent', 'ernaehrung'], 'Essen, das zu Ihnen passt.', 'Individuelle Ernährungsberatung – alltagstauglich und ohne Verbote.',
      ['Einzelberatung|Gespräch zu Ihren Zielen und Gewohnheiten.|Ein Plan, der passt.|chat', 'Kurse|Kochen und Lernen in der Gruppe.|Gemeinsam motiviert.|users', 'Firmenangebote|Vorträge und Workshops für Betriebe.|Gesund im Arbeitsalltag.|chart', 'Kostenzuschuss|Informationen zu Zuschüssen Ihrer Krankenkasse.|Gut informiert.|book']),
    t('day-spa', 'Day Spa & Sauna', ['day spa', 'spa', 'sauna', 'wellnesscenter', 'thermen'], 'Ein Tag nur für Sie.', 'Sauna, Ruhebereiche und Anwendungen für eine Auszeit.',
      ['Saunalandschaft|Finnische Sauna, Dampfbad und Ruheräume.|Abschalten.|flame', 'Anwendungen|Massagen und Körperpflege.|Rundum verwöhnt.|drop', 'Spa-Pakete|Kombinierte Angebote für Paare und Freunde.|Gemeinsam entspannen.|heart', 'Gutscheine|Für Tage und Anwendungen.|Auszeit verschenken.|star'])
  ]);

/* Sport & Fitness → energy: Leistung, Puls, Dynamik – Speed-Lines, kondensierte Headlines, dunkler Hero. Tanzschule bewusst hier (Bewegung/Musik), Sportvereine bei Vereine. */
c('sport', 'Sport & Fitness', 'energy', 'Fitnessstudios, Trainer, Kampfsport und Tanz.',
  [P('Neon-Rot & Schwarz', '#D7263D', '#0D0D0F', '#F4F4F6'), P('Energie-Blau', '#1565C0', '#0C111A', '#F3F6FA'), P('Volt auf Graphit', '#C8E600', '#101210', '#F5F6F2')],
  { ribbon: 'Probetraining vereinbaren – jetzt starten.', about: { eyebrow: 'Über uns', title: 'Training, das wirkt.', text: 'Bei uns trainieren Einsteiger und Fortgeschrittene unter fachkundiger Anleitung. Wir begleiten Sie mit Plan und Motivation.' },
    servicesTitle: 'Ihr Training.', highlight: { enabled: true, eyebrow: 'Mitgliedschaft', title: 'Starten Sie mit einem Probetraining.', text: 'Lernen Sie uns kennen, bevor Sie sich entscheiden.', bullets: ['Probetraining', 'Flexible Laufzeiten', 'Betreuung durch Trainer', 'Kurse inklusive'] },
    process: { title: 'Ihr Start.', intro: 'In vier Schritten zu Ihrem Training.', steps: ['Probetraining', 'Zielgespräch', 'Trainingsplan', 'Los geht’s'] }, team: { title: 'Unsere Coaches.', text: 'Qualifizierte Trainerinnen und Trainer mit Leidenschaft.' } },
  [
    t('fitnessstudio', 'Fitnessstudio', ['fitnessstudio', 'gym', 'fitness', 'muckibude', 'fitnesscenter', 'krafttraining'], 'Stärker als gestern.', 'Kraft, Ausdauer und Kurse – mit Betreuung.',
      ['Gerätetraining|Moderne Geräte und freie Gewichte.|Gezielt stärker werden.|dumbbell', 'Kurse|Von Functional bis Spinning.|Gemeinsam mehr schaffen.|users', 'Trainingsplan|Individuell erstellt und regelmäßig angepasst.|Fortschritt mit System.|chart', 'Ausdauerbereich|Laufband, Rad und Rudergerät.|Kondition aufbauen.|heart']),
    t('personal-trainer', 'Personal Training', ['personal trainer', 'personal training', 'fitnesstrainer', 'coach fitness', 'pt'], 'Ihr Ziel. Ihr Plan.', 'Persönliches Training im Studio, draußen oder bei Ihnen.',
      ['Einzeltraining|Volle Aufmerksamkeit in jeder Einheit.|Schneller ans Ziel.|dumbbell', 'Outdoor-Training|Training im Park und an der frischen Luft.|Raus aus dem Alltag.|sun', 'Online-Coaching|Pläne und Begleitung per Video.|Trainieren, wo Sie sind.|phone', 'Firmenfitness|Kurse und Workshops für Teams.|Fitte Mitarbeiter.|users']),
    t('kampfsport', 'Kampfsport & Selbstverteidigung', ['kampfsport', 'kampfsportschule', 'karate', 'kickboxen', 'selbstverteidigung', 'mma', 'judo'], 'Disziplin trifft Kraft.', 'Kampfsport und Selbstverteidigung für Kinder und Erwachsene.',
      ['Kickboxen|Technik, Kondition und Koordination.|Power und Fokus.|dumbbell', 'Kinderkurse|Spielerisch lernen mit klaren Regeln.|Selbstbewusst aufwachsen.|baby', 'Selbstverteidigung|Praxisnahe Kurse für den Ernstfall.|Sicher auftreten.|shield', 'Prüfungen|Gürtelprüfungen und Wettkämpfe.|Fortschritt sichtbar machen.|star']),
    t('tanzschule', 'Tanzschule', ['tanzschule', 'tanzkurs', 'tanzen', 'tanzstudio', 'hochzeitstanz', 'hip hop kurs'], 'Takt für Takt.', 'Tanzkurse für Paare, Kinder und Jugendliche.',
      ['Paarkurse|Standard und Latein für Einsteiger und Fortgeschrittene.|Gemeinsam schweben.|music', 'Hochzeitstanz|Ihr Eröffnungstanz in wenigen Stunden.|Sicher auf der Tanzfläche.|heart', 'Kinder & Jugend|Hip-Hop, Jazz und Ballett.|Bewegung mit Spaß.|star', 'Partys|Übungsabende und Tanzpartys.|Das Gelernte genießen.|calendar']),
    t('crossfit', 'CrossFit & Functional Training', ['crossfit', 'functional training', 'box', 'hiit', 'bootcamp'], 'Jede Wiederholung zählt.', 'Funktionelles Training in der Gruppe mit Coach.',
      ['Gruppentraining|Wechselnde Workouts mit Coach.|Motivation durch die Gruppe.|users', 'Einsteigerkurs|Techniken sicher lernen.|Gut vorbereitet einsteigen.|book', 'Open Gym|Freies Training zu festen Zeiten.|Ihr Tempo.|dumbbell', 'Mobility|Beweglichkeit und Regeneration.|Lange fit bleiben.|heart']),
    t('kletterhalle', 'Kletter- & Boulderhalle', ['kletterhalle', 'boulderhalle', 'bouldern', 'klettern', 'kletterzentrum'], 'Nach oben offen.', 'Bouldern und Klettern für alle Levels mit Kursen und Verleih.',
      ['Bouldern|Regelmäßig neu geschraubte Routen.|Immer neue Probleme.|spark', 'Kurse|Einstieg, Technik und Kinderkurse.|Sicher klettern lernen.|book', 'Verleih|Schuhe und Ausrüstung vor Ort.|Einfach ausprobieren.|cart', 'Events|Kindergeburtstage und Teamevents.|Gemeinsam hoch hinaus.|users'])
  ]);

/* Recht & Steuern → trust: Seriosität, Sachlichkeit, Serifen und Säulen-Motiv. Texte nüchtern (Berufsrecht: keine reißerische Werbung). */
c('recht', 'Recht & Steuern', 'trust', 'Kanzleien, Steuerberatung, Notariate und Buchhaltung.',
  [P('Kanzlei-Blau', '#1F3A68', '#0D1220', '#F4F5F8'), P('Bordeaux & Grau', '#7A1F2B', '#151213', '#F7F5F5'), P('Tannengrün', '#24533F', '#0F1613', '#F4F6F4')],
  { ribbon: 'Termine für Erstberatungen nach Vereinbarung.', about: { eyebrow: 'Die Kanzlei', title: 'Klar beraten. Konsequent vertreten.', text: 'Wir beraten Privatpersonen und Unternehmen sachlich, verständlich und mit dem Blick auf Ihre Ziele. Sie erhalten eine realistische Einschätzung Ihrer Situation.' },
    servicesTitle: 'Tätigkeitsschwerpunkte.', highlight: { enabled: true, eyebrow: 'Transparenz', title: 'Kosten, die Sie kennen.', text: 'Vor Beginn der Tätigkeit informieren wir Sie über die voraussichtlichen Kosten.', bullets: ['Erstberatung nach Vereinbarung', 'Verständliche Sprache', 'Digitale Mandatsführung', 'Termine auch per Video'] },
    process: { title: 'So arbeiten wir.', intro: 'Strukturiert vom ersten Gespräch an.', steps: PROC.advice }, team: { title: 'Ihre Ansprechpartner.', text: 'Erfahrene Berufsträger und ein eingespieltes Team.' } },
  [
    t('rechtsanwalt', 'Rechtsanwalt', ['rechtsanwalt', 'anwalt', 'kanzlei', 'anwaeltin', 'rechtsanwaeltin', 'fachanwalt', 'jurist'], 'Recht verständlich vertreten.', 'Beratung und Vertretung in Ihren rechtlichen Angelegenheiten.',
      ['Arbeitsrecht|Kündigung, Abmahnung und Arbeitsverträge.|Ihre Rechte im Job.|scale', 'Familienrecht|Trennung, Unterhalt und Sorgerecht.|Sachlich in schwierigen Zeiten.|users', 'Vertragsrecht|Prüfung und Gestaltung von Verträgen.|Klare Vereinbarungen.|book', 'Verkehrsrecht|Unfall, Bußgeld und Schadensregulierung.|Unterstützung nach dem Unfall.|car']),
    t('steuerberater', 'Steuerberatung', ['steuerberater', 'steuerberatung', 'steuerkanzlei', 'steuerbuero', 'steuererklaerung'], 'Steuern mit klarem Kopf.', 'Steuererklärungen, Jahresabschlüsse und laufende Beratung.',
      ['Steuererklärung|Für Privatpersonen, Selbstständige und Unternehmen.|Fristen sicher eingehalten.|book', 'Finanzbuchhaltung|Laufende Buchhaltung, digital und strukturiert.|Zahlen jederzeit im Blick.|chart', 'Lohnabrechnung|Abrechnung und Meldungen für Ihre Mitarbeiter.|Pünktlich und korrekt.|users', 'Jahresabschluss|Bilanz und Gewinnermittlung.|Solide Basis für Entscheidungen.|scale']),
    t('notar', 'Notariat', ['notar', 'notariat', 'notarin', 'beurkundung', 'notarkanzlei'], 'Sicher beurkundet.', 'Beurkundungen und Beglaubigungen in Immobilien-, Erb- und Gesellschaftsrecht.',
      ['Immobilienkauf|Beurkundung von Kaufverträgen.|Rechtssicher übertragen.|home', 'Testament & Erbvertrag|Gestaltung und Beurkundung.|Nachlass geregelt.|book', 'Vorsorgevollmacht|Vollmachten und Patientenverfügungen.|Selbstbestimmt vorsorgen.|shield', 'Gesellschaftsrecht|Gründungen und Handelsregisteranmeldungen.|Schnell startklar.|scale']),
    t('buchhaltung', 'Buchhaltungsbüro', ['buchhaltung', 'buchhaltungsbuero', 'buchhalter', 'lohnbuero', 'bilanzbuchhalter'], 'Ordnung in Ihren Zahlen.', 'Laufende Buchhaltung und Lohnabrechnung für kleine Unternehmen.',
      ['Laufende Buchführung|Belege erfassen und Konten führen.|Mehr Zeit fürs Geschäft.|chart', 'Lohnabrechnung|Monatliche Abrechnung Ihrer Mitarbeitenden.|Pünktlich bezahlt.|users', 'Digitale Belege|Belegaustausch per App oder Upload.|Kein Papierchaos.|phone', 'Auswertungen|Monatliche Zahlen in verständlicher Form.|Entscheiden mit Überblick.|book']),
    t('mediator', 'Mediation', ['mediator', 'mediation', 'konfliktloesung', 'streitschlichtung', 'wirtschaftsmediation'], 'Lösungen statt Streit.', 'Mediation bei Konflikten in Familie, Nachbarschaft und Unternehmen.',
      ['Familienmediation|Faire Lösungen bei Trennung und Erbe.|Miteinander statt gegeneinander.|users', 'Wirtschaftsmediation|Konflikte im Team oder zwischen Partnern.|Zusammenarbeit sichern.|chat', 'Nachbarschaft|Streit beilegen, bevor er eskaliert.|Wieder Frieden.|home', 'Moderation|Begleitung schwieriger Gespräche.|Klar und strukturiert.|scale']),
    t('wirtschaftspruefer', 'Wirtschaftsprüfung', ['wirtschaftspruefer', 'wirtschaftspruefung', 'abschlusspruefung', 'pruefungsgesellschaft'], 'Prüfung mit Augenmaß.', 'Abschlussprüfungen, Gutachten und betriebswirtschaftliche Beratung.',
      ['Abschlussprüfung|Gesetzliche und freiwillige Prüfungen.|Verlässliche Zahlen.|scale', 'Unternehmensbewertung|Bewertungen für Nachfolge und Kauf.|Fundierte Grundlage.|chart', 'Due Diligence|Prüfung vor Transaktionen.|Risiken erkennen.|shield', 'Sonderprüfungen|Prüfungen nach individuellem Auftrag.|Klarheit schaffen.|book'])
  ]);

/* Finanzen & Versicherung → trust, aber getrennt von Recht: andere Texte (Absicherung, Vorsorge), freundlichere Blau-/Grüntöne. Keine Renditeversprechen. */
c('finanzen', 'Finanzen & Versicherung', 'trust', 'Versicherungsmakler, Agenturen und Finanzberatung.',
  [P('Vertrauens-Navy', '#1E4E8C', '#0D1422', '#F4F6FA'), P('Sicherheitsgrün', '#1F6F5C', '#0E1715', '#F3F7F6'), P('Graphit & Kupfer', '#9A4F20', '#141313', '#F7F5F3')],
  { ribbon: 'Kostenloses Erstgespräch – auch per Video.', about: { eyebrow: 'Über uns', title: 'Absicherung, die zu Ihnen passt.', text: 'Wir analysieren Ihre Situation und erklären Ihre Möglichkeiten verständlich. Sie entscheiden in Ruhe – wir begleiten Sie langfristig, auch im Schadenfall.' },
    servicesTitle: 'Wobei wir Sie unterstützen.', highlight: { enabled: true, eyebrow: 'Unser Versprechen', title: 'Beratung, die Sie verstehen.', text: 'Wir erklären ohne Fachchinesisch und dokumentieren unsere Empfehlungen nachvollziehbar.', bullets: ['Erstgespräch', 'Bestandsanalyse', 'Unterstützung im Schadenfall', 'Termine auch per Video'] },
    process: { title: 'So beraten wir.', intro: 'Vom Erstgespräch bis zur laufenden Betreuung.', steps: ['Erstgespräch', 'Bedarfsanalyse', 'Angebotsvergleich', 'Entscheidung', 'Laufende Betreuung'] }, team: { title: 'Ihre Berater.', text: 'Geprüfte Fachleute mit Erfahrung in Beratung und Service.' } },
  [
    t('versicherungsmakler', 'Versicherungsmakler', ['versicherungsmakler', 'makler', 'versicherungsberatung', 'maklerbuero', 'versicherungen'], 'Gut abgesichert, gut beraten.', 'Unabhängige Beratung zu Versicherungen für Privat- und Gewerbekunden.',
      ['Privatkunden|Haftpflicht, Hausrat, Wohngebäude und Berufsunfähigkeit.|Die wichtigen Risiken abgedeckt.|shield', 'Gewerbekunden|Betriebshaftpflicht, Inhalt und Ertragsausfall.|Ihr Betrieb abgesichert.|chart', 'Vergleich|Angebote mehrerer Gesellschaften im Vergleich.|Passend statt pauschal.|scale', 'Schadenservice|Unterstützung bei der Schadenmeldung.|Hilfe, wenn es darauf ankommt.|phone']),
    t('versicherungsagentur', 'Versicherungsagentur', ['versicherungsagentur', 'versicherungsvertreter', 'agentur versicherung', 'generalagentur', 'versicherungsbuero'], 'Ihre Agentur vor Ort.', 'Persönliche Beratung zu Versicherung und Vorsorge.',
      ['Absicherung|Schutz für Familie, Haus und Auto.|Rundum versorgt.|shield', 'Vorsorge|Altersvorsorge und Berufsunfähigkeit.|Für später planen.|chart', 'Kfz-Versicherung|Tarife und Wechselservice.|Gut unterwegs.|car', 'Schadenmeldung|Direkte Unterstützung durch Ihre Agentur.|Kurze Wege.|phone']),
    t('finanzberater', 'Finanzberatung', ['finanzberater', 'finanzberatung', 'finanzplanung', 'honorarberater', 'vermoegensberater', 'finanzcoach'], 'Klarheit über Ihre Finanzen.', 'Finanzplanung, Vorsorge und Vermögensaufbau – verständlich erklärt.',
      ['Finanzplanung|Überblick über Einnahmen, Ausgaben und Ziele.|Entscheidungen mit Plan.|chart', 'Altersvorsorge|Möglichkeiten und Förderungen verständlich erklärt.|Vorsorge, die passt.|calendar', 'Geldanlage|Beratung zu Anlageformen und Risiken.|Informiert entscheiden.|scale', 'Absicherung|Existenzrisiken prüfen und absichern.|Sicherheit für Ihre Familie.|shield']),
    t('baufinanzierung', 'Baufinanzierung', ['baufinanzierung', 'immobilienfinanzierung', 'kreditvermittler', 'hypothek', 'finanzierungsberater'], 'Ihr Weg ins Eigenheim.', 'Vermittlung von Baufinanzierungen und Anschlussfinanzierungen.',
      ['Neufinanzierung|Vergleich von Angeboten verschiedener Banken.|Die passende Finanzierung.|home', 'Anschlussfinanzierung|Rechtzeitig planen, Konditionen sichern.|Planbare Raten.|calendar', 'Fördermittel|Einbindung von Förderprogrammen.|Förderung nutzen.|key', 'Budgetberatung|Was ist realistisch machbar?|Sicher kalkuliert.|chart']),
    t('unternehmensberatung', 'Unternehmensberatung', ['unternehmensberatung', 'unternehmensberater', 'consulting', 'business consultant', 'strategieberatung'], 'Klarer Blick nach vorn.', 'Beratung zu Strategie, Organisation und Wachstum für den Mittelstand.',
      ['Strategie|Ziele, Markt und Positionierung klären.|Richtung mit Plan.|chart', 'Organisation|Abläufe und Strukturen verbessern.|Effizienter arbeiten.|gear', 'Nachfolge|Begleitung der Unternehmensübergabe.|Werte erhalten.|users', 'Fördermittel|Beratungsförderung und Zuschüsse prüfen.|Kosten senken.|key'])
  ]);

/* Immobilien & Hausverwaltung → trust: hohe Werte, Verträge, Vertrauen – ruhig und hochwertig. */
c('immobilien', 'Immobilien & Hausverwaltung', 'trust', 'Makler, Hausverwaltungen, Gutachter und Bauträger.',
  [P('Anthrazit & Gold', '#8A6416', '#141414', '#F7F6F2'), P('Schiefer-Blau', '#2E4A6B', '#10151C', '#F4F6F8'), P('Waldgrün', '#2B5A43', '#101713', '#F4F6F4')],
  { ribbon: 'Kostenlose Werteinschätzung anfragen.', about: { eyebrow: 'Über uns', title: 'Immobilien in guten Händen.', text: 'Wir kennen den regionalen Markt und begleiten Eigentümer, Käufer und Mieter mit Erfahrung und Diskretion.' },
    servicesTitle: 'Unsere Leistungen.', highlight: { enabled: true, eyebrow: 'Für Eigentümer', title: 'Was ist Ihre Immobilie wert?', text: 'Wir erstellen eine fundierte Einschätzung auf Basis aktueller Marktdaten und einer Besichtigung.', bullets: ['Werteinschätzung', 'Exposé und Fotos', 'Besichtigungen', 'Begleitung bis zum Notar'] },
    process: { title: 'So gehen wir vor.', intro: 'Strukturiert vom ersten Kontakt bis zur Übergabe.', steps: ['Kontakt', 'Besichtigung', 'Bewertung', 'Vermarktung', 'Übergabe'] }, team: { title: 'Ihre Ansprechpartner.', text: 'Fachleute mit Marktkenntnis und Erfahrung.' } },
  [
    t('immobilienmakler', 'Immobilienmakler', ['immobilienmakler', 'makler immobilien', 'immobilien', 'haus verkaufen', 'wohnung verkaufen', 'maklerin'], 'Ihr Zuhause, gut vermittelt.', 'Verkauf und Vermietung von Häusern, Wohnungen und Grundstücken.',
      ['Verkauf|Vermarktung mit Exposé, Fotos und Besichtigungen.|Der passende Käufer.|home', 'Vermietung|Mietersuche mit Bonitätsprüfung.|Verlässliche Mieter.|key', 'Wertermittlung|Marktgerechte Einschätzung Ihrer Immobilie.|Ein realistischer Preis.|chart', 'Notarbegleitung|Vorbereitung und Begleitung zum Termin.|Sicher abgeschlossen.|book']),
    t('hausverwaltung', 'Hausverwaltung', ['hausverwaltung', 'weg verwaltung', 'mietverwaltung', 'immobilienverwaltung', 'objektverwaltung'], 'Verwaltung mit Verlass.', 'WEG- und Mietverwaltung mit klarer Kommunikation.',
      ['WEG-Verwaltung|Eigentümerversammlungen, Abrechnungen und Rücklagen.|Gemeinschaft gut organisiert.|users', 'Mietverwaltung|Mieterbetreuung, Mieteingang und Nebenkosten.|Weniger Aufwand für Sie.|key', 'Technische Betreuung|Instandhaltung und Handwerkerkoordination.|Werte erhalten.|wrench', 'Abrechnungen|Transparente Nebenkosten- und Hausgeldabrechnung.|Nachvollziehbar.|chart']),
    t('gutachter', 'Sachverständiger & Gutachter', ['gutachter', 'sachverstaendiger', 'immobiliengutachter', 'bausachverstaendiger', 'wertgutachten'], 'Ein Urteil, das trägt.', 'Gutachten zu Verkehrswert, Bauschäden und Baubegleitung.',
      ['Verkehrswertgutachten|Für Erbe, Scheidung, Verkauf und Gericht.|Belastbare Werte.|scale', 'Bauschadensgutachten|Ursachen erkennen, Schäden bewerten.|Klarheit vor der Sanierung.|shield', 'Kaufbegleitung|Begutachtung vor dem Immobilienkauf.|Keine bösen Überraschungen.|home', 'Bauabnahme|Begleitung bei Abnahmen.|Mängel rechtzeitig erkennen.|book']),
    t('bautraeger', 'Bauträger & Projektentwicklung', ['bautraeger', 'projektentwicklung', 'neubauprojekt', 'eigentumswohnungen neubau', 'generalunternehmer'], 'Neues Wohnen entsteht.', 'Planung und Bau von Wohnhäusern und Eigentumswohnungen.',
      ['Aktuelle Projekte|Wohnungen und Häuser in Planung und Bau.|Neubau entdecken.|home', 'Schlüsselfertig|Alles aus einer Hand bis zur Übergabe.|Ein Ansprechpartner.|key', 'Ausstattung|Bemusterung nach Ihren Wünschen.|Ihr Zuhause, Ihr Stil.|brush', 'Grundstücksankauf|Wir prüfen Ihr Grundstück für eine Entwicklung.|Faire Gespräche.|chart'])
  ]);

/* Bestattung & Trauer → trust mit gedeckter Palette: Würde und Ruhe; niemals friendly/energy, keine Werbe-Superlative. */
c('bestattung', 'Bestattung & Trauer', 'trust', 'Bestatter, Trauerbegleitung und Steinmetze.',
  [P('Graublau gedeckt', '#3F5468', '#121517', '#F5F6F6'), P('Schiefer & Moos', '#4B5E4A', '#131512', '#F5F6F3'), P('Taupe', '#6B5A4E', '#151312', '#F7F5F3')],
  { ribbon: 'Im Trauerfall sind wir für Sie da – rufen Sie uns an.', about: { eyebrow: 'Für Sie da', title: 'In Würde Abschied nehmen.', text: 'Wir begleiten Sie in einer schweren Zeit mit Ruhe und Erfahrung. Gemeinsam gestalten wir einen Abschied, der dem Menschen entspricht.' },
    servicesTitle: 'Wie wir Sie begleiten.', highlight: { enabled: true, eyebrow: 'Vorsorge', title: 'Den Abschied selbst regeln.', text: 'Mit einer Bestattungsvorsorge entlasten Sie Ihre Angehörigen und halten Ihre Wünsche fest.', bullets: ['Vorsorgegespräch', 'Festgehaltene Wünsche', 'Entlastung der Familie', 'Hausbesuche'] },
    process: { title: 'Im Trauerfall.', intro: 'Was jetzt zu tun ist.', steps: ['Uns anrufen', 'Persönliches Gespräch', 'Abschied gestalten', 'Behördengänge', 'Trauerfeier'] }, team: { title: 'Unser Haus.', text: 'Erfahrene Bestattungsfachkräfte, die zuhören.' } },
  [
    t('bestatter', 'Bestattungsinstitut', ['bestatter', 'bestattung', 'bestattungsinstitut', 'bestattungshaus', 'beerdigung', 'trauerfall'], 'Begleitung in schweren Stunden.', 'Erd-, Feuer- und Naturbestattungen mit persönlicher Begleitung.',
      ['Erdbestattung|Traditioneller Abschied auf dem Friedhof.|Ein Ort der Erinnerung.|leaf', 'Feuerbestattung|Urnenbeisetzung, auch im Friedwald oder auf See.|Vielfältige Formen.|sun', 'Trauerfeier|Gestaltung nach Ihren Wünschen.|Ein persönlicher Abschied.|users', 'Formalitäten|Behördengänge und Abmeldungen.|Entlastung in schwerer Zeit.|book']),
    t('trauerredner', 'Trauerrede & Trauerbegleitung', ['trauerredner', 'trauerrednerin', 'trauerbegleitung', 'freie trauerrede', 'trauerbegleiter'], 'Worte für den Abschied.', 'Freie Trauerreden und Begleitung von Trauernden.',
      ['Freie Trauerrede|Eine Rede über das Leben des Verstorbenen.|Erinnerung, die berührt.|chat', 'Vorgespräch|Ausführliches Gespräch mit Angehörigen.|Zuhören und verstehen.|heart', 'Trauerbegleitung|Einzelgespräche nach dem Verlust.|Nicht allein sein.|users', 'Trauergruppen|Austausch mit anderen Trauernden.|Gemeinsam tragen.|leaf']),
    t('steinmetz', 'Steinmetz & Grabmale', ['steinmetz', 'grabstein', 'grabmale', 'steinbildhauer', 'natursteinbetrieb'], 'Erinnerung in Stein.', 'Grabmale, Inschriften und Natursteinarbeiten.',
      ['Grabmale|Individuelle Gestaltung in Naturstein.|Ein würdiges Andenken.|star', 'Inschriften|Nachbeschriftungen und Restaurierung.|Erinnerung bewahren.|brush', 'Grabeinfassungen|Fachgerechte Montage auf dem Friedhof.|Ein gepflegtes Grab.|hammer', 'Naturstein für Haus & Garten|Treppen, Fensterbänke und Platten.|Langlebig und schön.|home']),
    t('friedhofsgaertnerei', 'Friedhofsgärtnerei', ['friedhofsgaertnerei', 'grabpflege', 'grabbepflanzung', 'dauergrabpflege'], 'Gepflegte Erinnerung.', 'Grabpflege, Bepflanzung und Trauerfloristik.',
      ['Grabpflege|Regelmäßige Pflege nach Vereinbarung.|Ein Ort, der gepflegt bleibt.|leaf', 'Saisonbepflanzung|Frühling, Sommer und Herbst.|Blühende Erinnerung.|sun', 'Trauerfloristik|Kränze, Gestecke und Sargschmuck.|Blumen als Gruß.|heart', 'Dauergrabpflege|Langfristige Pflege über Verträge.|Sicher geregelt.|calendar']),
    t('tierbestattung', 'Tierbestattung', ['tierbestattung', 'tierkrematorium', 'haustier bestattung', 'tierfriedhof'], 'Abschied von einem Freund.', 'Einfühlsame Bestattung für Ihr Haustier.',
      ['Abholung|Abholung bei Ihnen oder in der Tierarztpraxis.|Wir kümmern uns.|car', 'Einzeleinäscherung|Mit Rückgabe der Asche.|Ihr Tier bleibt bei Ihnen.|heart', 'Urnen & Andenken|Urnen, Pfotenabdrücke und Erinnerungsstücke.|Erinnerung bewahren.|paw', 'Abschiedsraum|Raum für einen letzten Abschied.|Zeit zum Abschiednehmen.|leaf'])
  ]);

/* IT & Software → tech: digitale Präzision – Wellenlinien, dunkler Hero, Inter. Telekommunikation gehört hierher. */
c('it', 'IT & Software', 'tech', 'IT-Service, Softwareentwicklung und IT-Sicherheit.',
  [P('Code-Blau', '#0068D9', '#0B0D12', '#F5F6F8'), P('Cyber-Violett', '#5B3FD6', '#0E0C16', '#F6F5FA'), P('Terminal-Grün', '#0F7B53', '#0B1210', '#F3F7F5')],
  { ribbon: 'IT-Check für Ihr Unternehmen anfragen.', about: { eyebrow: 'Über uns', title: 'Technik, die mitwächst.', text: 'Wir betreuen und entwickeln IT-Lösungen für Unternehmen. Mit festen Ansprechpartnern, nachvollziehbaren Prozessen und einem Blick für Sicherheit.' },
    servicesTitle: 'Was wir für Sie tun.', highlight: { enabled: true, eyebrow: 'Sicherheit', title: 'Sicherheit von Anfang an.', text: 'Wir denken Datenschutz und IT-Sicherheit bei jedem Projekt mit.', bullets: ['Feste Ansprechpartner', 'Dokumentation', 'Datenschutzkonform', 'Fernwartung'] },
    process: { title: 'Unser Vorgehen.', intro: 'Von der Analyse bis zum Betrieb.', steps: ['Analyse', 'Konzept', 'Umsetzung', 'Test', 'Betrieb & Support'] }, team: { title: 'Spezialisten im Team.', text: 'Entwickler, Administratoren und Projektleiter mit Erfahrung.' } },
  [
    t('it-service', 'IT-Service & Systemhaus', ['it service', 'it', 'edv', 'systemhaus', 'it dienstleister', 'it betreuung', 'it support', 'netzwerk'], 'IT, die einfach läuft.', 'Betreuung von Arbeitsplätzen, Servern und Netzwerken für kleine und mittlere Unternehmen.',
      ['IT-Betreuung|Wartung und Support zu festen Konditionen.|Weniger Ausfälle.|gear', 'Netzwerk & WLAN|Planung und Einrichtung stabiler Netzwerke.|Überall verbunden.|globe', 'Cloud & Microsoft 365|Migration und Verwaltung.|Arbeiten von überall.|code', 'Backup|Datensicherung mit regelmäßiger Prüfung.|Daten sicher wiederherstellbar.|shield']),
    t('softwareentwicklung', 'Softwareentwicklung', ['softwareentwicklung', 'ki', 'kuenstliche intelligenz', 'softwareentwickler', 'programmierer', 'individualsoftware', 'webentwicklung', 'entwickler'], 'Software, die passt.', 'Individuelle Web- und Business-Anwendungen von der Idee bis zum Betrieb.',
      ['Individualsoftware|Anwendungen nach Ihren Abläufen.|Software, die Arbeit spart.|code', 'Web-Applikationen|Portale und Tools im Browser.|Überall nutzbar.|globe', 'Schnittstellen|Anbindung bestehender Systeme.|Daten fließen.|gear', 'Wartung|Updates, Monitoring und Weiterentwicklung.|Langfristig zuverlässig.|shield']),
    t('it-sicherheit', 'IT-Sicherheit', ['it sicherheit', 'cybersecurity', 'penetrationstest', 'informationssicherheit', 'firewall'], 'Sicherheit ohne Lücken.', 'Analyse, Schutz und Schulung rund um Informationssicherheit.',
      ['Sicherheitscheck|Bestandsaufnahme Ihrer IT-Sicherheit.|Risiken kennen.|shield', 'Penetrationstests|Gezielte Prüfung Ihrer Systeme.|Schwachstellen finden.|code', 'Awareness-Schulung|Mitarbeitende sensibilisieren.|Phishing erkennen.|users', 'Notfallplanung|Vorbereitung auf den Ernstfall.|Schnell handlungsfähig.|book']),
    t('computer-reparatur', 'PC-Service & Reparatur', ['computer reparatur', 'pc service', 'laptop reparatur', 'pc notdienst', 'computerhilfe'], 'Ihr Rechner läuft wieder.', 'Reparatur, Einrichtung und Hilfe für Privat und Gewerbe.',
      ['Reparatur|Hardwarefehler finden und beheben.|Schnell wieder arbeitsfähig.|wrench', 'Datenrettung|Wiederherstellung von Festplatten und SSDs.|Erinnerungen retten.|shield', 'Einrichtung|Neue Geräte, Drucker und WLAN.|Alles funktioniert.|gear', 'Vor-Ort-Service|Hilfe bei Ihnen zuhause oder im Büro.|Ohne Transport.|home']),
    t('datenschutzberatung', 'Datenschutzberatung', ['datenschutz', 'datenschutzbeauftragter', 'dsgvo beratung', 'externer datenschutzbeauftragter'], 'Datenschutz mit Augenmaß.', 'Externer Datenschutzbeauftragter und DSGVO-Beratung.',
      ['Externer DSB|Übernahme der Funktion des Datenschutzbeauftragten.|Pflicht erfüllt.|shield', 'Dokumentation|Verarbeitungsverzeichnis und Verträge.|Ordentlich aufgestellt.|book', 'Schulungen|Datenschutz für Mitarbeitende.|Sicher im Alltag.|users', 'Audit|Prüfung Ihrer Prozesse.|Lücken schließen.|chart']),
    t('telekommunikation', 'Telekommunikation', ['telekommunikation', 'telefonanlage', 'voip', 'tk anlage', 'glasfaser'], 'Gut verbunden.', 'Telefonanlagen, VoIP und Netzwerklösungen für Unternehmen.',
      ['Telefonanlagen|Cloud-Telefonie und klassische Anlagen.|Immer erreichbar.|phone', 'Netzwerk & Glasfaser|Anbindung und Verkabelung.|Schnelle Verbindung.|globe', 'Contact-Center|Lösungen für Kundenservice.|Kunden zufrieden.|chat', 'Service|Wartung und Störungsbehebung.|Ausfälle schnell behoben.|gear'])
  ]);

/* Agentur & Marketing → editorial: Agenturen verkaufen Gestaltungskompetenz – Typo-Raster, viel Weißraum, ein starker Akzent. */
c('agentur', 'Agentur & Marketing', 'editorial', 'Werbe-, Web- und Social-Media-Agenturen.',
  [P('Signal-Rot', '#D62828', '#111111', '#F7F7F5'), P('Kobalt', '#2541B2', '#0E1020', '#F5F6FA'), P('Ink & Mint', '#0E7C66', '#0F1413', '#F4F7F6')],
  { ribbon: 'Freie Kapazitäten für neue Projekte.', about: { eyebrow: 'Agentur', title: 'Ideen mit Wirkung.', text: 'Wir entwickeln Marken, Websites und Kampagnen, die zu Ihrem Unternehmen passen. Strategisch gedacht, sorgfältig gestaltet und messbar umgesetzt.' },
    servicesTitle: 'Was wir machen.', highlight: { enabled: true, eyebrow: 'Arbeitsweise', title: 'Gemeinsam statt im Elfenbeinturm.', text: 'Sie sind von Anfang an eingebunden und sehen Zwischenstände.', bullets: ['Feste Ansprechpartner', 'Transparente Angebote', 'Workshops', 'Messbare Ziele'] },
    process: { title: 'So arbeiten wir.', intro: 'Vom Briefing bis zum Launch.', steps: PROC.project }, team: { title: 'Das Team.', text: 'Strategen, Designer, Texter und Entwickler.' } },
  [
    t('werbeagentur', 'Werbeagentur', ['werbeagentur', 'agentur', 'marketingagentur', 'kreativagentur', 'full service agentur'], 'Marken, die hängen bleiben.', 'Strategie, Gestaltung und Kampagnen aus einer Hand.',
      ['Markenentwicklung|Positionierung, Name und Erscheinungsbild.|Unverwechselbar auftreten.|star', 'Kampagnen|Print, Online und Außenwerbung.|Aufmerksamkeit gewinnen.|megaphone', 'Corporate Design|Logo, Farben und Gestaltungsrichtlinien.|Einheitlicher Auftritt.|brush', 'Content|Texte, Fotos und Videos.|Inhalte, die wirken.|camera']),
    t('webdesign', 'Webdesign', ['webdesign', 'webdesigner', 'webagentur', 'website erstellen', 'homepage erstellen'], 'Websites, die arbeiten.', 'Gestaltung und Entwicklung von Websites, die gefunden werden.',
      ['Website-Konzept|Struktur, Inhalte und Ziele.|Klarer Aufbau.|book', 'Design & Umsetzung|Responsive Websites für alle Geräte.|Überall gut lesbar.|code', 'Suchmaschinenoptimierung|Technische und inhaltliche Optimierung.|Besser gefunden werden.|chart', 'Pflege & Hosting|Updates und Betreuung.|Sicher und aktuell.|shield']),
    t('social-media', 'Social-Media-Agentur', ['social media', 'social media agentur', 'instagram marketing', 'content creator', 'influencer marketing'], 'Sichtbar, wo Ihre Kunden sind.', 'Strategie, Content und Betreuung Ihrer Kanäle.',
      ['Strategie|Kanäle, Zielgruppen und Redaktionsplan.|Mit Plan posten.|chart', 'Content-Produktion|Fotos, Reels und Grafiken.|Inhalte mit Wiedererkennung.|camera', 'Community-Management|Kommentare und Nachrichten betreuen.|Nähe zu Ihren Kunden.|chat', 'Anzeigen|Kampagnen auf Meta, TikTok und LinkedIn.|Gezielte Reichweite.|megaphone']),
    t('seo-sea', 'SEO & Online-Marketing', ['seo', 'suchmaschinenoptimierung', 'sea', 'google ads', 'online marketing', 'performance marketing'], 'Gefunden werden.', 'Suchmaschinenoptimierung, Anzeigen und Analyse.',
      ['SEO|Technik, Inhalte und lokale Sichtbarkeit.|Mehr organische Besucher.|chart', 'Google Ads|Kampagnen mit klaren Zielen.|Anfragen planbar steigern.|megaphone', 'Analyse|Auswertung und Reporting.|Wissen, was wirkt.|spark', 'Local SEO|Unternehmensprofil und Bewertungsmanagement.|Vor Ort gefunden.|globe']),
    t('pr-agentur', 'PR & Kommunikation', ['pr agentur', 'pr', 'pressearbeit', 'oeffentlichkeitsarbeit', 'kommunikationsberatung', 'public relations'], 'Geschichten, die gehört werden.', 'Pressearbeit, Unternehmenskommunikation und Medientraining.',
      ['Pressearbeit|Pressemitteilungen und Medienkontakte.|In den Medien präsent.|megaphone', 'Unternehmenskommunikation|Botschaften und Kanäle abgestimmt.|Mit einer Stimme sprechen.|chat', 'Krisenkommunikation|Vorbereitet für schwierige Situationen.|Ruhig reagieren.|shield', 'Medientraining|Sicher vor Kamera und Mikrofon.|Überzeugend auftreten.|users'])
  ]);

/* Kreativ & Fotografie → editorial: Bildwelten brauchen Bühne – minimal, typografisch, dunkle Palette möglich. */
c('kreativ', 'Kreativ & Fotografie', 'editorial', 'Fotografen, Filmer, Designer und Kunst.',
  [P('Dunkelkammer', '#B23A48', '#0E0E10', '#F6F6F4'), P('Ocker & Tinte', '#9A6A12', '#121212', '#F7F5F0'), P('Nachtblau', '#33508F', '#0D1120', '#F4F5F9')],
  { ribbon: 'Termine für Shootings und Projekte jetzt anfragen.', about: { eyebrow: 'Über mich', title: 'Bilder mit Haltung.', text: 'Ich arbeite für Menschen und Unternehmen, die Wert auf eine eigene Bildsprache legen. Jedes Projekt beginnt mit einem Gespräch über Ihre Idee.' },
    servicesTitle: 'Was ich anbiete.', highlight: { enabled: true, eyebrow: 'Arbeitsweise', title: 'Ihre Idee im Mittelpunkt.', text: 'Wir besprechen Ziel, Stil und Rahmen vorab – so entstehen Ergebnisse, die zu Ihnen passen.', bullets: ['Vorgespräch', 'Klare Angebote', 'Nutzungsrechte geregelt', 'Feste Liefertermine'] },
    process: { title: 'So entsteht Ihr Projekt.', intro: 'Von der Idee bis zur Übergabe.', steps: PROC.project }, team: { title: 'Hinter der Kamera.', text: 'Ein kleines Team mit eigener Handschrift.' } },
  [
    t('fotograf', 'Fotografie', ['fotograf', 'fotografin', 'fotostudio', 'fotoshooting', 'portraitfotograf', 'businessfotos'], 'Momente, die bleiben.', 'Porträts, Business- und Produktfotografie mit eigener Handschrift.',
      ['Porträts|Natürliche Bilder von Ihnen und Ihrer Familie.|Sie, wie Sie sind.|camera', 'Business|Mitarbeiterfotos und Reportagen.|Professionell auftreten.|users', 'Produkte|Bilder für Shop und Katalog.|Produkte, die verkaufen.|cart', 'Bewerbungsfotos|Kurze Sessions mit Auswahl am Bildschirm.|Ein starker erster Eindruck.|star']),
    t('hochzeitsfotograf', 'Hochzeitsfotografie', ['hochzeitsfotograf', 'hochzeitsfotografin', 'hochzeitsfotos', 'wedding photographer', 'hochzeitsreportage'], 'Ihr Tag in Bildern.', 'Hochzeitsreportagen, Paarshootings und Erinnerungen fürs Leben.',
      ['Hochzeitsreportage|Begleitung vom Getting Ready bis zur Party.|Nichts verpassen.|camera', 'Paarshooting|Entspannte Bilder vor oder nach der Hochzeit.|Kamera vergessen.|heart', 'Fotobuch|Gestaltung Ihrer schönsten Momente.|Erinnerungen zum Anfassen.|book', 'Online-Galerie|Bilder für Familie und Gäste teilen.|Alle sind dabei.|globe']),
    t('videograf', 'Video & Film', ['videograf', 'filmproduktion', 'video produktion', 'imagefilm', 'drohnenaufnahmen', 'filmemacher'], 'Geschichten in Bewegung.', 'Imagefilme, Social-Videos und Eventaufnahmen.',
      ['Imagefilm|Ihr Unternehmen in wenigen Minuten erzählt.|Vertrauen aufbauen.|camera', 'Social Videos|Kurze Formate für Reels und Stories.|Mehr Reichweite.|phone', 'Event-Videos|Veranstaltungen festgehalten.|Erinnerung und Marketing.|calendar', 'Luftaufnahmen|Drohnenaufnahmen nach Genehmigung.|Neue Perspektiven.|globe']),
    t('grafikdesign', 'Grafikdesign', ['grafikdesign', 'grafikdesigner', 'logo design', 'kommunikationsdesign', 'mediengestalter', 'illustration'], 'Gestaltung, die spricht.', 'Logos, Drucksachen und visuelle Identitäten.',
      ['Logo & Identität|Ein Zeichen, das zu Ihnen passt.|Wiedererkennbar sein.|brush', 'Drucksachen|Flyer, Broschüren und Geschäftsausstattung.|Professionell überzeugen.|book', 'Illustration|Eigene Bildwelten für Marke und Produkt.|Unverwechselbar.|spark', 'Verpackung|Gestaltung, die im Regal auffällt.|Gekauft werden.|cart']),
    t('kuenstler', 'Kunst & Galerie', ['kuenstler', 'kuenstlerin', 'galerie', 'atelier', 'malerei', 'kunst'], 'Kunst zum Erleben.', 'Werke, Ausstellungen und Aufträge.',
      ['Werke|Aktuelle Arbeiten und Serien.|Kunst entdecken.|brush', 'Ausstellungen|Termine und Orte.|Live erleben.|calendar', 'Auftragsarbeiten|Werke nach Ihren Vorstellungen.|Ein Unikat für Sie.|star', 'Kurse|Malkurse und Workshops im Atelier.|Selbst gestalten.|users']),
    t('druckerei', 'Druckerei', ['druckerei', 'druck', 'digitaldruck', 'offsetdruck', 'werbetechnik', 'textildruck'], 'Druck, der überzeugt.', 'Digital-, Offset- und Textildruck in kleinen und großen Auflagen.',
      ['Geschäftsdrucksachen|Visitenkarten, Briefpapier und Flyer.|Professioneller Auftritt.|book', 'Großformat|Banner, Plakate und Schilder.|Gesehen werden.|megaphone', 'Textildruck|Shirts und Arbeitskleidung mit Logo.|Ihr Team erkennbar.|star', 'Datencheck|Prüfung Ihrer Druckdaten.|Keine Fehldrucke.|shield'])
  ]);

/* Architektur & Interior → editorial: Raum, Linie, Proportion – feine Linien, viel Weißraum, Serifen. Ingenieurbüros bewusst hier (Planung), nicht bei Bau. */
c('architektur', 'Architektur & Interior', 'editorial', 'Architekten, Innenarchitekten, Planer und Raumausstatter.',
  [P('Beton & Messing', '#8A6A2E', '#151515', '#F6F5F2'), P('Ton', '#9C4A2F', '#171312', '#F7F4F1'), P('Tiefgrün', '#2F5D50', '#111614', '#F4F6F5')],
  { ribbon: 'Projektanfragen für das kommende Jahr willkommen.', about: { eyebrow: 'Büro', title: 'Räume mit Haltung.', text: 'Wir planen Gebäude und Räume, die gut funktionieren und lange schön bleiben. Jede Aufgabe beginnt mit genauem Zuhören.' },
    servicesTitle: 'Leistungen.', highlight: { enabled: true, eyebrow: 'Haltung', title: 'Qualität im Detail.', text: 'Wir begleiten Projekte von der ersten Skizze bis zur Fertigstellung.', bullets: ['Entwurf', 'Genehmigungsplanung', 'Ausschreibung', 'Bauleitung'] },
    process: { title: 'Vom Gedanken zum Raum.', intro: 'Unsere Leistungsphasen im Überblick.', steps: ['Grundlagen', 'Entwurf', 'Genehmigung', 'Ausführungsplanung', 'Bauleitung'] }, team: { title: 'Das Büro.', text: 'Architektinnen, Architekten und Fachplaner mit Leidenschaft für gute Räume.' } },
  [
    t('architekt', 'Architekturbüro', ['architekt', 'architektin', 'architekturbuero', 'planungsbuero', 'bauplanung'], 'Bauen beginnt mit Denken.', 'Planung von Wohnhäusern, Umbauten und Gewerbebauten.',
      ['Neubau|Häuser, die zu Grundstück und Leben passen.|Ihr Haus, durchdacht.|home', 'Umbau & Sanierung|Bestehendes klug weiterentwickeln.|Mehr Qualität im Bestand.|hammer', 'Genehmigungsplanung|Bauantrag und Abstimmung mit Behörden.|Sicher zur Genehmigung.|book', 'Bauleitung|Überwachung der Ausführung.|Qualität auf der Baustelle.|shield']),
    t('innenarchitekt', 'Innenarchitektur', ['innenarchitekt', 'innenarchitektin', 'interior design', 'raumgestaltung', 'einrichtungsplanung'], 'Räume, die sich richtig anfühlen.', 'Gestaltung von Wohn-, Praxis- und Geschäftsräumen.',
      ['Raumkonzept|Grundriss, Licht und Materialien.|Stimmige Räume.|home', 'Möbelplanung|Einbauten und Möbel nach Maß.|Jeder Zentimeter genutzt.|hammer', 'Lichtplanung|Licht für Atmosphäre und Funktion.|Richtig beleuchtet.|sun', 'Praxis & Gewerbe|Räume, die Kunden willkommen heißen.|Ein starker Eindruck.|users']),
    t('ingenieurbuero', 'Ingenieurbüro', ['ingenieurbuero', 'statiker', 'tragwerksplanung', 'bauingenieur', 'tga planung'], 'Präzision für Ihr Bauvorhaben.', 'Tragwerksplanung, Haustechnik und Bauphysik.',
      ['Tragwerksplanung|Statische Berechnungen für Neubau und Umbau.|Sicher gebaut.|scale', 'Haustechnikplanung|Heizung, Lüftung und Sanitär.|Effiziente Gebäude.|gear', 'Bauphysik|Wärme-, Schall- und Feuchteschutz.|Behaglich und sicher.|shield', 'Gutachten|Bestandsbewertung und Stellungnahmen.|Klare Grundlage.|book']),
    t('raumausstatter', 'Raumausstatter', ['raumausstatter', 'polsterei', 'gardinen', 'sonnenschutz', 'wandgestaltung'], 'Stoffe, Farben, Wohngefühl.', 'Polsterarbeiten, Gardinen, Sonnenschutz und Bodenbeläge.',
      ['Polsterei|Neubezug und Aufarbeitung von Möbeln.|Lieblingsstücke erhalten.|hammer', 'Gardinen & Sonnenschutz|Maßanfertigung inklusive Montage.|Licht, wie Sie es mögen.|sun', 'Bodenbeläge|Teppich, Vinyl und Parkett.|Wohlfühlen bei jedem Schritt.|home', 'Wandgestaltung|Tapeten und Stoffbespannungen.|Räume mit Charakter.|brush']),
    t('kuechenstudio', 'Küchenstudio', ['kuechenstudio', 'kuechen', 'kuechenplanung', 'einbaukueche', 'kuechenmontage'], 'Die Küche als Mittelpunkt.', 'Planung, Lieferung und Montage von Einbauküchen.',
      ['Küchenplanung|Individuell geplant nach Raum und Gewohnheiten.|Kochen mit Freude.|fork', 'Geräteberatung|Herde, Kochfelder und Kühlgeräte.|Technik, die passt.|gear', 'Montage|Aufbau und Anschluss durch unser Team.|Alles aus einer Hand.|hammer', 'Ausstellung|Küchen zum Anfassen.|Inspiration vor Ort.|home'])
  ]);

/* Bildung & Coaching → friendly: Lernen soll einladen – runde Formen, helle Flächen; Business-Coaching bekommt sachlichere Texte, bleibt aber nahbar. */
c('bildung', 'Bildung & Coaching', 'friendly', 'Nachhilfe, Sprachschulen, Coaching und Weiterbildung.',
  [P('Lern-Blau', '#2563C9', '#111827', '#F5F7FB'), P('Mint & Tinte', '#0F766E', '#0F1716', '#F3F8F7'), P('Sonnenorange', '#C2410C', '#1A1512', '#FBF7F2')],
  { ribbon: 'Kostenlose Probestunde vereinbaren.', about: { eyebrow: 'Über uns', title: 'Lernen, das ankommt.', text: 'Wir begleiten Menschen beim Lernen und Weiterkommen – mit Geduld, Struktur und Methoden, die zu Ihnen passen.' },
    servicesTitle: 'Unsere Angebote.', highlight: { enabled: true, eyebrow: 'So lernen Sie', title: 'Kleine Gruppen, persönliche Begleitung.', text: 'Wir achten auf das Tempo jedes Einzelnen.', bullets: ['Probestunde', 'Kleine Gruppen', 'Flexible Zeiten', 'Online oder vor Ort'] },
    process: { title: 'So starten Sie.', intro: 'In wenigen Schritten zum passenden Angebot.', steps: ['Kontakt', 'Beratungsgespräch', 'Probestunde', 'Start'] }, team: { title: 'Unsere Lehrkräfte.', text: 'Qualifizierte Lehrkräfte und Coaches mit Erfahrung.' } },
  [
    t('nachhilfe', 'Nachhilfe', ['nachhilfe', 'nachhilfeschule', 'lernhilfe', 'hausaufgabenbetreuung', 'nachhilfelehrer'], 'Mehr Sicherheit in der Schule.', 'Nachhilfe in allen Hauptfächern – einzeln oder in kleinen Gruppen.',
      ['Einzelnachhilfe|Gezielte Unterstützung in einem Fach.|Lücken schließen.|book', 'Kleingruppen|Lernen mit anderen in ruhiger Atmosphäre.|Motiviert dranbleiben.|users', 'Prüfungsvorbereitung|Abschlussprüfungen und Abitur.|Gut vorbereitet.|graduation', 'Online-Unterricht|Nachhilfe per Video.|Lernen von zuhause.|phone']),
    t('sprachschule', 'Sprachschule', ['sprachschule', 'sprachkurs', 'deutschkurs', 'englischkurs', 'sprachlehrer'], 'Sprachen, die verbinden.', 'Sprachkurse für Alltag, Beruf und Prüfung.',
      ['Gruppenkurse|Alle Niveaustufen in kleinen Gruppen.|Gemeinsam lernen.|users', 'Einzelunterricht|Flexibel nach Ihrem Tempo.|Schnelle Fortschritte.|chat', 'Firmenkurse|Sprachtraining für Teams.|Sicher im Beruf.|chart', 'Prüfungsvorbereitung|Vorbereitung auf anerkannte Zertifikate.|Ziel erreichen.|graduation']),
    t('coach', 'Coaching', ['coach', 'coaching', 'life coach', 'business coach', 'karrierecoaching', 'persoenlichkeitsentwicklung'], 'Klarheit für den nächsten Schritt.', 'Coaching für berufliche und persönliche Veränderungen.',
      ['Einzelcoaching|Gespräche zu Ihren Zielen und Fragen.|Klarheit gewinnen.|chat', 'Karrierecoaching|Bewerbung, Wechsel und Neuorientierung.|Den richtigen Weg finden.|chart', 'Führungskräfte|Begleitung in Führungsrollen.|Souverän führen.|users', 'Workshops|Themen für Gruppen und Teams.|Gemeinsam wachsen.|calendar']),
    t('musikschule', 'Musikschule', ['musikschule', 'musikunterricht', 'gitarrenunterricht', 'klavierunterricht', 'gesangsunterricht', 'musiklehrer'], 'Musik machen von Anfang an.', 'Instrumental- und Gesangsunterricht für alle Altersgruppen.',
      ['Instrumentalunterricht|Klavier, Gitarre, Schlagzeug und mehr.|Ihr Instrument lernen.|music', 'Gesang|Stimmbildung und Repertoire.|Sicher singen.|star', 'Früherziehung|Musik für die Kleinsten.|Spielerisch entdecken.|baby', 'Ensembles|Gemeinsam musizieren.|Musik teilen.|users']),
    t('weiterbildung', 'Weiterbildung & Seminare', ['weiterbildung', 'seminare', 'schulungen', 'bildungstraeger', 'kursanbieter', 'trainer'], 'Wissen, das weiterbringt.', 'Seminare und Schulungen für Unternehmen und Fachkräfte.',
      ['Offene Seminare|Kompakte Seminare zu aktuellen Themen.|Schnell auf dem neuesten Stand.|calendar', 'Inhouse-Schulungen|Training für Ihr Team bei Ihnen vor Ort.|Passgenau für Ihren Betrieb.|users', 'Online-Kurse|Live-Webinare und Lernmodule.|Flexibel lernen.|phone', 'Zertifikate|Teilnahmebescheinigungen für jede Schulung.|Nachweisbar weitergebildet.|graduation']),
    t('lerntherapie', 'Lerntherapie', ['lerntherapie', 'legasthenie', 'dyskalkulie', 'lrs', 'lerntherapeut'], 'Lernen mit eigenem Weg.', 'Förderung bei Lese-Rechtschreib- und Rechenschwierigkeiten.',
      ['Diagnostik|Ausführliche Lernstandserhebung.|Ursachen verstehen.|chart', 'Förderung LRS|Gezieltes Training im Lesen und Schreiben.|Mehr Sicherheit.|book', 'Förderung Rechnen|Mathematische Grundlagen aufbauen.|Zahlen verstehen.|spark', 'Elternberatung|Tipps für die Unterstützung zuhause.|Gemeinsam stark.|users'])
  ]);

/* Kinder & Familie → friendly: Kinder und Eltern – verspielt, rund, warm; nie dunkel. */
c('kinder', 'Kinder & Familie', 'friendly', 'Kitas, Tagespflege, Hebammen und Familienangebote.',
  [P('Himmelblau & Sonne', '#1D6FB8', '#14202B', '#F6F9FC'), P('Beerenrot', '#B5345C', '#1D1418', '#FCF6F8'), P('Wiesengrün', '#2E7D32', '#13190F', '#F6FAF4')],
  { ribbon: 'Anmeldungen für das kommende Jahr möglich.', about: { eyebrow: 'Über uns', title: 'Ein Ort zum Wachsen.', text: 'Bei uns stehen Kinder und Familien im Mittelpunkt. Wir schaffen einen sicheren Rahmen, in dem Neugier und Selbstvertrauen wachsen dürfen.' },
    servicesTitle: 'Unser Angebot.', highlight: { enabled: true, eyebrow: 'Für Eltern', title: 'Gut informiert von Anfang an.', text: 'Wir nehmen uns Zeit für Ihre Fragen – vor und während der Betreuung.', bullets: ['Kennenlerngespräch', 'Eingewöhnung', 'Regelmäßige Elterngespräche', 'Feste Bezugspersonen'] },
    process: { title: 'So kommen Sie zu uns.', intro: 'Der Weg zur Betreuung.', steps: ['Kontakt', 'Kennenlernen', 'Anmeldung', 'Eingewöhnung'] }, team: { title: 'Unser Team.', text: 'Pädagogische Fachkräfte mit Herz.' } },
  [
    t('kita', 'Kita & Kindergarten', ['kita', 'kindergarten', 'kindertagesstaette', 'krippe', 'kinderbetreuung'], 'Gemeinsam groß werden.', 'Betreuung, Bildung und Spiel für Kinder ab dem ersten Lebensjahr.',
      ['Krippe|Liebevolle Betreuung der Kleinsten.|Sicher ankommen.|baby', 'Kindergarten|Spielen, entdecken und lernen.|Neugier fördern.|star', 'Draußen|Garten, Ausflüge und Naturtage.|Frische Luft.|leaf', 'Verpflegung|Ausgewogene Mahlzeiten.|Gesund gestärkt.|fork']),
    t('tagesmutter', 'Kindertagespflege', ['tagesmutter', 'tagesvater', 'kindertagespflege', 'tagespflege kinder', 'kinderbetreuung zuhause'], 'Geborgen in kleiner Gruppe.', 'Familiennahe Betreuung für bis zu fünf Kinder.',
      ['Kleine Gruppe|Viel Zeit für jedes Kind.|Feste Bezugsperson.|baby', 'Flexible Zeiten|Betreuung nach Absprache.|Passend zum Familienalltag.|calendar', 'Natur & Spiel|Tägliche Ausflüge und freies Spiel.|Entdecken im Alltag.|leaf', 'Förderung|Kostenübernahme über das Jugendamt möglich.|Finanziell entlastet.|book']),
    t('hebamme', 'Hebamme', ['hebamme', 'hebammenpraxis', 'geburtsvorbereitung', 'wochenbett', 'rueckbildung'], 'Begleitung von Anfang an.', 'Schwangerenvorsorge, Kurse und Wochenbettbetreuung.',
      ['Schwangerschaft|Beratung und Begleitung in der Schwangerschaft.|Gut vorbereitet.|heart', 'Geburtsvorbereitung|Kurse für Schwangere und Partner.|Sicher in die Geburt.|users', 'Wochenbett|Hausbesuche nach der Geburt.|Gut versorgt zuhause.|home', 'Rückbildung|Kurse für die Zeit danach.|Kraft zurückgewinnen.|baby']),
    t('babyschwimmen', 'Babyschwimmen & Kinderkurse', ['babyschwimmen', 'kinderschwimmen', 'pekip', 'krabbelgruppe', 'eltern kind kurs', 'schwimmschule'], 'Spielend entdecken.', 'Kurse für Babys, Kleinkinder und Eltern.',
      ['Babyschwimmen|Wassergewöhnung mit Eltern.|Spaß im Wasser.|drop', 'Schwimmkurse|Seepferdchen und Aufbaukurse.|Sicher schwimmen.|star', 'Eltern-Kind-Gruppen|Spielen und Austauschen.|Neue Kontakte.|users', 'Musikgarten|Singen und Bewegen für Kleinkinder.|Musik von Anfang an.|music']),
    t('familienberatung', 'Familienberatung', ['familienberatung', 'erziehungsberatung', 'familientherapie', 'elternberatung', 'paarberatung'], 'Gemeinsam Wege finden.', 'Beratung für Eltern, Paare und Familien.',
      ['Erziehungsberatung|Unterstützung bei Fragen im Familienalltag.|Mehr Gelassenheit.|chat', 'Paarberatung|Gespräche für Paare in Veränderung.|Wieder miteinander reden.|heart', 'Trennungsberatung|Begleitung zum Wohl der Kinder.|Kinder im Blick.|users', 'Elternkurse|Kurse zu Erziehung und Entwicklung.|Sicherer werden.|book'])
  ]);

/* Vereine & Soziales → friendly: Gemeinschaft, Ehrenamt – nahbar, bunt; Stiftungen bekommen eine ruhigere Palette, bleiben aber hier (Gemeinwohl-Kommunikation). */
c('vereine', 'Vereine & Soziales', 'friendly', 'Vereine, Initiativen, Gemeinden und Stiftungen.',
  [P('Vereinsgrün', '#22703A', '#121A14', '#F5F9F5'), P('Vereinsblau', '#1E5AA8', '#101624', '#F5F7FB'), P('Herzrot', '#B3261E', '#1C1312', '#FBF6F5')],
  { ribbon: 'Mitmachen erwünscht – werden Sie Mitglied.', about: { eyebrow: 'Über uns', title: 'Gemeinsam mehr bewegen.', text: 'Wir sind eine Gemeinschaft von Menschen, die sich gemeinsam engagieren. Neue Gesichter sind jederzeit willkommen.' },
    servicesTitle: 'Was wir machen.', highlight: { enabled: true, eyebrow: 'Mitmachen', title: 'Werden Sie Teil davon.', text: 'Ob Mitgliedschaft, Spende oder Mithilfe – jede Unterstützung zählt.', bullets: ['Mitglied werden', 'Spenden', 'Ehrenamtlich helfen', 'Veranstaltungen besuchen'] },
    process: { title: 'So werden Sie Mitglied.', intro: 'Ganz einfach dabei sein.', steps: ['Vorbeikommen', 'Kennenlernen', 'Antrag ausfüllen', 'Willkommen'] }, team: { title: 'Der Vorstand.', text: 'Ehrenamtliche, die sich mit Herz engagieren.' } },
  [
    t('sportverein', 'Sportverein', ['sportverein', 'fussballverein', 'turnverein', 'tsv', 'sv', 'verein sport'], 'Sport verbindet.', 'Sport für alle Altersgruppen – vom Kinderturnen bis zur Seniorengruppe.',
      ['Abteilungen|Fußball, Turnen, Tennis und mehr.|Für jeden das Passende.|dumbbell', 'Kinder & Jugend|Training mit ausgebildeten Übungsleitern.|Bewegung, die Spaß macht.|baby', 'Breitensport|Fitness und Gesundheitssport.|Fit bleiben in Gemeinschaft.|heart', 'Vereinsleben|Feste, Turniere und Ausflüge.|Mehr als Sport.|users']),
    t('foerderverein', 'Förderverein', ['foerderverein', 'schulfoerderverein', 'freundeskreis', 'unterstuetzerkreis'], 'Gemeinsam fördern.', 'Wir unterstützen Projekte, die ohne Hilfe nicht möglich wären.',
      ['Projekte|Ausstattung, Ausflüge und Anschaffungen.|Mehr Möglichkeiten.|star', 'Mitgliedschaft|Mit kleinem Beitrag viel bewirken.|Dauerhaft helfen.|users', 'Spenden|Spendenbescheinigung nach Vorgaben.|Steuerlich absetzbar.|heart', 'Veranstaltungen|Feste und Aktionen zur Unterstützung.|Gemeinsam feiern.|calendar']),
    t('kirchengemeinde', 'Kirchengemeinde', ['kirchengemeinde', 'gemeinde', 'pfarrei', 'kirche', 'freikirche'], 'Gemeinschaft im Glauben.', 'Gottesdienste, Gruppen und Angebote für alle Generationen.',
      ['Gottesdienste|Regelmäßige Gottesdienste und Feiertage.|Zusammenkommen.|sun', 'Gruppen|Kinder, Jugend, Senioren und Chöre.|Ein Platz für jeden.|users', 'Seelsorge|Gespräche in schwierigen Zeiten.|Ein offenes Ohr.|heart', 'Kasualien|Taufe, Hochzeit und Beerdigung.|Lebenswege begleiten.|calendar']),
    t('tierschutzverein', 'Tierschutzverein', ['tierschutzverein', 'tierheim', 'tierschutz', 'tiervermittlung', 'katzenhilfe'], 'Ein Zuhause für jedes Tier.', 'Tiervermittlung, Pflege und Aufklärung.',
      ['Tiervermittlung|Hunde, Katzen und Kleintiere suchen ein Zuhause.|Ein neuer Freund.|paw', 'Pflegestellen|Tiere vorübergehend aufnehmen.|Zeit schenken.|home', 'Patenschaften|Ein Tier dauerhaft unterstützen.|Gezielt helfen.|heart', 'Ehrenamt|Gassigehen, Pflege und Veranstaltungen.|Mit anpacken.|users']),
    t('initiative', 'Initiative & Ehrenamt', ['initiative', 'ehrenamt', 'buergerinitiative', 'nachbarschaftshilfe', 'gemeinnuetzig', 'stiftung'], 'Engagement vor Ort.', 'Wir packen gemeinsam an, wo Hilfe gebraucht wird.',
      ['Projekte|Konkrete Hilfe in der Nachbarschaft.|Sichtbare Wirkung.|star', 'Mitmachen|Ehrenamt nach Ihrer verfügbaren Zeit.|Sinnvoll engagiert.|users', 'Spenden|Jede Unterstützung kommt an.|Transparent verwendet.|heart', 'Termine|Treffen und Aktionen.|Dabei sein.|calendar']),
    t('musikverein', 'Musikverein & Chor', ['musikverein', 'chor', 'blasorchester', 'gesangverein', 'spielmannszug'], 'Gemeinsam klingen.', 'Proben, Konzerte und Nachwuchsarbeit.',
      ['Konzerte|Auftritte im Jahreslauf.|Musik live erleben.|music', 'Proben|Regelmäßige Proben für alle Stimmen.|Zusammen besser.|calendar', 'Nachwuchs|Ausbildung für Kinder und Jugendliche.|Früh musizieren.|baby', 'Mitmachen|Neue Mitglieder herzlich willkommen.|Ihr Platz im Ensemble.|users'])
  ]);

/* Events & Hochzeit → editorial: Hochzeiten und Locations verkaufen Atmosphäre und Ästhetik – elegant, mit Serifen; DJs bei Musik (energy). */
c('events', 'Events & Hochzeit', 'editorial', 'Hochzeitsplaner, Locations, Verleih und Floristik für Feste.',
  [P('Champagner & Schwarz', '#8F6B2E', '#121212', '#F8F6F2'), P('Altrosa', '#A24D62', '#1A1316', '#FAF5F6'), P('Eukalyptus', '#3C6B5C', '#121715', '#F5F7F5')],
  { ribbon: 'Termine für die kommende Saison jetzt anfragen.', about: { eyebrow: 'Über uns', title: 'Feste, an die man sich erinnert.', text: 'Wir planen und gestalten Feiern mit Liebe zum Detail. Sie genießen den Tag – wir kümmern uns um den Rest.' },
    servicesTitle: 'Was wir möglich machen.', highlight: { enabled: true, eyebrow: 'Ihr Tag', title: 'Entspannt feiern.', text: 'Mit klarem Ablaufplan und einem festen Ansprechpartner am Tag selbst.', bullets: ['Persönliches Vorgespräch', 'Ablaufplanung', 'Netzwerk an Dienstleistern', 'Betreuung am Tag'] },
    process: { title: 'Von der Idee zum Fest.', intro: 'So planen wir gemeinsam.', steps: ['Anfrage', 'Kennenlernen', 'Konzept', 'Planung', 'Ihr Fest'] }, team: { title: 'Hinter den Kulissen.', text: 'Planer, Gestalter und Organisationstalente.' } },
  [
    t('hochzeitsplaner', 'Hochzeitsplanung', ['hochzeitsplaner', 'hochzeit', 'hochzeitsplanerin', 'weddingplaner', 'hochzeitsplanung', 'eventplaner'], 'Ihr Tag, perfekt geplant.', 'Planung und Koordination Ihrer Hochzeit – von der Idee bis zum letzten Tanz.',
      ['Komplettplanung|Wir organisieren alles von A bis Z.|Sie genießen.|heart', 'Teilplanung|Unterstützung bei einzelnen Bausteinen.|Hilfe, wo Sie sie brauchen.|calendar', 'Koordination am Tag|Wir halten die Fäden zusammen.|Kein Stress am Tag.|users', 'Freie Trauung|Konzept und Organisation.|Ihre Zeremonie.|star']),
    t('eventlocation', 'Eventlocation', ['eventlocation', 'location', 'festsaal', 'hochzeitslocation', 'veranstaltungsort', 'tagungsraum'], 'Raum für Ihre Feier.', 'Location für Hochzeiten, Firmenfeiern und private Feste.',
      ['Hochzeiten|Trauung, Empfang und Feier an einem Ort.|Alles an einem Ort.|heart', 'Firmenevents|Tagungen, Sommerfeste und Weihnachtsfeiern.|Gute Gastgeber.|users', 'Private Feiern|Geburtstage und Jubiläen.|Ihr Anlass, unser Raum.|star', 'Catering|Kulinarik von Partnern oder aus eigener Küche.|Genuss inklusive.|fork']),
    t('verleih', 'Event- & Partyverleih', ['partyverleih', 'eventverleih', 'zeltverleih', 'mobiliarverleih', 'dekoverleih', 'fotobox'], 'Alles für Ihr Fest.', 'Zelte, Möbel, Deko und Fotobox zum Mieten.',
      ['Zelte|Pagoden und Festzelte mit Aufbau.|Wetterfest feiern.|home', 'Mobiliar|Tische, Stühle und Stehtische.|Platz für alle Gäste.|users', 'Deko|Lichterketten, Vasen und Tischdeko.|Stimmung schaffen.|spark', 'Fotobox|Erinnerungsfotos zum Mitnehmen.|Spaß für Gäste.|camera']),
    t('floristik-event', 'Hochzeits- & Eventfloristik', ['hochzeitsfloristik', 'brautstrauss', 'eventfloristik', 'blumendeko'], 'Blumen für große Momente.', 'Brautsträuße, Tischdeko und Raumgestaltung mit Blumen.',
      ['Brautstrauß|Gebunden nach Ihren Wünschen.|Ein Strauß wie Sie.|heart', 'Tischdekoration|Gestecke und Arrangements.|Stimmungsvolle Tafeln.|leaf', 'Raumgestaltung|Bögen, Installationen und Kirchenschmuck.|Wirkung im Raum.|spark', 'Beratung|Farben, Saison und Budget.|Passend geplant.|chat'])
  ]);

/* Musik & Kultur → energy: Bühne, Sound, Nacht – Speed-Lines und dunkler Hero; Theater/Kultur bleiben hier wegen Bühnen-Charakter. */
c('musik', 'Musik & Kultur', 'energy', 'Bands, DJs, Musiker, Studios und Kulturveranstalter.',
  [P('Bühnenrot', '#D1243A', '#0C0C0E', '#F4F4F6'), P('Neon-Violett', '#7C3AED', '#0D0B14', '#F6F5FA'), P('Spotlight-Gold', '#E0A100', '#0F0F0F', '#F6F5F1')],
  { ribbon: 'Jetzt für Ihre Veranstaltung anfragen.', about: { eyebrow: 'Über uns', title: 'Musik, die bewegt.', text: 'Wir sorgen für den richtigen Sound – auf Bühnen, Feiern und im Studio. Mit Erfahrung, eigener Technik und Gespür fürs Publikum.' },
    servicesTitle: 'Was wir bieten.', highlight: { enabled: true, eyebrow: 'Booking', title: 'Den passenden Sound buchen.', text: 'Erzählen Sie uns von Ihrem Anlass – wir melden uns mit einem Vorschlag.', bullets: ['Vorgespräch', 'Eigene Technik', 'Musikwünsche', 'Flexibel buchbar'] },
    process: { title: 'So buchen Sie.', intro: 'In wenigen Schritten zum Auftritt.', steps: ['Anfrage', 'Vorgespräch', 'Angebot', 'Auftritt'] }, team: { title: 'Die Crew.', text: 'Musiker und Techniker mit Bühnenerfahrung.' } },
  [
    t('dj', 'DJ', ['dj', 'hochzeits dj', 'event dj', 'discjockey', 'party dj'], 'Die Tanzfläche wartet.', 'DJ für Hochzeiten, Firmenfeiern und Partys.',
      ['Hochzeit|Musik vom Empfang bis spät in die Nacht.|Volle Tanzfläche.|music', 'Firmenfeier|Passender Sound für jedes Publikum.|Gute Stimmung.|users', 'Technik|Anlage, Licht und Mikrofon.|Alles dabei.|gear', 'Musikwünsche|Ihre Playlist, unser Gespür.|Ihr Abend, Ihre Musik.|star']),
    t('band', 'Band & Live-Musik', ['band', 'coverband', 'liveband', 'hochzeitsband', 'musiker', 'saengerin'], 'Live klingt es besser.', 'Live-Musik für Hochzeiten, Feste und Events.',
      ['Hochzeiten|Trauung, Dinner und Party.|Live-Gefühl für Ihren Tag.|heart', 'Events|Firmenfeste und Stadtfeste.|Begeistertes Publikum.|users', 'Repertoire|Von Pop bis Klassiker.|Für jede Generation.|music', 'Technik|Eigene Licht- und Tontechnik.|Professioneller Sound.|gear']),
    t('tonstudio', 'Tonstudio', ['tonstudio', 'recording studio', 'musikproduktion', 'mixing', 'mastering', 'podcast studio'], 'Ihr Sound, aufgenommen.', 'Aufnahme, Mixing, Mastering und Podcast-Produktion.',
      ['Recording|Aufnahmen in akustisch optimierten Räumen.|Klarer Klang.|music', 'Mixing & Mastering|Der letzte Schliff für Ihre Songs.|Radio-tauglich.|gear', 'Podcast|Aufnahme und Schnitt Ihres Podcasts.|Gut hörbar.|chat', 'Sprachaufnahmen|Werbung, Hörbuch und Telefonansage.|Professionell gesprochen.|megaphone']),
    t('theater', 'Theater & Kulturverein', ['theater', 'kleinkunst', 'kulturverein', 'kabarett', 'kulturzentrum', 'buehne'], 'Vorhang auf.', 'Theater, Konzerte und Kleinkunst in Ihrer Nähe.',
      ['Spielplan|Aktuelle Stücke und Termine.|Kultur erleben.|calendar', 'Karten|Reservierung und Abendkasse.|Platz sichern.|star', 'Gastspiele|Künstlerinnen und Künstler zu Gast.|Abwechslung auf der Bühne.|users', 'Mitmachen|Ensemble, Technik und Ehrenamt.|Teil der Bühne.|heart']),
    t('kulturveranstalter', 'Konzerte & Veranstaltungen', ['veranstalter', 'konzertveranstalter', 'eventagentur', 'festival', 'clubnacht'], 'Erlebnisse, die bleiben.', 'Konzerte, Festivals und Veranstaltungen.',
      ['Konzerte|Live-Musik in ausgewählten Locations.|Gänsehautmomente.|music', 'Festivals|Mehrtägige Programme.|Ein Wochenende voller Musik.|sun', 'Tickets|Vorverkauf und Infos.|Rechtzeitig dabei.|star', 'Firmenevents|Veranstaltungskonzepte für Unternehmen.|Eindruck hinterlassen.|users'])
  ]);

/* Tourismus & Unterkunft → organic: Gastfreundschaft, Natur, Urlaubsgefühl – warm, hell, weich. */
c('tourismus', 'Tourismus & Unterkunft', 'organic', 'Hotels, Pensionen, Ferienwohnungen und Freizeitangebote.',
  [P('Meer & Sand', '#1C6E8C', '#0F171B', '#F7F5EF'), P('Waldgrün', '#2F6B3B', '#121812', '#F6F7F1'), P('Abendrot', '#B04A2B', '#1B1412', '#FAF5EF')],
  { ribbon: 'Direkt buchen – rufen Sie uns an oder schreiben Sie uns.', about: { eyebrow: 'Willkommen', title: 'Ankommen und wohlfühlen.', text: 'Wir sind Gastgeber aus Überzeugung. Ruhige Zimmer, ein gutes Frühstück und Tipps für die Umgebung gehören für uns dazu.' },
    servicesTitle: 'Ihr Aufenthalt.', highlight: { enabled: true, eyebrow: 'Direkt buchen', title: 'Persönlich statt Portal.', text: 'Wenn Sie direkt bei uns anfragen, beraten wir Sie persönlich zu Zimmern und Verfügbarkeit.', bullets: ['Persönliche Beratung', 'Flexible Anreise nach Absprache', 'Tipps für die Region', 'Familienfreundlich'] },
    process: { title: 'So buchen Sie.', intro: 'Einfach und persönlich.', steps: ['Anfrage senden', 'Angebot erhalten', 'Bestätigen', 'Anreisen'] }, team: { title: 'Ihre Gastgeber.', text: 'Ein Familienbetrieb, der sich auf Sie freut.' } },
  [
    t('hotel', 'Hotel', ['hotel', 'landhotel', 'stadthotel', 'boutique hotel', 'tagungshotel'], 'Gut schlafen, gut ankommen.', 'Komfortable Zimmer, Frühstück und Gastfreundschaft.',
      ['Zimmer|Ruhige Zimmer mit Bad und WLAN.|Erholsame Nächte.|home', 'Frühstück|Frisch und regional.|Gut in den Tag.|sun', 'Tagungen|Räume und Technik für Ihr Meeting.|Konzentriert arbeiten.|users', 'Arrangements|Pakete für Kurzurlaub und Anlass.|Mehr erleben.|star']),
    t('pension', 'Pension & Gästehaus', ['pension', 'gaestehaus', 'bed and breakfast', 'fremdenzimmer', 'privatzimmer'], 'Herzlich willkommen.', 'Gemütliche Zimmer und persönliche Gastgeber.',
      ['Zimmer|Einzel-, Doppel- und Familienzimmer.|Wie zuhause.|home', 'Frühstück|Mit hausgemachten Spezialitäten.|Liebevoll vorbereitet.|cup', 'Ausflugstipps|Wandern, Radfahren und Sehenswürdigkeiten.|Die Region entdecken.|globe', 'Parkplatz|Kostenlos am Haus.|Bequem anreisen.|car']),
    t('ferienwohnung', 'Ferienwohnung', ['ferienwohnung', 'ferienhaus', 'fewo', 'apartment', 'ferienapartment'], 'Ihr Zuhause auf Zeit.', 'Voll ausgestattete Ferienwohnungen für Paare und Familien.',
      ['Ausstattung|Küche, WLAN und Terrasse oder Balkon.|Alles da.|home', 'Familien|Kinderbett und Hochstuhl auf Anfrage.|Urlaub für alle.|baby', 'Haustiere|Nach Absprache willkommen.|Mit Vierbeiner reisen.|paw', 'Lage|Ruhig und doch gut erreichbar.|Kurze Wege.|globe']),
    t('camping', 'Campingplatz', ['campingplatz', 'camping', 'wohnmobilstellplatz', 'zeltplatz', 'glamping'], 'Draußen zuhause.', 'Stellplätze, Mietunterkünfte und Natur pur.',
      ['Stellplätze|Für Zelt, Wohnwagen und Wohnmobil.|Platz für Ihre Auszeit.|leaf', 'Mietunterkünfte|Mobilheime und Glamping-Zelte.|Camping ohne Ausrüstung.|home', 'Sanitäranlagen|Gepflegt und modern.|Komfort im Grünen.|drop', 'Freizeit|Spielplatz, Badesee und Radwege.|Langeweile ausgeschlossen.|sun']),
    t('reiseveranstalter', 'Reisen & Touren', ['reiseveranstalter', 'reisebuero', 'gruppenreisen', 'stadtfuehrung', 'reiseleiter', 'touren'], 'Die Welt neu entdecken.', 'Reisen, Ausflüge und Führungen mit persönlicher Betreuung.',
      ['Gruppenreisen|Organisierte Reisen mit Reiseleitung.|Entspannt unterwegs.|globe', 'Stadtführungen|Geschichte und Geschichten vor Ort.|Mehr sehen.|users', 'Individuelle Reisen|Geplant nach Ihren Wünschen.|Ihre Reise, Ihr Tempo.|calendar', 'Beratung|Persönlich im Büro oder am Telefon.|Gut beraten reisen.|chat']),
    t('freizeit', 'Freizeit & Ausflugsziel', ['freizeitpark', 'ausflugsziel', 'minigolf', 'escape room', 'kanuverleih', 'erlebnis'], 'Ein Tag voller Erlebnisse.', 'Freizeitangebote für Familien, Gruppen und Firmen.',
      ['Angebote|Aktivitäten für Groß und Klein.|Gemeinsam Spaß haben.|star', 'Gruppen|Pakete für Schulklassen und Teams.|Zusammen erleben.|users', 'Geburtstage|Kindergeburtstage mit Programm.|Ein Fest ohne Aufwand.|calendar', 'Gutscheine|Erlebnisse verschenken.|Freude schenken.|heart'])
  ]);

/* Tiere & Tierarzt → calm: Tierwohl braucht Ruhe und Vertrauen (Tierarzt), Hundeschule/-salon bleiben bewusst calm statt energy. */
c('tiere', 'Tiere & Tierarzt', 'calm', 'Tierarztpraxen, Hundeschulen, Hundesalons und Tierbetreuung.',
  [P('Tierarzt-Türkis', '#0E7470', '#0E1817', '#F3F8F7'), P('Herbstbraun', '#8A4F23', '#1A1512', '#F9F5F0'), P('Waldgrün', '#2F6B3F', '#111813', '#F4F8F4')],
  { ribbon: 'Termine nach Vereinbarung – rufen Sie uns an.', about: { eyebrow: 'Über uns', title: 'Für Tiere und ihre Menschen.', text: 'Wir kümmern uns mit Ruhe und Fachwissen um Ihr Tier und nehmen uns Zeit für Ihre Fragen.' },
    servicesTitle: 'Unsere Leistungen.', highlight: { enabled: true, eyebrow: 'Gut zu wissen', title: 'Stressfrei zum Termin.', text: 'Mit festen Terminen und ruhigen Räumen gestalten wir den Besuch für Ihr Tier so angenehm wie möglich.', bullets: ['Termine nach Vereinbarung', 'Ruhige Atmosphäre', 'Beratung für Halter', 'Erinnerung an Folgetermine'] },
    process: { title: 'So kommen Sie zu uns.', intro: 'Ein einfacher Ablauf.', steps: PROC.booking }, team: { title: 'Unser Team.', text: 'Fachleute, die Tiere lieben.' } },
  [
    t('tierarzt', 'Tierarztpraxis', ['tierarzt', 'tieraerztin', 'tierarztpraxis', 'tierklinik', 'kleintierpraxis', 'veterinaer'], 'Gut versorgt, Pfote für Pfote.', 'Vorsorge, Diagnostik und Behandlung für Hund, Katze und Kleintier.',
      ['Vorsorge|Impfungen, Entwurmung und Gesundheitscheck.|Rechtzeitig vorgesorgt.|stethoscope', 'Diagnostik|Labor, Röntgen und Ultraschall.|Klare Befunde.|chart', 'Chirurgie|Eingriffe mit Narkoseüberwachung.|Sorgfältig operiert.|shield', 'Zahnbehandlung|Zahnsteinentfernung und Kontrolle.|Gesunde Zähne.|tooth']),
    t('hundeschule', 'Hundeschule', ['hundeschule', 'hundetrainer', 'hundetraining', 'welpenschule', 'hundeerziehung'], 'Ein Team auf vier und zwei Beinen.', 'Welpenkurse, Alltagstraining und Einzelstunden.',
      ['Welpengruppe|Spielerisch lernen in der ersten Zeit.|Ein guter Start.|paw', 'Alltagstraining|Leinenführigkeit, Rückruf und Begegnungen.|Entspannt unterwegs.|leaf', 'Einzeltraining|Individuelle Hilfe bei Problemen.|Gezielte Lösungen.|chat', 'Sachkunde|Vorbereitung auf den Sachkundenachweis.|Gut vorbereitet.|book']),
    t('hundesalon', 'Hundesalon', ['hundesalon', 'hundefriseur', 'hundepflege', 'groomer', 'tierfriseur', 'katzenpflege'], 'Gepflegt mit Gefühl.', 'Baden, Schneiden und Fellpflege für Hund und Katze.',
      ['Waschen & Föhnen|Schonende Pflegeprodukte.|Sauber und weich.|drop', 'Schnitt|Rassetypisch oder pflegeleicht.|Gut aussehen, gut fühlen.|scissors', 'Trimmen|Fachgerechtes Trimmen von Rauhaarrassen.|Gesundes Fell.|brush', 'Krallenpflege|Kürzen und Kontrolle.|Sicher laufen.|paw']),
    t('tierpension', 'Tierpension & Tierbetreuung', ['tierpension', 'hundepension', 'katzenpension', 'tiersitter', 'gassiservice', 'hundetagesstaette'], 'In guten Händen, wenn Sie weg sind.', 'Pension, Tagesbetreuung und Gassiservice.',
      ['Hundepension|Betreuung mit Auslauf und Gesellschaft.|Urlaub ohne Sorgen.|home', 'Katzenbetreuung|Pension oder Besuche zuhause.|Vertraute Umgebung.|paw', 'Gassiservice|Regelmäßige Spaziergänge.|Bewegung im Alltag.|leaf', 'Tagesbetreuung|Für Berufstätige.|Nicht allein zuhause.|calendar']),
    t('reitstall', 'Reitstall & Pferdepension', ['reitstall', 'pferdepension', 'reitschule', 'reiterhof', 'pferdehof', 'reitunterricht'], 'Glück auf dem Pferderücken.', 'Reitunterricht, Pensionspferde und Ferien auf dem Hof.',
      ['Reitunterricht|Für Kinder und Erwachsene.|Sicher im Sattel.|star', 'Pferdepension|Boxen, Weiden und Paddocks.|Artgerecht gehalten.|home', 'Reiterferien|Ferien mit Pferden für Kinder.|Unvergessliche Tage.|sun', 'Ausritte|Geführte Ausritte im Gelände.|Natur erleben.|leaf']),
    t('tierphysio', 'Tierphysiotherapie', ['tierphysiotherapie', 'hundephysiotherapie', 'pferdephysiotherapie', 'tierheilpraktiker', 'tierosteopathie'], 'Bewegung für Ihr Tier.', 'Physiotherapie und Bewegungstraining für Hund und Pferd.',
      ['Physiotherapie|Manuelle Techniken und Bewegungsübungen.|Beweglich bleiben.|heart', 'Unterwasserlaufband|Gelenkschonendes Training.|Sanft aufbauen.|drop', 'Nach Operationen|Begleitung in Abstimmung mit dem Tierarzt.|Gut unterstützt.|stethoscope', 'Senioren-Tiere|Beweglichkeit im Alter fördern.|Lebensfreude erhalten.|paw'])
  ]);

/* Garten, Landschaft & Floristik → organic: Natur, Pflanzen, Jahreszeiten – grün, warm, weiche Formen. */
c('garten', 'Garten, Landschaft & Floristik', 'organic', 'Garten- und Landschaftsbau, Gärtnereien, Floristen.',
  [P('Blattgrün', '#2F6B2F', '#121A12', '#F5F8F1'), P('Erde & Moos', '#7A5A2B', '#18150F', '#F8F6EF'), P('Blüte', '#A33A5E', '#1C1317', '#FAF5F6')],
  { ribbon: 'Jetzt Termine für die Gartensaison sichern.', about: { eyebrow: 'Über uns', title: 'Grün, das Freude macht.', text: 'Wir planen, bauen und pflegen Gärten und grüne Räume. Mit Fachwissen über Pflanzen, Materialien und das, was in Ihrer Region gut wächst.' },
    servicesTitle: 'Was bei uns wächst.', highlight: { enabled: true, eyebrow: 'Pflege', title: 'Ein Garten, der bleibt.', text: 'Mit regelmäßiger Pflege bleibt Ihr Garten das ganze Jahr schön.', bullets: ['Pflegeverträge', 'Saisonale Arbeiten', 'Grünschnittentsorgung', 'Beratung vor Ort'] },
    process: { title: 'Von der Idee zum Garten.', intro: 'So gehen wir vor.', steps: ['Anfrage', 'Besichtigung', 'Planung', 'Umsetzung', 'Pflege'] }, team: { title: 'Unser Team.', text: 'Gärtnerinnen, Gärtner und Landschaftsbauer.' } },
  [
    t('galabau', 'Garten- & Landschaftsbau', ['galabau', 'garten und landschaftsbau', 'landschaftsgaertner', 'gartenbau', 'gartengestaltung', 'gaertner'], 'Gärten zum Leben.', 'Planung, Bau und Pflege von Gärten und Außenanlagen.',
      ['Gartengestaltung|Planung nach Ihren Wünschen und Ihrem Grundstück.|Ein Garten mit Konzept.|leaf', 'Pflaster & Terrassen|Wege, Einfahrten und Terrassen.|Draußen gut sitzen.|home', 'Bepflanzung|Stauden, Gehölze und Rasen.|Grün, das passt.|sun', 'Gartenpflege|Schnitt, Rasen und Saisonarbeiten.|Weniger Arbeit für Sie.|calendar']),
    t('gaertnerei', 'Gärtnerei & Baumschule', ['gaertnerei', 'baumschule', 'pflanzen', 'staudengaertnerei', 'gartencenter'], 'Pflanzen mit Herkunft.', 'Pflanzen aus eigener Anzucht und fachkundige Beratung.',
      ['Eigene Anzucht|Pflanzen, die an unser Klima gewöhnt sind.|Robust und gesund.|leaf', 'Beratung|Welche Pflanze passt an welchen Standort?|Gartenerfolg.|chat', 'Saisonware|Frühjahrsblüher, Balkonpflanzen und Herbststauden.|Immer blühend.|sun', 'Lieferung|Größere Pflanzen bringen wir.|Ohne Schleppen.|truck']),
    t('baumpflege', 'Baumpflege & Fällung', ['baumpflege', 'baumfaellung', 'baumdienst', 'seilklettertechnik', 'baumgutachter'], 'Bäume in guten Händen.', 'Baumpflege, Fällungen und Gutachten nach anerkannten Regeln.',
      ['Baumpflege|Kronenschnitt und Totholzentfernung.|Gesunde Bäume.|leaf', 'Fällung|Sichere Fällung, auch auf engem Raum.|Ohne Schäden.|shield', 'Baumkontrolle|Prüfung der Verkehrssicherheit.|Haftung im Griff.|book', 'Wurzelfräsen|Stubben entfernen.|Platz für Neues.|gear']),
    t('florist', 'Blumenladen & Floristik', ['florist', 'floristin', 'blumenladen', 'blumen', 'blumengeschaeft', 'blumenstrauss'], 'Blumen sagen mehr.', 'Sträuße, Gestecke und Pflanzen für jeden Anlass.',
      ['Sträuße|Saisonal gebunden, auf Wunsch geliefert.|Freude verschenken.|heart', 'Hochzeit|Brautstrauß und Dekoration.|Blumen für Ihren Tag.|star', 'Trauerfloristik|Kränze und Gestecke.|Ein letzter Gruß.|leaf', 'Pflanzen|Zimmer- und Balkonpflanzen.|Grün für zuhause.|sun']),
    t('poolbau', 'Pool & Teichbau', ['poolbau', 'schwimmteich', 'teichbau', 'gartenteich', 'pool'], 'Wasser im Garten.', 'Pools, Schwimmteiche und Gartenteiche – geplant und gebaut.',
      ['Pools|Betonpools und Fertigbecken mit Technik.|Baden zuhause.|drop', 'Schwimmteiche|Natürlich baden ohne Chemie.|Naturgenuss.|leaf', 'Gartenteiche|Teiche mit Bepflanzung und Technik.|Ruhe im Garten.|sun', 'Wartung|Reinigung und Saisonservice.|Klares Wasser.|wrench'])
  ]);

/* Reinigung & Hausservice → friendly: Dienstleistung im Alltag – frisch, freundlich, nahbar. Schlüsseldienst hier (Hausservice), nicht bei Handwerk. */
c('reinigung', 'Reinigung & Hausservice', 'friendly', 'Gebäudereinigung, Hausmeister, Haushaltshilfe und Schädlingsbekämpfung.',
  [P('Frische-Blau', '#1769AA', '#101820', '#F4F8FB'), P('Minzgrün', '#0F7A5A', '#0F1814', '#F3F8F6'), P('Zitrus', '#B45309', '#1A1510', '#FBF7F1')],
  { ribbon: 'Kostenloses Angebot nach Besichtigung.', about: { eyebrow: 'Über uns', title: 'Sauber. Zuverlässig. Vor Ort.', text: 'Wir sorgen für saubere und gepflegte Räume. Mit festem Personal, klaren Leistungsverzeichnissen und kurzen Wegen.' },
    servicesTitle: 'Unser Service.', highlight: { enabled: true, eyebrow: 'Qualität', title: 'Sie merken den Unterschied.', text: 'Feste Teams, regelmäßige Kontrollen und schnelle Reaktion bei Wünschen.', bullets: ['Festes Personal', 'Qualitätskontrollen', 'Versichert', 'Flexible Intervalle'] },
    process: { title: 'So starten wir.', intro: 'Unkompliziert zum Angebot.', steps: ['Anfrage', 'Besichtigung', 'Angebot', 'Start', 'Regelmäßige Abstimmung'] }, team: { title: 'Unser Team.', text: 'Geschultes, festangestelltes Personal.' } },
  [
    t('gebaeudereinigung', 'Gebäudereinigung', ['gebaeudereinigung', 'reinigungsfirma', 'unterhaltsreinigung', 'bueroreinigung', 'reinigungsservice', 'putzfirma'], 'Saubere Räume, klarer Kopf.', 'Unterhalts-, Glas- und Grundreinigung für Büros, Praxen und Treppenhäuser.',
      ['Unterhaltsreinigung|Regelmäßige Reinigung nach Plan.|Immer gepflegt.|spark', 'Glasreinigung|Fenster, Rahmen und Wintergärten.|Klarer Durchblick.|drop', 'Treppenhausreinigung|Für Hausverwaltungen und Eigentümer.|Ein gepflegter Eingang.|home', 'Grundreinigung|Nach Umbau, Auszug oder Saison.|Wie neu.|star']),
    t('fensterputzer', 'Fensterreinigung', ['fensterputzer', 'fensterreinigung', 'glasreiniger', 'glasreinigung'], 'Durchblick inklusive.', 'Fenster- und Glasreinigung für Privat und Gewerbe.',
      ['Fenster|Glas, Rahmen und Falze.|Streifenfrei sauber.|drop', 'Wintergärten|Innen und außen.|Mehr Licht.|sun', 'Schaufenster|Regelmäßig für Geschäfte.|Ein guter erster Eindruck.|star', 'Solaranlagen|Reinigung von Modulen.|Volle Leistung.|bolt']),
    t('hausmeisterservice', 'Hausmeisterservice', ['hausmeisterservice', 'hausmeister', 'objektbetreuung', 'winterdienst', 'gartenpflege hausmeister'], 'Ihr Objekt in guten Händen.', 'Hausmeisterdienste, Grünpflege und Winterdienst.',
      ['Objektbetreuung|Kontrollgänge und Kleinreparaturen.|Probleme früh erkannt.|key', 'Grünpflege|Rasen, Hecken und Beete.|Gepflegte Außenanlagen.|leaf', 'Winterdienst|Räumen und Streuen nach Plan.|Sicher im Winter.|shield', 'Mülltonnenservice|Bereitstellung und Reinigung.|Ordnung am Haus.|truck']),
    t('haushaltshilfe', 'Haushaltshilfe', ['haushaltshilfe', 'putzhilfe', 'putzfrau', 'haushaltsservice', 'reinigungskraft privat', 'haushaltsnahe dienstleistung'], 'Mehr Zeit für Wichtiges.', 'Regelmäßige Hilfe im Haushalt – zuverlässig und diskret.',
      ['Wohnungsreinigung|Regelmäßig oder nach Bedarf.|Ein sauberes Zuhause.|home', 'Wäsche & Bügeln|Waschen, Bügeln und Falten.|Weniger Hausarbeit.|drop', 'Einkäufe|Besorgungen für den Alltag.|Wege gespart.|cart', 'Steuervorteil|Haushaltsnahe Dienstleistungen steuerlich geltend machen.|Rechnung mit Ausweis.|book']),
    t('schaedlingsbekaempfung', 'Schädlingsbekämpfung', ['schaedlingsbekaempfung', 'kammerjaeger', 'wespennest', 'mausbekaempfung', 'bettwanzen'], 'Schnell wieder schädlingsfrei.', 'Bekämpfung und Vorbeugung für Haushalte und Betriebe.',
      ['Insekten|Wespen, Schaben, Bettwanzen und mehr.|Schnell Ruhe.|shield', 'Nager|Mäuse und Ratten fachgerecht bekämpft.|Ein sicheres Zuhause.|home', 'Vorbeugung|Monitoring für Lebensmittelbetriebe.|Hygienevorgaben erfüllt.|book', 'Tauben|Abwehrsysteme für Gebäude.|Saubere Fassaden.|gear']),
    t('schluesseldienst', 'Schlüsseldienst', ['schluesseldienst', 'tueroeffnung', 'schlosser notdienst', 'sicherheitstechnik', 'schluessel'], 'Wieder rein, sicher drin.', 'Türöffnung, Schließanlagen und Einbruchschutz.',
      ['Türöffnung|Möglichst beschädigungsfrei.|Schnell wieder zuhause.|key', 'Schließanlagen|Planung und Einbau.|Zugang im Griff.|shield', 'Einbruchschutz|Beratung und Nachrüstung.|Sicher wohnen.|home', 'Schlüssel|Nachschlüssel und Zylinderwechsel.|Schnell erledigt.|gear'])
  ]);

/* Landwirtschaft → organic: Hof, Feld, Natur – erdige Farben. Hofläden mit Verkaufsfokus liegen bei Lebensmittel, hier geht es um Betrieb & Dienstleistung. */
c('landwirtschaft', 'Landwirtschaft', 'organic', 'Höfe, Lohnunternehmen, Imkereien und Forstbetriebe.',
  [P('Acker & Korn', '#7A5A1A', '#17140D', '#F8F6EE'), P('Weidegrün', '#3B6B24', '#131A0F', '#F5F8EF'), P('Scheunenrot', '#9B2F22', '#1A1210', '#FAF5F0')],
  { ribbon: 'Aktuelles vom Hof – schauen Sie vorbei.', about: { eyebrow: 'Unser Hof', title: 'Mit der Natur arbeiten.', text: 'Wir bewirtschaften unseren Betrieb mit Sorgfalt und Blick auf kommende Generationen. Transparenz über unsere Arbeit ist uns wichtig.' },
    servicesTitle: 'Was wir tun.', highlight: { enabled: true, eyebrow: 'Einblick', title: 'Besuchen Sie uns.', text: 'Nach Absprache zeigen wir Ihnen gerne unseren Betrieb.', bullets: ['Hofführungen', 'Regionale Produkte', 'Saisonale Angebote', 'Familienbetrieb'] },
    process: { title: 'So arbeiten wir mit Ihnen.', intro: 'Unkompliziert und regional.', steps: ['Anfrage', 'Abstimmung', 'Ausführung', 'Abrechnung'] }, team: { title: 'Die Familie.', text: 'Ein Familienbetrieb, der mit Sorgfalt arbeitet.' } },
  [
    t('bauernhof', 'Landwirtschaftlicher Betrieb', ['bauernhof', 'landwirt', 'landwirtschaft', 'hof', 'milchviehbetrieb', 'ackerbau'], 'Vom Feld in die Region.', 'Ackerbau, Tierhaltung und regionale Erzeugnisse.',
      ['Ackerbau|Getreide, Raps und Kartoffeln.|Regionale Erzeugung.|leaf', 'Tierhaltung|Mit Blick auf das Tierwohl.|Verantwortung im Stall.|home', 'Direktvermarktung|Produkte direkt vom Hof.|Kurze Wege.|cart', 'Hofbesuche|Führungen für Gruppen und Schulen.|Landwirtschaft verstehen.|users']),
    t('lohnunternehmen', 'Lohnunternehmen', ['lohnunternehmen', 'lohnunternehmer', 'agrardienstleister', 'erntedienst', 'maschinenring'], 'Technik, wenn es darauf ankommt.', 'Agrardienstleistungen mit moderner Technik.',
      ['Ernte|Mähdrusch und Häckseln mit eigener Technik.|Zur rechten Zeit.|truck', 'Bodenbearbeitung|Pflügen, Grubbern und Säen.|Gute Grundlage.|gear', 'Gülle & Dünger|Ausbringung nach Vorgaben.|Bedarfsgerecht.|drop', 'Erdarbeiten|Bagger- und Transportarbeiten.|Alles aus einer Hand.|hammer']),
    t('imkerei', 'Imkerei', ['imkerei', 'imker', 'honig', 'bienen', 'honigverkauf'], 'Honig aus der Region.', 'Honig, Bienenwachs und Wissen rund um die Biene.',
      ['Honigsorten|Frühtracht, Sommertracht und Waldhonig.|Echter Geschmack.|drop', 'Bienenwachs|Kerzen und Pflegeprodukte.|Natürlich.|flame', 'Patenschaften|Ein Bienenvolk unterstützen.|Für die Natur.|heart', 'Kurse|Einstieg in die Imkerei.|Selbst imkern.|book']),
    t('forst', 'Forstbetrieb & Brennholz', ['forstbetrieb', 'forst', 'brennholz', 'holzhandel', 'kaminholz', 'forstwirtschaft'], 'Holz aus nachhaltiger Forstwirtschaft.', 'Forstarbeiten, Brennholz und Holzhandel.',
      ['Brennholz|Trocken und ofenfertig.|Warm durch den Winter.|flame', 'Forstarbeiten|Durchforstung und Pflege.|Gesunder Wald.|leaf', 'Lieferung|Brennholz bis vor die Tür.|Bequem geliefert.|truck', 'Holzverkauf|Stamm- und Industrieholz.|Rohstoff aus der Region.|chart']),
    t('biohof', 'Biohof & Gemüseabo', ['biohof', 'gemuesekiste', 'solawi', 'oekohof', 'gemueseabo', 'bio landwirtschaft'], 'Bio aus der Nachbarschaft.', 'Ökologisch erzeugtes Gemüse im Abo und ab Hof.',
      ['Gemüsekiste|Wöchentlich frisch geliefert.|Saisonal genießen.|leaf', 'Solidarische Landwirtschaft|Ernte teilen, Hof unterstützen.|Gemeinsam getragen.|users', 'Hofladen|Bio-Produkte vor Ort.|Einkaufen mit Herkunft.|cart', 'Mitmachtage|Säen, Ernten und Feiern.|Landwirtschaft erleben.|sun'])
  ]);

/* Allgemein & Dienstleistung → tech: Auffangkategorie mit neutraler, präziser Gestaltung (Cymation-Stil). */
c('allgemein', 'Allgemein & Dienstleistung', 'tech', 'Für Unternehmen und Selbstständige jeder Art.',
  [P('Graphit & Blau', '#0068D9', '#0B0B0C', '#F5F5F7'), P('Logo-Rot', '#E50000', '#0B0B0C', '#F5F5F7'), P('Petrol', '#0F6E7A', '#0E1718', '#F3F7F7')],
  { ribbon: 'Jetzt unverbindlich anfragen.', about: { eyebrow: 'Über uns', title: 'Verlässlich an Ihrer Seite.', text: 'Wir verbinden Erfahrung mit persönlichem Einsatz. Bei uns haben Sie feste Ansprechpartner und klare Absprachen.' },
    servicesTitle: 'Was wir für Sie tun.', highlight: { enabled: false, eyebrow: 'Unser Anspruch', title: 'Qualität, auf die Sie zählen können.', text: 'Wir arbeiten sorgfältig, transparent und termingerecht.', bullets: ['Feste Ansprechpartner', 'Transparente Angebote', 'Termintreue', 'Erfahrung'] },
    process: { title: 'Unser Vorgehen.', intro: 'So arbeiten wir mit Ihnen zusammen.', steps: PROC.service }, team: { title: 'Unser Team.', text: 'Erfahrene Fachleute, die sich Zeit für Sie nehmen.' } },
  [
    t('allgemein', 'Dienstleistung allgemein', ['dienstleister', 'dienstleistung', 'firma', 'unternehmen', 'selbststaendig', 'gewerbe'], 'Wir realisieren Ihre Ziele.', 'Persönlicher Service, klare Absprachen und verlässliche Ergebnisse.',
      ['Beratung|Wir hören zu und klären Ihren Bedarf.|Klarheit von Anfang an.|chat', 'Umsetzung|Sorgfältig und termingerecht.|Ergebnisse, die zählen.|gear', 'Betreuung|Auch nach dem Auftrag erreichbar.|Langfristig gut aufgehoben.|users', 'Qualität|Geprüfte Abläufe und Dokumentation.|Nachvollziehbar.|shield']),
    t('uebersetzung', 'Übersetzungsbüro', ['uebersetzung', 'uebersetzer', 'dolmetscher', 'uebersetzungsbuero', 'beglaubigte uebersetzung'], 'Verstanden in jeder Sprache.', 'Fachübersetzungen, beglaubigte Übersetzungen und Dolmetschen.',
      ['Fachübersetzung|Technik, Recht, Medizin und Marketing.|Fachlich korrekt.|globe', 'Beglaubigte Übersetzung|Urkunden und Zeugnisse.|Amtlich anerkannt.|book', 'Dolmetschen|Konferenz-, Verhandlungs- und Begleitdolmetschen.|Gesprochen verstanden.|chat', 'Lektorat|Prüfung und Verbesserung von Texten.|Fehlerfrei.|spark']),
    t('personalvermittlung', 'Personalvermittlung', ['personalvermittlung', 'personalberatung', 'headhunter', 'zeitarbeit', 'recruiting'], 'Die richtigen Menschen finden.', 'Personalvermittlung und Recruiting für Unternehmen und Bewerber.',
      ['Für Unternehmen|Suche und Vorauswahl passender Fachkräfte.|Stellen schneller besetzt.|users', 'Für Bewerber|Vermittlung in passende Positionen.|Der nächste Karriereschritt.|star', 'Arbeitnehmerüberlassung|Flexible Unterstützung bei Engpässen.|Spitzen abfedern.|calendar', 'Beratung|Stellenprofile und Auswahlprozesse.|Besser entscheiden.|chat']),
    t('sicherheitsdienst', 'Sicherheitsdienst', ['sicherheitsdienst', 'security', 'objektschutz', 'wachdienst', 'veranstaltungsschutz'], 'Sicherheit, die man spürt.', 'Objektschutz, Veranstaltungsschutz und Revierdienst.',
      ['Objektschutz|Bewachung von Gebäuden und Baustellen.|Werte geschützt.|shield', 'Veranstaltungen|Einlass und Ordnungsdienst.|Sicher feiern.|users', 'Revierdienst|Kontrollfahrten nach Plan.|Präsenz zeigen.|car', 'Empfangsdienst|Pförtner und Empfang.|Professioneller Eindruck.|key']),
    t('coworking', 'Coworking & Büroservice', ['coworking', 'buerogemeinschaft', 'bueroservice', 'virtuelles buero', 'sekretariatsservice'], 'Arbeiten, wo es passt.', 'Arbeitsplätze, Besprechungsräume und Büroservice.',
      ['Arbeitsplätze|Flexibel tage- oder monatsweise.|Arbeiten in Gemeinschaft.|users', 'Besprechungsräume|Stundenweise mit Technik.|Professionelle Meetings.|calendar', 'Geschäftsadresse|Post- und Annahmeservice.|Seriöse Adresse.|home', 'Telefonservice|Anrufannahme in Ihrem Namen.|Immer erreichbar.|phone'])
  ]);

/* ------------------------------------------------- Themen-Anpassungen (QA)
 * Wo die Kategorie-Starttexte für ein Thema fachlich nicht passen (z. B. Werkstatt-Texte bei der Fahrschule,
 * „Versichertenkarte“ bei der Apotheke), überschreiben diese Einträge ribbon / about / highlight / process / team.
 */
const A = (eyebrow, title, text) => ({ eyebrow, title, text });
const H = (eyebrow, title, text, bullets) => ({ enabled: true, eyebrow, title, text, bullets });
const PR = (title, intro, steps) => ({ title, intro, steps });
const TM = (title, text) => ({ title, text });
const OVERRIDES = {
  /* Gesundheit */
  apotheke: { ribbon: 'Vorbestellungen nehmen wir gerne telefonisch entgegen.', about: A('Unsere Apotheke', 'Zeit für Ihre Fragen.', 'Wir beraten Sie verständlich zu Arzneimitteln, Einnahme und Wechselwirkungen – persönlich und vertraulich.'),
    highlight: H('Service', 'Schnell versorgt.', 'Senden Sie uns Ihr Rezept vorab – wir legen Ihre Arzneimittel zur Abholung bereit oder liefern nach Absprache.', ['Vorbestellung', 'Botendienst nach Absprache', 'Barrierearmer Zugang', 'Persönliche Beratung']),
    process: PR('So bestellen Sie vor.', 'In wenigen Schritten zu Ihren Arzneimitteln.', ['Rezept senden oder anrufen', 'Rückmeldung von uns', 'Abholen oder liefern lassen']),
    team: TM('Unser Apothekenteam.', 'Apothekerinnen, Apotheker und pharmazeutische Fachkräfte, die sich Zeit für Sie nehmen.') },
  heilpraktiker: { highlight: H('Praxisinformationen', 'Gut vorbereitet zum Termin.', 'Bitte bringen Sie vorhandene Befunde und eine Liste Ihrer Medikamente mit. Die Kosten tragen Sie in der Regel selbst; manche private Zusatzversicherungen erstatten anteilig.', ['Termine nach Vereinbarung', 'Ausführliches Erstgespräch', 'Privat und Selbstzahler', 'Barrierearmer Zugang']) },
  psychotherapie: { highlight: H('Praxisinformationen', 'Der erste Schritt.', 'Ein erstes Gespräch findet in der psychotherapeutischen Sprechstunde statt. Bitte bringen Sie Ihre Versichertenkarte mit.', ['Termine nach Vereinbarung', 'Vertraulicher Rahmen', 'Informationen zur Kostenübernahme', 'Barrierearmer Zugang']) },
  /* Auto & Mobilität */
  fahrschule: { ribbon: 'Neue Theoriekurse starten regelmäßig – jetzt anmelden.', about: A('Über uns', 'Gut vorbereitet auf die Straße.', 'Wir begleiten Sie geduldig von der ersten Theoriestunde bis zur Prüfung – mit verständlichen Erklärungen und Fahrstunden in Ihrem Tempo.'),
    highlight: H('Transparenz', 'Klare Kosten von Anfang an.', 'Vor der Anmeldung erhalten Sie eine Übersicht über Grundbetrag, Fahrstunden und Prüfungsgebühren.', ['Persönliche Beratung', 'Theorie mit Lern-App', 'Flexible Fahrstunden', 'Prüfungsvorbereitung']),
    process: PR('Ihr Weg zum Führerschein.', 'Schritt für Schritt zur Prüfung.', ['Anmeldung', 'Sehtest & Erste Hilfe', 'Theorieunterricht', 'Fahrstunden', 'Prüfung']),
    team: TM('Unsere Fahrlehrer.', 'Fahrlehrerinnen und Fahrlehrer, die sicheres Fahren ruhig und verständlich vermitteln.') },
  autohaus: { ribbon: 'Probefahrt vereinbaren – wir beraten Sie gerne.', about: A('Über uns', 'Ihr nächstes Auto in guten Händen.', 'Wir beraten Sie ehrlich zu Fahrzeugen, Inzahlungnahme und Finanzierung – ohne Druck und mit klaren Angaben zu jedem Fahrzeug.'),
    highlight: H('Transparenz', 'Wissen, was Sie kaufen.', 'Zu jedem Fahrzeug erhalten Sie die bekannte Historie und eine verständliche Übersicht aller Kosten.', ['Probefahrt nach Absprache', 'Inzahlungnahme', 'Finanzierungsvermittlung', 'Zulassungsservice']),
    process: PR('So einfach geht’s.', 'Vom ersten Blick bis zur Übergabe.', ['Fahrzeug aussuchen', 'Probefahrt', 'Angebot', 'Zulassung', 'Übergabe']),
    team: TM('Ihre Ansprechpartner.', 'Verkaufsberater und Kfz-Fachleute, die Ihre Fragen ehrlich beantworten.') },
  abschleppdienst: { ribbon: 'Panne oder Unfall? Rufen Sie uns an.', about: A('Über uns', 'Wir holen Sie ab.', 'Bei Panne oder Unfall helfen wir vor Ort oder bringen Ihr Fahrzeug sicher in die Werkstatt Ihrer Wahl.'),
    highlight: H('Transparenz', 'Klare Absprachen.', 'Wir nennen Ihnen vorab die voraussichtlichen Kosten und den Zielort Ihres Fahrzeugs.', ['Pannenhilfe vor Ort', 'Abschleppen', 'Überführungen', 'Fahrzeugtransporte']),
    process: PR('So helfen wir.', 'Im Ernstfall zählt ein klarer Ablauf.', ['Anrufen', 'Standort durchgeben', 'Hilfe vor Ort', 'Abschleppen oder Weiterfahrt']),
    team: TM('Unsere Fahrer.', 'Erfahrene Fahrer mit passender Technik für Pannenhilfe und Abschleppen.') },
  autopflege: { about: A('Über uns', 'Ihr Fahrzeug in guten Händen.', 'Wir reinigen, polieren und versiegeln Ihr Fahrzeug sorgfältig – mit Verfahren, die Lack und Material schonen.'),
    highlight: H('Transparenz', 'Erst ansehen, dann polieren.', 'Wir begutachten Ihr Fahrzeug gemeinsam mit Ihnen und nennen Ihnen vorab den Preis.', ['Preis nach Begutachtung', 'Schonende Verfahren', 'Innen und außen', 'Termine nach Vereinbarung']),
    process: PR('So einfach geht’s.', 'Termin machen, abgeben, abholen.', ['Termin vereinbaren', 'Fahrzeugannahme', 'Begutachtung & Absprache', 'Aufbereitung', 'Abholung']),
    team: TM('Mit Liebe zum Detail.', 'Ein Team, das sorgfältig arbeitet und Fahrzeuge schonend behandelt.') },
  fahrradladen: { highlight: H('Transparenz', 'Erst fragen, dann schrauben.', 'Wir rufen Sie an, bevor zusätzliche Arbeiten anfallen. Keine Überraschungen bei der Abholung.', ['Kostenvoranschlag', 'Probefahrt', 'Dienstradleasing', 'Werkstatttermine nach Absprache']),
    team: TM('Unser Team.', 'Zweiradmechaniker und Berater, die selbst gerne fahren.') },
  /* Logistik */
  taxi: { about: A('Über uns', 'Gut ans Ziel.', 'Wir fahren Sie sicher und pünktlich – zum Arzt, zum Flughafen oder nach Hause. Mit ortskundigen Fahrern und gepflegten Fahrzeugen.'),
    highlight: H('Service', 'Fahrten planbar machen.', 'Feste Fahrten, Krankenfahrten und Transfers können Sie im Voraus bei uns buchen.', ['Vorbestellung', 'Krankenfahrten', 'Flughafentransfer', 'Feste Ansprechpartner']),
    process: PR('So buchen Sie.', 'Einfach anrufen oder schreiben.', ['Anrufen oder schreiben', 'Abholzeit bestätigen', 'Abholung', 'Ankunft']), team: TM('Unsere Fahrer.', 'Ortskundige Fahrerinnen und Fahrer, die gerne für Sie unterwegs sind.') },
  entruempelung: { about: A('Über uns', 'Wir schaffen Platz.', 'Wir räumen Wohnungen, Keller und Häuser – diskret, sorgfältig und mit fachgerechter Entsorgung.'),
    highlight: H('Transparenz', 'Ein Preis nach Besichtigung.', 'Wir sehen uns die Räume vor Ort an und nennen Ihnen danach einen verbindlichen Preis.', ['Besichtigung vor Ort', 'Fachgerechte Entsorgung', 'Wertanrechnung', 'Besenreine Übergabe']),
    process: PR('So läuft es ab.', 'Von der Anfrage bis zur Übergabe.', ['Anfrage', 'Besichtigung', 'Angebot', 'Räumung', 'Übergabe']) },
  'self-storage': { about: A('Über uns', 'Platz, der mitwächst.', 'Wir vermieten saubere, trockene Lagerräume in verschiedenen Größen – für Umzug, Renovierung oder Gewerbe.'),
    highlight: H('Flexibel', 'Mieten ohne lange Bindung.', 'Sie wählen die passende Größe und wechseln bei Bedarf in eine größere oder kleinere Einheit.', ['Verschiedene Größen', 'Monatlich kündbar', 'Eigenes Schloss', 'Umzugsbedarf vor Ort']),
    process: PR('So mieten Sie.', 'In wenigen Schritten zu Ihrem Lagerraum.', ['Anfrage', 'Größe wählen', 'Vertrag', 'Einlagern']), team: TM('Ihre Ansprechpartner.', 'Ein kleines Team, das Ihnen bei Fragen rund ums Lagern hilft.') },
  /* Gastronomie */
  catering: { highlight: H('Für Ihren Anlass', 'Wir kommen zu Ihnen.', 'Ob Familienfeier oder Firmenveranstaltung – wir stellen Speisen und Service nach Ihren Wünschen zusammen.', ['Individuelle Menüs', 'Vegetarische Auswahl', 'Geschirr und Equipment', 'Service-Personal']),
    process: PR('So planen wir.', 'Von der Anfrage bis zum Buffet.', ['Anfrage', 'Menü abstimmen', 'Angebot', 'Lieferung & Aufbau', 'Abholung']) },
  imbiss: { ribbon: 'Vorbestellung für Gruppen telefonisch möglich.', highlight: H('Für Ihre Feier', 'Den Foodtruck buchen.', 'Für Firmenfeiern, Feste und private Anlässe kommen wir mit dem Foodtruck zu Ihnen.', ['Vorbestellung', 'Mittagsangebot', 'Foodtruck buchen', 'Vegetarische Auswahl']),
    process: PR('So bestellen Sie vor.', 'Für Gruppen und Veranstaltungen.', ['Anrufen oder schreiben', 'Wunsch besprechen', 'Bestätigung', 'Abholen oder genießen']) },
  eiscafe: { ribbon: 'Eistorten auf Vorbestellung – rufen Sie uns an.', highlight: H('Für Ihre Feier', 'Eistorten auf Bestellung.', 'Für Geburtstage und Feste machen wir Ihre Eistorte nach Wunsch.', ['Eistorten', 'Vegane Sorten', 'Eis zum Mitnehmen', 'Gutscheine']),
    process: PR('So bestellen Sie.', 'Ihre Eistorte in wenigen Schritten.', ['Anrufen oder schreiben', 'Sorten wählen', 'Abholtermin', 'Abholen']) },
  /* Wellness */
  massage: { highlight: H('Auszeit', 'Zeit, die nur Ihnen gehört.', 'Wir nehmen uns Zeit für ein kurzes Vorgespräch und stimmen jede Massage auf Ihre Wünsche ab.', ['Vorgespräch', 'Ruhige Räume', 'Gutscheine', 'Termine nach Vereinbarung']),
    process: PR('So buchen Sie.', 'Einfach Termin vereinbaren.', ['Termin anfragen', 'Bestätigung', 'Vorgespräch', 'Ihre Massage']), team: TM('Unser Team.', 'Ausgebildete Masseurinnen und Masseure mit ruhiger Hand.') },
  'day-spa': { highlight: H('Auszeit', 'Ein Tag zum Durchatmen.', 'Sauna, Ruhebereiche und Anwendungen – kombinieren Sie Ihre Auszeit nach Wunsch.', ['Tageskarten', 'Spa-Pakete', 'Gutscheine', 'Ruhebereiche']),
    process: PR('So planen Sie Ihren Besuch.', 'Einfach und entspannt.', ['Anfragen', 'Paket wählen', 'Bestätigung', 'Ihre Auszeit']), team: TM('Unser Team.', 'Fachkräfte für Kosmetik, Massage und Wellness, die sich Zeit für Sie nehmen.') },
  ernaehrungsberatung: { highlight: H('Beratung', 'Alltagstauglich statt streng.', 'Gemeinsam entwickeln wir Schritte, die zu Ihrem Alltag passen. Ob Ihre Krankenkasse einen Teil der Kosten übernimmt, klären wir vorab mit Ihnen.', ['Einzelberatung', 'Kurse', 'Firmenangebote', 'Infos zum Kostenzuschuss']),
    process: PR('So starten Sie.', 'Schritt für Schritt zu Ihrem Plan.', ['Erstgespräch', 'Ziele klären', 'Plan erstellen', 'Begleitung']), team: TM('Ihre Beraterin.', 'Qualifizierte Ernährungsfachkraft mit Blick für den Alltag.') },
  /* Recht */
  notar: { about: A('Das Notariat', 'Unabhängig. Sorgfältig. Verständlich.', 'Als Notar sind wir zur Unparteilichkeit verpflichtet. Wir bereiten Ihre Urkunden sorgfältig vor und erläutern Ihnen alle Inhalte verständlich vor der Beurkundung.'),
    highlight: H('Ablauf', 'Gut vorbereitet zur Beurkundung.', 'Sie erhalten den Entwurf vorab zur Durchsicht. Die Kosten richten sich nach dem Gerichts- und Notarkostengesetz (GNotKG).', ['Entwurf vorab', 'Verständliche Erläuterung', 'Kosten nach GNotKG', 'Termine nach Vereinbarung']),
    process: PR('So läuft es ab.', 'Vom ersten Kontakt bis zum Vollzug.', ['Anfrage', 'Unterlagen', 'Entwurf', 'Beurkundung', 'Vollzug']) },
  mediator: { about: A('Mediation', 'Neutral. Vertraulich. Lösungsorientiert.', 'Als Mediator begleiten wir Sie allparteilich durch Ihren Konflikt. Die Lösung erarbeiten Sie selbst – wir sorgen für einen fairen und strukturierten Rahmen.'),
    highlight: H('Transparenz', 'Kosten, die Sie kennen.', 'Vor Beginn vereinbaren wir das Honorar und den Rahmen der Mediation.', ['Vorgespräch', 'Vertraulichkeit', 'Allparteilichkeit', 'Termine auch per Video']),
    process: PR('So läuft eine Mediation.', 'Strukturiert und in Ihrem Tempo.', ['Vorgespräch', 'Themen sammeln', 'Interessen klären', 'Lösungen entwickeln', 'Vereinbarung']) },
  /* Finanzen */
  baufinanzierung: { about: A('Über uns', 'Finanzierung, die zu Ihnen passt.', 'Wir vergleichen Angebote verschiedener Banken und erklären Ihnen Zinsbindung, Tilgung und Fördermittel verständlich. Sie entscheiden in Ruhe.'),
    highlight: H('Beratung', 'Beratung, die Sie verstehen.', 'Wir rechnen Ihr Budget gemeinsam mit Ihnen durch und dokumentieren unsere Empfehlung nachvollziehbar.', ['Budgetberatung', 'Bankenvergleich', 'Fördermittel', 'Termine auch per Video']),
    process: PR('So beraten wir.', 'Vom Erstgespräch bis zur Auszahlung.', ['Erstgespräch', 'Budget & Unterlagen', 'Angebotsvergleich', 'Entscheidung', 'Auszahlung']) },
  unternehmensberatung: { ribbon: 'Erstgespräch vereinbaren – auch per Video.', about: A('Über uns', 'Klarheit für Ihre Entscheidungen.', 'Wir unterstützen mittelständische Unternehmen bei Strategie, Organisation und Nachfolge – praxisnah und mit Blick auf die Umsetzung.'),
    highlight: H('Arbeitsweise', 'Beratung mit Umsetzung.', 'Wir erarbeiten Empfehlungen gemeinsam mit Ihrem Team und begleiten die Umsetzung, bis sie wirkt.', ['Erstgespräch', 'Analyse vor Ort', 'Workshops', 'Begleitung der Umsetzung']),
    process: PR('So arbeiten wir.', 'Strukturiert vom ersten Gespräch an.', ['Erstgespräch', 'Analyse', 'Empfehlung', 'Umsetzung', 'Begleitung']), team: TM('Ihre Berater.', 'Beraterinnen und Berater mit Erfahrung aus der Praxis mittelständischer Unternehmen.') },
  /* Immobilien */
  hausverwaltung: { ribbon: 'Neue Verwaltungsobjekte willkommen – sprechen Sie uns an.', highlight: H('Verwaltung', 'Klare Kommunikation.', 'Eigentümer, Mieter und Beiräte erhalten feste Ansprechpartner und nachvollziehbare Abrechnungen.', ['Feste Ansprechpartner', 'Transparente Abrechnungen', 'Technische Betreuung', 'Eigentümerversammlungen']),
    process: PR('So übernehmen wir.', 'Ein geordneter Verwalterwechsel.', ['Kontakt', 'Objektbesichtigung', 'Angebot', 'Übergabe der Unterlagen', 'Laufende Verwaltung']) },
  gutachter: { ribbon: 'Gutachten und Kaufbegleitung – jetzt anfragen.', highlight: H('Arbeitsweise', 'Nachvollziehbar begründet.', 'Unsere Gutachten beruhen auf einer Ortsbesichtigung und einer nachvollziehbaren Methodik.', ['Ortsbesichtigung', 'Verkehrswertgutachten', 'Bauschadensanalyse', 'Kaufbegleitung']),
    process: PR('So gehen wir vor.', 'Vom Auftrag bis zum Gutachten.', ['Anfrage', 'Auftrag & Unterlagen', 'Ortsbesichtigung', 'Auswertung', 'Gutachten']) },
  bautraeger: { ribbon: 'Aktuelle Projekte – fordern Sie unser Exposé an.', highlight: H('Für Käufer', 'Schlüsselfertig einziehen.', 'Von der Planung bis zur Übergabe haben Sie einen festen Ansprechpartner und eine klare Bau- und Ausstattungsbeschreibung.', ['Feste Ansprechpartner', 'Baubeschreibung', 'Bemusterung', 'Übergabe mit Protokoll']),
    process: PR('Ihr Weg ins neue Zuhause.', 'Vom Exposé bis zur Schlüsselübergabe.', ['Exposé', 'Beratung', 'Reservierung', 'Notartermin', 'Bau & Übergabe']) },
  /* Bestattung */
  trauerredner: { highlight: H('Vorgespräch', 'Worte, die passen.', 'Im persönlichen Gespräch erfahren wir, was den Menschen ausgemacht hat – daraus entsteht Ihre Rede.', ['Persönliches Vorgespräch', 'Entwurf zur Abstimmung', 'Musik und Ablauf', 'Trauerbegleitung']),
    process: PR('So entsteht Ihre Rede.', 'Behutsam und in Ihrem Tempo.', ['Anrufen', 'Persönliches Gespräch', 'Rede schreiben', 'Abstimmung', 'Trauerfeier']), team: TM('Über mich.', 'Freie Trauerrednerin bzw. Trauerredner mit Erfahrung in Begleitung und Gespräch.') },
  tierbestattung: { about: A('Über uns', 'In Würde Abschied nehmen.', 'Wir begleiten Sie beim Abschied von Ihrem Tier mit Ruhe und Respekt. Gemeinsam finden wir einen Abschied, der zu Ihnen und Ihrem Tier passt.'),
    highlight: H('Abschied', 'Zeit für den Abschied.', 'Sie entscheiden, wie Sie Abschied nehmen möchten – wir erklären Ihnen alle Möglichkeiten in Ruhe.', ['Abholung', 'Einzeleinäscherung', 'Urnen und Andenken', 'Abschiedsraum']),
    process: PR('Im Ernstfall.', 'Was jetzt zu tun ist.', ['Uns anrufen', 'Abholung', 'Abschied gestalten', 'Rückgabe der Urne']), team: TM('Unser Team.', 'Menschen, die Tiere lieben und Sie einfühlsam begleiten.') },
  steinmetz: { highlight: H('Beratung', 'Ein Stein, der erzählt.', 'Wir beraten Sie zu Material, Form und Inschrift und beachten die Vorgaben Ihres Friedhofs.', ['Persönliche Beratung', 'Entwurf vorab', 'Friedhofsgenehmigung', 'Aufstellung']),
    process: PR('So entsteht Ihr Grabmal.', 'Von der Beratung bis zur Aufstellung.', ['Beratung', 'Entwurf', 'Genehmigung', 'Fertigung', 'Aufstellung']), team: TM('Unsere Werkstatt.', 'Steinmetze mit Gespür für Material und Gestaltung.') },
  friedhofsgaertnerei: { highlight: H('Grabpflege', 'Gepflegt durch das Jahr.', 'Mit einer Pflegevereinbarung kümmern wir uns regelmäßig um das Grab – auch wenn Sie nicht vor Ort sein können.', ['Regelmäßige Pflege', 'Saisonbepflanzung', 'Dauergrabpflege', 'Trauerfloristik']),
    process: PR('So kümmern wir uns.', 'Einfach und verlässlich.', ['Anrufen', 'Grab besichtigen', 'Pflege vereinbaren', 'Regelmäßige Pflege']), team: TM('Unser Team.', 'Gärtnerinnen und Gärtner, die mit Sorgfalt und Respekt arbeiten.') },
  /* Kreativ */
  grafikdesign: { ribbon: 'Freie Kapazitäten für neue Projekte.', about: A('Über mich', 'Gestaltung mit Haltung.', 'Ich gestalte Logos, Drucksachen und Erscheinungsbilder für Menschen und Unternehmen, die erkennbar sein wollen. Jedes Projekt beginnt mit einem Gespräch über Ihre Idee.'), team: TM('Hinter den Entwürfen.', 'Ein kleines Studio mit eigener Handschrift.') },
  kuenstler: { ribbon: 'Aktuelle Ausstellungen und Atelierbesuche nach Vereinbarung.', about: A('Über mich', 'Kunst mit Haltung.', 'In meinen Arbeiten beschäftige ich mich mit Farbe, Form und Material. Gerne zeige ich Ihnen meine Werke im Atelier.'),
    highlight: H('Auftragsarbeiten', 'Ein Werk für Ihren Raum.', 'Wir besprechen Idee, Format und Rahmen – so entsteht ein Unikat, das zu Ihnen passt.', ['Atelierbesuch', 'Auftragsarbeiten', 'Kurse und Workshops', 'Ausstellungen']),
    process: PR('So entsteht Ihr Werk.', 'Von der Idee bis zur Übergabe.', ['Gespräch', 'Idee', 'Skizze', 'Umsetzung', 'Übergabe']), team: TM('Das Atelier.', 'Ein Raum für Arbeit, Austausch und Kurse.') },
  druckerei: { ribbon: 'Druckdaten senden – wir melden uns mit einem Angebot.', about: A('Über uns', 'Gedruckt mit Sorgfalt.', 'Wir drucken Geschäftsdrucksachen, Plakate und Textilien in kleinen und großen Auflagen – mit Datencheck und persönlicher Beratung.'),
    highlight: H('Service', 'Sicher zum Druck.', 'Vor dem Druck prüfen wir Ihre Daten und stimmen Papier, Format und Termin mit Ihnen ab.', ['Datencheck', 'Papierberatung', 'Kleine und große Auflagen', 'Feste Liefertermine']),
    process: PR('So entsteht Ihr Druck.', 'Von der Anfrage bis zur Lieferung.', ['Anfrage', 'Angebot', 'Datencheck', 'Druck', 'Lieferung']), team: TM('Unser Team.', 'Medientechnologen und Gestalter mit Blick fürs Detail.') },
  /* Architektur & Interior */
  raumausstatter: { highlight: H('Beratung', 'Qualität im Detail.', 'Wir beraten Sie bei Ihnen zuhause zu Stoffen, Farben und Materialien und bringen Muster mit.', ['Beratung vor Ort', 'Stoff- und Materialmuster', 'Aufmaß', 'Montage']),
    process: PR('So gestalten wir Ihren Raum.', 'Von der Beratung bis zur Montage.', ['Beratung', 'Aufmaß', 'Angebot', 'Fertigung', 'Montage']), team: TM('Unsere Werkstatt.', 'Raumausstatterinnen und Raumausstatter mit Gespür für Stoffe und Farben.') },
  kuechenstudio: { highlight: H('Planung', 'Ihre Küche, genau geplant.', 'Wir planen Ihre Küche nach Aufmaß und zeigen Ihnen alle Details vorab in der Planung.', ['Aufmaß vor Ort', 'Planung', 'Geräteberatung', 'Montage']),
    process: PR('Ihr Weg zur neuen Küche.', 'Von der ersten Idee bis zur Montage.', ['Beratung', 'Aufmaß', 'Planung & Angebot', 'Lieferung', 'Montage']), team: TM('Unser Team.', 'Küchenplaner und Monteure, die ihr Handwerk verstehen.') },
  /* Kinder & Familie */
  hebamme: { highlight: H('Für werdende Eltern', 'Gut informiert von Anfang an.', 'Melden Sie sich am besten früh in der Schwangerschaft – dann können wir die Betreuung gut planen.', ['Kennenlerngespräch', 'Vorsorge', 'Kurse', 'Wochenbettbetreuung']),
    process: PR('So kommen Sie zu uns.', 'Früh anfragen lohnt sich.', ['Kontakt', 'Kennenlernen', 'Betreuung planen', 'Begleitung']), team: TM('Über uns.', 'Hebammen mit Ruhe, Erfahrung und offenem Ohr.') },
  babyschwimmen: { highlight: H('Für Eltern', 'Gemeinsam entdecken.', 'In kleinen Gruppen erleben Eltern und Kinder Wasser, Musik und Bewegung.', ['Kleine Gruppen', 'Eltern-Kind-Kurse', 'Schwimmkurse', 'Gutscheine']),
    process: PR('So melden Sie an.', 'In wenigen Schritten zum Kurs.', ['Kurs wählen', 'Anmelden', 'Bestätigung', 'Los geht’s']), team: TM('Unser Team.', 'Kursleiterinnen und Kursleiter mit Erfahrung in der Arbeit mit Familien.') },
  familienberatung: { highlight: H('Vertraulich', 'Ein offenes Ohr.', 'Unsere Beratung ist vertraulich. Wir nehmen uns Zeit für Ihre Fragen und suchen gemeinsam nach Wegen.', ['Vertraulichkeit', 'Einzel- und Paargespräche', 'Elternkurse', 'Termine nach Vereinbarung']),
    process: PR('So kommen Sie zu uns.', 'Der erste Schritt ist ein Anruf.', ['Kontakt', 'Erstgespräch', 'Beratung', 'Begleitung']), team: TM('Unser Team.', 'Beraterinnen und Berater mit pädagogischer und psychologischer Ausbildung.') },
  /* Vereine */
  kirchengemeinde: { ribbon: 'Herzlich willkommen – feiern Sie mit uns.', process: PR('So finden Sie zu uns.', 'Einfach vorbeikommen.', ['Gottesdienst besuchen', 'Kennenlernen', 'Gruppe finden', 'Mitmachen']), team: TM('Unser Team.', 'Haupt- und Ehrenamtliche, die Gemeinde mit Leben füllen.') },
  /* Musik & Kultur */
  tonstudio: { ribbon: 'Studiotermine jetzt anfragen.', highlight: H('Produktion', 'Gut vorbereitet ins Studio.', 'Wir besprechen Ihr Projekt vorab – so nutzen Sie Ihre Studiozeit optimal.', ['Vorgespräch', 'Recording', 'Mixing & Mastering', 'Podcast-Produktion']),
    process: PR('So buchen Sie.', 'In wenigen Schritten zur Aufnahme.', ['Anfrage', 'Vorgespräch', 'Angebot', 'Aufnahme', 'Übergabe']) },
  theater: { ribbon: 'Aktueller Spielplan – Karten reservieren.', about: A('Über uns', 'Bühne für alle.', 'Wir bringen Theater, Konzerte und Kleinkunst auf die Bühne – getragen von Menschen, die Kultur in der Region lebendig halten.'),
    highlight: H('Karten', 'Platz sichern.', 'Reservieren Sie Ihre Karten telefonisch oder per E-Mail – oder kommen Sie an die Abendkasse.', ['Reservierung', 'Abendkasse', 'Gruppenpreise auf Anfrage', 'Gutscheine']),
    process: PR('So kommen Sie zu Karten.', 'Einfach reservieren.', ['Stück wählen', 'Reservieren', 'Bestätigung', 'Vorstellung']), team: TM('Hinter der Bühne.', 'Ensemble, Technik und Ehrenamtliche mit Leidenschaft fürs Theater.') },
  kulturveranstalter: { ribbon: 'Aktuelle Termine – jetzt Tickets sichern.', highlight: H('Tickets', 'Dabei sein.', 'Alle Termine und Tickets finden Sie bei uns – für Firmenevents erstellen wir ein individuelles Angebot.', ['Aktuelle Termine', 'Tickets', 'Firmenevents', 'Gutscheine']),
    process: PR('So sind Sie dabei.', 'In wenigen Schritten zum Ticket.', ['Termin wählen', 'Tickets anfragen', 'Bestätigung', 'Veranstaltung']) },
  /* Tourismus */
  ferienwohnung: { about: A('Über uns', 'Ankommen und wohlfühlen.', 'Wir sind Gastgeber aus Überzeugung. Gut ausgestattete Wohnungen und Tipps für die Umgebung gehören für uns dazu.'),
    highlight: H('Direkt buchen', 'Persönlich statt Portal.', 'Wenn Sie direkt bei uns anfragen, beraten wir Sie persönlich zu Wohnungen und Verfügbarkeit.', ['Persönliche Beratung', 'Flexible Anreise nach Absprache', 'Tipps für die Region', 'Familienfreundlich']) },
  camping: { about: A('Über uns', 'Draußen ankommen.', 'Wir sind Gastgeber aus Überzeugung. Gepflegte Plätze, saubere Sanitäranlagen und Tipps für die Umgebung gehören für uns dazu.'),
    highlight: H('Direkt buchen', 'Persönlich statt Portal.', 'Wenn Sie direkt bei uns anfragen, beraten wir Sie persönlich zu Stellplätzen, Mietunterkünften und Verfügbarkeit.', ['Persönliche Beratung', 'Stellplätze', 'Mietunterkünfte', 'Familienfreundlich']) },
  reiseveranstalter: { about: A('Über uns', 'Reisen mit persönlicher Note.', 'Wir planen Reisen, Ausflüge und Führungen mit Sorgfalt – und sind während Ihrer Reise für Sie erreichbar.'),
    highlight: H('Beratung', 'Persönlich geplant.', 'Wir beraten Sie zu Zielen, Ablauf und Leistungen und stellen Ihre Reise nach Ihren Wünschen zusammen.', ['Persönliche Beratung', 'Gruppenreisen', 'Führungen', 'Individuelle Planung']),
    process: PR('So buchen Sie.', 'Von der Idee bis zur Reise.', ['Anfrage', 'Beratung', 'Angebot', 'Buchung', 'Reise']), team: TM('Unser Team.', 'Reiseprofis, die ihre Ziele kennen.') },
  freizeit: { about: A('Über uns', 'Ein Tag voller Erlebnisse.', 'Wir bieten Freizeitangebote für Familien, Gruppen und Firmen – mit Herz und guter Organisation.'),
    highlight: H('Für Gruppen', 'Gemeinsam erleben.', 'Für Gruppen, Geburtstage und Firmen stellen wir ein passendes Programm zusammen.', ['Gruppenangebote', 'Kindergeburtstage', 'Firmenevents', 'Gutscheine']),
    process: PR('So planen Sie Ihren Besuch.', 'Einfach anfragen.', ['Anfrage', 'Programm abstimmen', 'Bestätigung', 'Ihr Besuch']), team: TM('Unser Team.', 'Ein Team, das gerne Gastgeber ist.') },
  /* Tiere */
  hundeschule: { highlight: H('Training', 'Lernen ohne Druck.', 'Wir trainieren in kleinen Gruppen oder einzeln – angepasst an Ihren Hund und Ihren Alltag.', ['Kleine Gruppen', 'Einzelstunden', 'Welpenkurse', 'Sachkundevorbereitung']),
    process: PR('So starten Sie.', 'Der Weg in die Hundeschule.', ['Anfrage', 'Kennenlernen', 'Kurs wählen', 'Training']) },
  tierpension: { highlight: H('Vertrauen', 'Gut aufgehoben.', 'Vor dem ersten Aufenthalt lernen wir Ihr Tier kennen – so wissen wir, was es braucht.', ['Kennenlerntermin', 'Feste Bezugspersonen', 'Tagesbetreuung', 'Gassiservice']),
    process: PR('So buchen Sie.', 'Ein entspannter Start.', ['Anfrage', 'Kennenlernen', 'Buchung', 'Aufenthalt']) },
  reitstall: { highlight: H('Reiten', 'Sicher im Sattel.', 'Unterricht in kleinen Gruppen oder einzeln – angepasst an Alter und Erfahrung.', ['Reitunterricht', 'Pferdepension', 'Reiterferien', 'Ausritte']),
    process: PR('So starten Sie.', 'Der Weg aufs Pferd.', ['Anfrage', 'Kennenlernen', 'Probestunde', 'Unterricht']), team: TM('Unser Team.', 'Reitlehrerinnen, Reitlehrer und Pferdepfleger mit Erfahrung.') },
  /* Garten & Floristik */
  gaertnerei: { highlight: H('Beratung', 'Die richtige Pflanze am richtigen Ort.', 'Wir beraten Sie zu Standort, Pflege und Auswahl – aus eigener Anzucht und Erfahrung.', ['Eigene Anzucht', 'Fachberatung', 'Saisonware', 'Lieferung nach Absprache']),
    process: PR('So kommen Sie zu Ihren Pflanzen.', 'Vorbeikommen oder bestellen.', ['Vorbeikommen oder anrufen', 'Beratung', 'Auswahl', 'Mitnehmen oder liefern lassen']) },
  florist: { highlight: H('Für Ihren Anlass', 'Blumen mit Bedeutung.', 'Für Hochzeit, Geburtstag oder Trauerfall gestalten wir Sträuße und Gestecke nach Ihren Wünschen.', ['Sträuße auf Bestellung', 'Hochzeitsfloristik', 'Trauerfloristik', 'Lieferung nach Absprache']),
    process: PR('So bestellen Sie.', 'Einfach und persönlich.', ['Anrufen oder vorbeikommen', 'Wunsch besprechen', 'Abholung oder Lieferung']), team: TM('Unser Team.', 'Floristinnen und Floristen mit Gespür für Farben und Formen.') },
  /* Reinigung & Hausservice */
  schaedlingsbekaempfung: { ribbon: 'Schädlingsbefall? Rufen Sie uns an.', about: A('Über uns', 'Schnell. Gründlich. Diskret.', 'Wir bekämpfen Schädlinge fachgerecht und beraten Sie, wie ein neuer Befall vermieden werden kann – für Haushalte und Betriebe.'),
    process: PR('So helfen wir.', 'Vom Anruf bis zur Kontrolle.', ['Anruf', 'Begutachtung', 'Angebot', 'Bekämpfung', 'Nachkontrolle']), team: TM('Unser Team.', 'Geschulte Schädlingsbekämpfer, die diskret und sorgfältig arbeiten.') },
  schluesseldienst: { ribbon: 'Ausgesperrt? Rufen Sie uns an – Preis vorab am Telefon.', about: A('Über uns', 'Schnell. Fair. Vor Ort.', 'Wir öffnen Türen möglichst beschädigungsfrei, tauschen Schlösser und beraten Sie zum Einbruchschutz – mit Preisnennung vor Arbeitsbeginn.'),
    highlight: H('Transparenz', 'Preis vor Arbeitsbeginn.', 'Sie erfahren den Preis vor Beginn der Arbeiten. Erst danach legen wir los.', ['Preis vorab', 'Beschädigungsarme Öffnung', 'Schließanlagen', 'Einbruchschutz']),
    process: PR('So helfen wir.', 'Klare Schritte, auch im Notfall.', ['Anrufen', 'Preis erfahren', 'Termin vor Ort', 'Öffnung oder Einbau']), team: TM('Unser Team.', 'Fachleute für Schließtechnik und Sicherheit.') },
  /* Events */
  verleih: { about: A('Über uns', 'Alles für Ihr Fest.', 'Wir vermieten Zelte, Mobiliar, Deko und Fotoboxen – auf Wunsch mit Lieferung und Aufbau.'),
    highlight: H('Service', 'Liefern, aufbauen, abholen.', 'Auf Wunsch liefern wir alles zu Ihnen, bauen es auf und holen es nach dem Fest wieder ab.', ['Lieferung', 'Aufbau', 'Abholung', 'Beratung']),
    process: PR('So mieten Sie.', 'In wenigen Schritten zu Ihrem Fest.', ['Anfrage', 'Angebot', 'Bestätigung', 'Lieferung & Aufbau', 'Abholung']), team: TM('Unser Team.', 'Ein eingespieltes Team für Lieferung, Aufbau und Beratung.') },
  /* Landwirtschaft */
  imkerei: { process: PR('So kommen Sie zu unserem Honig.', 'Direkt vom Imker.', ['Anrufen oder schreiben', 'Sorte wählen', 'Abholen oder liefern lassen']) },
};

/* ------------------------------------------------------------- Expansion */
const categories = [];
const themes = [];
for (const cat of RAW) {
  categories.push({ id: cat.id, name: cat.name, family: cat.family, description: cat.description, palettes: cat.palettes, defaults: cat.defaults });
  for (const th of cat.themes) {
    const ov = OVERRIDES[th.id] || {};
    themes.push({
      id: th.id, name: th.name, category: cat.id, synonyms: th.synonyms,
      hero: Object.assign({ cta1: 'Jetzt anfragen', cta2: 'Leistungen ansehen' }, th.hero),
      services: th.services.map(s => { const [title, text, benefit, icon] = s.split('|'); return { title, text, benefit, icon }; }),
      ribbon: th.ribbon || ov.ribbon, about: th.about || ov.about, highlight: th.highlight || ov.highlight, process: th.process || ov.process, team: th.team || ov.team, palettes: th.palettes
    });
  }
}
const byTheme = Object.fromEntries(themes.map(x => [x.id, x]));
const byCat = Object.fromEntries(categories.map(x => [x.id, x]));

/* ---------------------------------------------------------- Suche */
function norm(s) {
  return String(s || '').toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[éèê]/g, 'e').replace(/[áàâ]/g, 'a')
    .replace(/[^a-z0-9]+/g, ' ').replace(/aerzt/g, 'arzt').trim();
}
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
// Wortstämme für Berufsbezeichnungen ("bäcker" → "baecker", "lehrerin" → "lehrer")
const stem = w => w.length < 5 ? w : w.replace(/(innen|in|ei|erei|ung|en|er|e|s)$/, '') || w;

const INDEX = themes.map(th => {
  const terms = [th.name, ...th.synonyms].map(norm);
  const tokens = new Set();
  terms.forEach(t => t.split(' ').forEach(w => { if (w.length > 2) { tokens.add(w); tokens.add(stem(w)); } }));
  return { th, terms, tokens: [...tokens] };
});

const CAT_KEYWORDS = {
  handwerk: ['bau', 'handwerk', 'renovier', 'sanier', 'meister', 'montage'], haustechnik: ['strom', 'energie', 'heiz', 'wasser', 'waerme'],
  auto: ['auto', 'kfz', 'fahrzeug', 'motorrad', 'pkw'], logistik: ['transport', 'liefer', 'versand', 'lager', 'fahrt'],
  gastro: ['essen', 'restaurant', 'kueche', 'gastro', 'speise', 'trinken'], lebensmittel: ['lebensmittel', 'laden', 'regional', 'hof', 'manufaktur'],
  handel: ['shop', 'geschaeft', 'handel', 'verkauf', 'store'], gesundheit: ['praxis', 'gesund', 'therap', 'medizin', 'arzt'],
  pflege: ['pflege', 'senior', 'betreu'], beauty: ['beauty', 'kosmetik', 'haar', 'studio', 'styling'], wellness: ['wellness', 'entspann', 'massage', 'achtsam'],
  sport: ['sport', 'fitness', 'training', 'trainer', 'kurs'], recht: ['recht', 'steuer', 'kanzlei', 'jur'], finanzen: ['finanz', 'versicher', 'geld', 'kredit', 'vorsorge'],
  immobilien: ['immobil', 'wohnung', 'haus', 'miete'], bestattung: ['trauer', 'bestatt', 'abschied', 'grab'], it: ['it', 'software', 'computer', 'digital', 'daten', 'app'],
  agentur: ['marketing', 'werbung', 'agentur', 'medien', 'design'], kreativ: ['foto', 'film', 'kunst', 'kreativ', 'video'], architektur: ['architekt', 'planung', 'raum', 'interior'],
  bildung: ['schule', 'lernen', 'kurs', 'coach', 'unterricht', 'seminar'], kinder: ['kind', 'baby', 'familie', 'eltern'], vereine: ['verein', 'ehrenamt', 'gemeinde', 'spende'],
  events: ['event', 'hochzeit', 'feier', 'fest'], musik: ['musik', 'band', 'konzert', 'kultur', 'buehne'], tourismus: ['urlaub', 'hotel', 'reise', 'ferien', 'unterkunft'],
  tiere: ['tier', 'hund', 'katze', 'pferd'], garten: ['garten', 'pflanz', 'blume', 'baum'], reinigung: ['reinig', 'putz', 'sauber', 'hausmeister'],
  landwirtschaft: ['landwirt', 'acker', 'bauer', 'forst', 'agrar']
};

function findTheme(query) {
  const q = norm(query);
  if (!q) return { theme: byTheme.allgemein, score: 0, suggestions: [] };
  const qTokens = q.split(' ').filter(w => w.length > 2);
  const qStems = qTokens.map(stem);
  const scored = INDEX.map(({ th, terms, tokens }) => {
    let s = 0;
    if (terms.includes(q)) s = 100;
    else if (q.length >= 3 && terms.some(t => t.startsWith(q) || q.startsWith(t))) s = 80 + 5 * Math.max(...terms.filter(t => t.startsWith(q) || q.startsWith(t)).map(t => Math.min(q.length, t.length) / Math.max(q.length, t.length)));
    else if (q.length >= 3 && terms.some(t => t.includes(q) || (t.length > 3 && q.includes(t)))) s = 75;
    else if (qTokens.length) {
      let hit = 0, near = 0;
      qTokens.forEach((w, i) => {
        if (tokens.includes(w) || tokens.includes(qStems[i])) hit++;
        else if (tokens.some(k => (k.length > 3 && (k.startsWith(qStems[i]) || qStems[i].startsWith(k))))) hit += 0.8;
        else if (w.length > 3 && tokens.some(k => k.length > 3 && lev(w, k) <= (w.length > 6 ? 2 : 1))) near++;
      });
      if (hit) s = 50 + 20 * hit / qTokens.length;
      else if (near) s = 40 + 10 * near / qTokens.length;
    }
    return { th, s };
  }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);

  if (scored.length) {
    const best = scored[0];
    const suggestions = scored.slice(1).filter(x => x.s >= 50 || x.s >= best.s - 15).slice(0, 5).map(x => ({ id: x.th.id, name: x.th.name, category: x.th.category }));
    return { theme: best.th, score: best.s, suggestions };
  }
  // Fallback: Kategorie über Stichworte
  for (const [catId, kws] of Object.entries(CAT_KEYWORDS)) {
    if (kws.some(k => q.includes(k))) {
      const first = themes.find(x => x.category === catId);
      const suggestions = themes.filter(x => x.category === catId).slice(1, 6).map(x => ({ id: x.id, name: x.name, category: x.category }));
      return { theme: first, score: 20, suggestions };
    }
  }
  return { theme: byTheme.allgemein, score: 0, suggestions: themes.filter(x => x.category === 'allgemein').slice(1, 6).map(x => ({ id: x.id, name: x.name, category: x.category })) };
}

/* ---------------------------------------------------------- buildConfig */
const isHex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------------------------------------------------------- Profil (Seiten-Check, NACHTRAG 2) */
const EMERGENCY_CATEGORIES = ['handwerk', 'haustechnik', 'auto', 'pflege', 'tiere'];
// Notdienst-typische Themen außerhalb dieser Kategorien (z. B. Schlüsseldienst in "Reinigung & Hausservice")
const EMERGENCY_THEMES = ['schluesseldienst', 'schaedlingsbekaempfung', 'abschleppdienst'];
const emergencyAllowed = themeId => {
  const th = byTheme[themeId];
  return !!th && (EMERGENCY_CATEGORIES.includes(th.category) || EMERGENCY_THEMES.includes(th.id));
};
const PROFILE_SPEC = {
  who: ['solo', 'team', 'verein'],
  staff: ['s2_5', 's6_15', 's16_50', 's50'],
  hiring: ['yes', 'no'],
  audience: ['b2c', 'b2b', 'both'],
  reach: ['vorort', 'mobil', 'online'],
  goal: ['call', 'booking', 'request', 'visit', 'order'],
  bookingTool: ['link', 'none'],
  offer: ['services', 'products', 'menu', 'courses'],
  prices: ['list', 'from', 'none'],
  trust: ['years', 'certs', 'reviews', 'references', 'partners'],
  photos: ['yes', 'no'],
  social: ['instagram', 'facebook', 'linkedin', 'youtube', 'tiktok', 'google'],
  emergency: ['yes', 'no'],
  languages: ['en', 'tr', 'pl', 'ru', 'ar', 'other']
};
const PROFILE_MULTI = ['reach', 'trust', 'social', 'languages'];

/**
 * validateProfile(obj, themeId?) → bereinigtes Profil (nur bekannte Schlüssel/Antwort-IDs) oder null.
 * Ja/Nein-Fragen akzeptieren auch true/false. Abhängige Antworten werden nur übernommen, wenn sie
 * zur Hauptantwort passen (staff nur bei team, bookingTool nur bei booking/order,
 * emergency nur bei passender Kategorie – falls themeId angegeben ist).
 */
function validateProfile(obj, themeId) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
  const out = {};
  for (const k of Object.keys(PROFILE_SPEC)) {
    let v = obj[k];
    const allowed = PROFILE_SPEC[k];
    if (PROFILE_MULTI.includes(k)) {
      if (typeof v === 'string') v = [v];
      if (!Array.isArray(v)) continue;
      const list = [];
      for (const x of v.slice(0, 20)) if (typeof x === 'string' && allowed.includes(x) && !list.includes(x)) list.push(x);
      if (list.length) out[k] = list;
    } else {
      if (v === true && allowed.includes('yes')) v = 'yes';
      if (v === false && allowed.includes('no')) v = 'no';
      if (typeof v === 'string' && allowed.includes(v)) out[k] = v;
    }
  }
  if (out.who !== 'team') delete out.staff;
  if (out.goal !== 'booking' && out.goal !== 'order') delete out.bookingTool;
  if (themeId && out.emergency && !emergencyAllowed(themeId)) delete out.emergency;
  return out;
}

const CTA_LABELS = {
  call: ['Jetzt anrufen', 'Anrufen'],
  booking: ['Termin buchen', 'Termin vereinbaren'],
  request: ['Anfrage senden', 'Angebot anfordern'],
  visit: ['So finden Sie uns', 'So finden Sie uns'],
  order: ['Jetzt bestellen', 'Jetzt bestellen']
};
const OFFER_TXT = {
  services: { eyebrow: 'Leistungen', cta2: 'Leistungen ansehen' },
  products: { eyebrow: 'Produkte', cta2: 'Produkte ansehen' },
  menu: { eyebrow: 'Unser Angebot', cta2: 'Speisekarte ansehen' },
  courses: { eyebrow: 'Angebot', cta2: 'Kursplan ansehen' }
};
const emptyMember = () => ({ name: '', role: '', photo: '', phone: '', email: '', vcard: false });

/* Bausteine passend zum Profil – nur Struktur und neutrale Platzhalter, keine erfundenen Fakten */
function applyProfile(cfg, pr, th, base) {
  const has = (k, v) => Array.isArray(pr[k]) ? pr[k].includes(v) : pr[k] === v;
  const svcNames = cfg.services.items.map(s => s.title);
  cfg.profile = pr;

  // Handlungsaufforderung (Ton nach Zielgruppe)
  const b2b = pr.audience === 'b2b';
  if (pr.goal) cfg.hero.cta1 = CTA_LABELS[pr.goal][b2b ? 1 : 0];
  else if (pr.audience === 'b2b') cfg.hero.cta1 = 'Angebot anfordern';
  else if (pr.audience === 'b2c') cfg.hero.cta1 = 'Termin vereinbaren';
  if (pr.goal === 'request' || pr.goal === 'booking') cfg.ribbon.linkText = cfg.hero.cta1;
  const off = OFFER_TXT[pr.offer];
  if (off) { cfg.services.eyebrow = off.eyebrow; if (pr.offer !== 'services') cfg.hero.cta2 = off.cta2; }

  // Wer steht dahinter?
  if (pr.who === 'solo') {
    cfg.team.enabled = false;
    cfg.about.eyebrow = 'Über mich';
    cfg.person = { enabled: true, name: '', role: '', text: '', photo: '' };
  } else if (pr.who === 'verein') {
    Object.assign(cfg.team, { enabled: true, eyebrow: 'Vorstand', title: 'Unser Vorstand.', text: '', members: [emptyMember(), emptyMember(), emptyMember()], moreCount: 0 });
  } else if (pr.who === 'team') {
    const n = pr.staff === 's6_15' ? 4 : 3;
    cfg.team.members = Array.from({ length: n }, emptyMember);
    cfg.team.moreCount = 0;
    if (pr.staff === 's16_50' || pr.staff === 's50') cfg.team.title = 'Ihre Ansprechpartner.';
  }

  // Jobs
  if (pr.hiring === 'yes') {
    cfg.jobs = { enabled: true, title: 'Werden Sie Teil unseres Teams.', intro: '', email: '', items: [{ title: 'Mitarbeiter/in (m/w/d)', kind: 'vollzeit', text: '' }] };
  }

  // Wo wird die Leistung erbracht?
  if (has('reach', 'vorort') || pr.goal === 'visit') {
    cfg.hours = { enabled: true, rows: [{ days: '', time: '' }, { days: '', time: '' }, { days: '', time: '' }], note: '' };
  }
  if (has('reach', 'mobil')) {
    cfg.area = { enabled: true, title: 'Unser Einsatzgebiet.', text: 'Wir kommen zu Ihnen – rund um {ort}.', places: [] };
  }

  // Buchung / Bestellung über externes Tool
  if (pr.bookingTool === 'link') cfg.booking = { url: '' };

  // Angebot & Preise
  const style = pr.offer === 'menu' ? 'menu' : pr.offer === 'courses' ? 'courses' : 'list';
  if (pr.offer === 'products') cfg.services.items.forEach(s => { s.image = ''; });
  if (pr.prices === 'from') cfg.services.items.forEach(s => { s.price = ''; });
  if (pr.prices === 'list' || pr.offer === 'menu' || pr.offer === 'courses') {
    const title = style === 'menu' ? 'Unsere Speisekarte.' : style === 'courses' ? 'Unsere Kurse.' : 'Unsere Preise.';
    cfg.prices = {
      enabled: true, style, title, note: '', vatNote: pr.prices === 'none' ? 'none' : 'incl',
      groups: [{ name: '', items: svcNames.map(n => ({ name: n, desc: '', price: '' })) }]
    };
  } else if (pr.prices === 'from') {
    cfg.prices = { enabled: false, style, title: 'Preise.', note: '', vatNote: 'incl', groups: [] };
  }

  // Vertrauen – nur Struktur, Werte trägt der Kunde selbst ein
  if (has('trust', 'years')) { cfg.facts = { enabled: true, items: [] }; cfg.since = ''; }
  if (has('trust', 'certs')) cfg.certs = { enabled: true, items: [] };
  if (has('trust', 'reviews')) cfg.testimonials = { enabled: true, confirmed: false, items: [] };
  if (has('trust', 'references')) cfg.references = { enabled: true, items: [] };
  if (has('trust', 'partners')) cfg.partners = { enabled: true, items: [] };

  // Fotos
  if (pr.photos === 'yes') { cfg.hero.image = ''; cfg.gallery = { enabled: true, images: [] }; }

  // Soziale Netzwerke
  if (pr.social && pr.social.length) { cfg.social = {}; pr.social.forEach(k => { cfg.social[k] = ''; }); }

  // Notdienst
  if (pr.emergency === 'yes' && emergencyAllowed(th.id)) cfg.emergency = { enabled: true, phone: '', text: '' };

  // Vom Kunden bereits gepflegte Bausteine aus base übernehmen (Themenwechsel verliert keine Daten)
  for (const k of USER_BLOCKS) if (base[k] !== undefined && base[k] !== null) cfg[k] = clone(base[k]);
  if (base.team && Array.isArray(base.team.members)) { cfg.team.members = clone(base.team.members); if (base.team.moreCount != null) cfg.team.moreCount = base.team.moreCount; }
  if (base.hero && typeof base.hero.image === 'string' && base.hero.image) cfg.hero.image = base.hero.image;
  return cfg;
}
const USER_BLOCKS = ['person', 'jobs', 'hours', 'area', 'prices', 'facts', 'since', 'certs', 'testimonials', 'references', 'partners', 'gallery', 'booking', 'social', 'emergency', 'languagesMore'];

/**
 * buildConfig(themeId, base?, opts?)
 * base: bestehende Kunden-config – brand, contact, legal bleiben erhalten; colors bleiben, wenn gültig gesetzt
 *       (außer opts.resetColors). Alle Inhaltsabschnitte kommen aus Thema/Kategorie.
 * opts.profile: Antworten aus dem Seiten-Check → aktiviert passende Bausteine (siehe CONTRACT NACHTRAG 2).
 */
function buildConfig(themeId, base, opts) {
  base = base && typeof base === 'object' ? base : {};
  opts = opts || {};
  const th = byTheme[themeId] || byTheme.allgemein;
  const cat = byCat[th.category];
  const d = cat.defaults;
  const pal = (th.palettes && th.palettes[0]) || cat.palettes[0];
  const keepColors = !opts.resetColors && base.colors && isHex(base.colors.accent);
  const name = (base.brand && base.brand.name) || '';
  const cfg = {
    theme: th.id,
    family: cat.family,
    brand: Object.assign({ name, logo: '', logoHeight: 36 }, clone(base.brand || {})),
    colors: keepColors ? clone(base.colors) : { accent: pal.accent, dark: pal.dark, light: pal.light },
    ribbon: { enabled: true, text: th.ribbon || d.ribbon, linkText: 'Jetzt anfragen' },
    hero: clone(th.hero),
    about: Object.assign({ enabled: true }, clone(th.about || d.about)),
    services: { enabled: true, eyebrow: 'Leistungen', title: d.servicesTitle, items: clone(th.services) },
    highlight: Object.assign({ cta: 'Jetzt anfragen' }, clone(th.highlight || d.highlight)),
    process: Object.assign({ enabled: true, eyebrow: 'Vorgehen' }, clone(th.process || d.process)),
    team: { enabled: true, eyebrow: 'Team', title: (th.team || d.team).title, text: (th.team || d.team).text, note: '' },
    contact: Object.assign({ headline: 'Sprechen Sie uns an.', company: name, street: '', city: '', phone: '', email: '' }, clone(base.contact || {})),
    legal: Object.assign({ company: name, representative: '', register: '', vatId: '', authority: '', extra: '' }, clone(base.legal || {}))
  };
  const pr = opts.profile ? validateProfile(opts.profile, th.id) : null;
  return pr ? applyProfile(cfg, pr, th, base) : cfg;
}

function listForApi() {
  return {
    families: families.map(f => ({ id: f.id, name: f.name })),
    categories: categories.map(c => ({ id: c.id, name: c.name, family: c.family, description: c.description, palettes: c.palettes, emergency: EMERGENCY_CATEGORIES.includes(c.id) })),
    themes: themes.map(x => EMERGENCY_THEMES.includes(x.id) && !EMERGENCY_CATEGORIES.includes(x.category)
      ? { id: x.id, name: x.name, category: x.category, synonyms: x.synonyms, emergency: true }
      : { id: x.id, name: x.name, category: x.category, synonyms: x.synonyms })
  };
}

module.exports = { ICONS, families, categories, themes, findTheme, buildConfig, listForApi, norm, validateProfile, EMERGENCY_CATEGORIES, EMERGENCY_THEMES, PROFILE_SPEC, emergencyAllowed };
