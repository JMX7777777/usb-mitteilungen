// Stellt aus freien Sammlungen (MIT und ISC) die Figuren für U.M zusammen und schreibt src/figuren.js.
// Nur nötig, wenn Figuren dazukommen oder wegfallen. b: bunt (Fluent Emoji), l: Linien (Lucide), p: Flächen (Phosphor). Nach dem Doppelpunkt der Name, nach / weitere Suchwörter.
import fs from 'fs';
const json = n => JSON.parse(fs.readFileSync(`node_modules/@iconify-json/${n}/icons.json`, 'utf8'));
const bunt = json('fluent-emoji-flat').icons, linien = json('lucide').icons, PH = 'node_modules/@phosphor-icons/core/assets/fill/';
const GRUPPEN = {
  Glaube: {
    b: `latin-cross:Kreuz/Jesus Ostern Karfreitag, church:Kirche/Gemeinde Gottesdienst, dove:Taube/Heiliger Geist Frieden Taufe, folded-hands:Betende Hände/Gebet beten, open-book:Offenes Buch/Bibel lesen, closed-book:Buch/Bibel, baby-angel:Engel, candle:Kerze/Licht Gebet, fire:Feuer/Heiliger Geist Pfingsten Flamme, heart-on-fire:Brennendes Herz/Leidenschaft, crown:Krone/König, bread:Brot/Abendmahl, grapes:Trauben/Abendmahl Wein, wine-glass:Kelch/Abendmahl Wein Glas, sheaf-of-rice:Ähren/Ernte Erntedank, fish:Fisch/Ichthys, anchor:Anker/Hoffnung, raising-hands:Erhobene Hände/Lobpreis Anbetung, palms-up-together:Offene Hände/Empfangen Segen, rainbow:Regenbogen/Noah Verheißung, ewe:Schaf/Hirte, lion:Löwe/Juda, olive:Olivenzweig/Frieden, scroll:Schriftrolle/Bibel, shield:Schild/Schutz Rüstung, old-key:Alter Schlüssel, droplet:Tropfen/Taufe Wasser, water-wave:Welle/Taufe Wasser, sparkles:Glanz/Wunder, bell:Glocke/Kirche läuten, sunrise-over-mountains:Sonnenaufgang/Auferstehung Morgen, light-bulb:Glühbirne/Idee Licht, compass:Kompass/Weg Führung, footprints:Fußspuren/Nachfolge Weg, mending-heart:Geheiltes Herz/Heilung`,
    l: `cross:Kreuz, church:Kirche/Gemeinde, book-open:Offenes Buch/Bibel, book-open-text:Bibel lesen, book-heart:Lieblingsbuch/Bibel, bird:Vogel/Taube, flame:Flamme/Heiliger Geist, crown:Krone, wheat:Ähre/Ernte, grape:Traube/Abendmahl, wine:Kelch/Abendmahl, fish-symbol:Fisch/Ichthys, anchor:Anker/Hoffnung, shield:Schild, sunrise:Sonnenaufgang/Auferstehung, footprints:Fußspuren/Nachfolge, lightbulb:Glühbirne, compass:Kompass, key-round:Schlüssel, droplets:Tropfen/Taufe, hand-heart:Hand mit Herz/Dienen Helfen, heart-handshake:Herz und Hände/Seelsorge Helfen, scroll-text:Schriftrolle, unlink:Offene Kette/Freiheit`,
    p: `cross:Kreuz, church:Kirche, hands-praying:Betende Hände/Gebet, book-open:Offenes Buch/Bibel, bird:Vogel/Taube, fire:Feuer/Heiliger Geist, crown:Krone, fish-simple:Fisch, wine:Kelch/Abendmahl, bread:Brot/Abendmahl, grains:Ähre/Ernte, anchor:Anker, hand-heart:Hand mit Herz, bell:Glocke, lighthouse:Leuchtturm`,
  },
  Gemeinschaft: {
    b: `people-hugging:Umarmung/Gemeinschaft, busts-in-silhouette:Leute/Gruppe Kleingruppe, bust-in-silhouette:Person, handshake:Händedruck/Willkommen, waving-hand:Winken/Willkommen Hallo, clapping-hands:Klatschen/Applaus, heart-hands:Herzhände/Liebe, hugging-face:Umarmendes Gesicht/Willkommen, speech-balloon:Sprechblase/Gespräch, left-speech-bubble:Sprechblase links/Gespräch, thought-balloon:Gedankenblase/Frage, speaking-head:Sprechen/Predigt Ansage, house-with-garden:Haus/Hauskreis Kleingruppe, house:Zuhause/Hauskreis, door:Tür/Einladung offen, couch-and-lamp:Sofa/Wohnzimmer Kleingruppe, chair:Stuhl/Platz, love-letter:Liebesbrief/Einladung, envelope:Brief/Post Kontakt, telephone-receiver:Telefon/Anruf Kontakt, puzzle-piece:Puzzleteil/Team Mitarbeit, flexed-biceps:Starker Arm/Mitarbeit Kraft, thumbs-up:Daumen hoch/Gut, broom:Besen/Putzen, toolbox:Werkzeugkiste/Bauen Mitarbeit, hammer-and-wrench:Werkzeug/Bauen, seedling:Pflänzchen/Wachsen Jüngerschaft, globe-showing-europe-africa:Weltkugel/Mission, world-map:Weltkarte/Mission, airplane:Flugzeug/Mission Reise, money-bag:Geldsack/Spenden Kollekte, coin:Münze/Spenden Kollekte`,
    l: `users:Leute/Gruppe Kleingruppe, user:Person, user-plus:Neu dabei/Anmelden Mitmachen, handshake:Händedruck, hand:Hand/Mitmachen, message-circle:Sprechblase/Gespräch, messages-square:Gespräch/Kleingruppe, house:Haus/Hauskreis, door-open:Offene Tür/Einladung, armchair:Sessel/Wohnzimmer, mail:Brief/E-Mail Kontakt, phone:Telefon/Kontakt, puzzle:Puzzleteil/Team, sprout:Pflänzchen/Wachsen, globe:Weltkugel/Mission, hand-coins:Spenden/Kollekte, hand-helping:Helfende Hand/Diakonie, baby:Baby/Eltern Krabbelgruppe, map-pin:Ort/Treffpunkt, car:Auto/Fahrdienst`,
    p: `users-three:Gruppe/Leute Kleingruppe, users:Leute, user:Person, handshake:Händedruck, hand-waving:Winken/Willkommen, chat-circle-dots:Sprechblase, chats:Gespräch, house:Haus/Hauskreis, envelope:Brief/Kontakt, phone:Telefon, puzzle-piece:Puzzleteil/Team, plant:Pflanze/Wachsen, globe-hemisphere-west:Weltkugel/Mission, hand-coins:Spenden, map-pin:Ort/Treffpunkt, megaphone:Megafon/Ansage`,
  },
  Musik: {
    b: `guitar:Gitarre/Lobpreis Band, musical-keyboard:Klavier/Lobpreis Band, drum:Trommel/Schlagzeug Band, trumpet:Trompete/Posaune, saxophone:Saxofon, microphone:Mikrofon/Singen Chor, studio-microphone:Studiomikrofon/Podcast, musical-note:Note/Musik, musical-notes:Noten/Musik Chor, musical-score:Notenblatt/Chor, headphone:Kopfhörer, mirror-ball:Discokugel/Party, level-slider:Regler/Technik, control-knobs:Drehregler/Technik, speaker-high-volume:Lautsprecher/Ton, performing-arts:Theater/Masken, clapper-board:Filmklappe/Video, movie-camera:Filmkamera/Kino, popcorn:Popcorn/Kino Filmabend, cinema:Kino/Filmabend, ticket:Eintrittskarte/Konzert`,
    l: `guitar:Gitarre, piano:Klavier, drum:Trommel, mic:Mikrofon, mic-vocal:Singen/Mikrofon Chor, music:Note, music-2:Einzelne Note, headphones:Kopfhörer, volume-2:Lautsprecher, sliders-horizontal:Regler/Technik, clapperboard:Filmklappe, popcorn:Popcorn/Filmabend, ticket:Eintrittskarte`,
    p: `guitar:Gitarre, piano-keys:Klavier, microphone:Mikrofon, microphone-stage:Bühnenmikrofon/Singen, music-notes:Noten, music-note:Note, headphones:Kopfhörer, speaker-high:Lautsprecher, popcorn:Popcorn, ticket:Eintrittskarte, film-slate:Filmklappe`,
  },
  Feste: {
    b: `party-popper:Konfettikanone/Party Feier, balloon:Luftballon/Geburtstag, birthday-cake:Geburtstagstorte/Kuchen Geburtstag, wrapped-gift:Geschenk/Geburtstag Weihnachten, clinking-glasses:Anstoßen/Feier Silvester, fireworks:Feuerwerk/Silvester Neujahr, sparkler:Wunderkerze/Silvester, firecracker:Böller/Silvester, piata:Piñata/Party Kinder, wedding:Hochzeit/Trauung Kirche, ring:Ring/Hochzeit, bouquet:Blumenstrauß/Muttertag Hochzeit, bottle-with-popping-cork:Sektflasche/Feier, trophy:Pokal/Sieg, sports-medal:Medaille/Sieg, 1st-place-medal:Goldmedaille/Sieg, ribbon:Schleife/Geschenk, graduation-cap:Doktorhut/Abschluss Schule, partying-face:Partygesicht/Feier, christmas-tree:Weihnachtsbaum/Weihnachten Advent, santa-claus:Weihnachtsmann/Nikolaus, snowflake:Schneeflocke/Winter Weihnachten, snowman-without-snow:Schneemann/Winter, star:Stern/Weihnachten, glowing-star:Leuchtender Stern/Weihnachten Bethlehem, shooting-star:Sternschnuppe/Weihnachten Bethlehem, deer:Hirsch/Weihnachten, cookie:Keks/Weihnachten Plätzchen, bell-with-slash:Glocke stumm/Leise, rabbit-face:Hase/Ostern, hatching-chick:Küken/Ostern, front-facing-baby-chick:Kleines Küken/Ostern, egg:Ei/Ostern, tulip:Tulpe/Ostern Frühling, jack-o-lantern:Kürbis/Herbst, maple-leaf:Ahornblatt/Herbst Erntedank, admission-tickets:Eintrittskarten`,
    l: `party-popper:Konfettikanone/Party, cake:Torte/Geburtstag, cake-slice:Tortenstück/Kaffee Kuchen, gift:Geschenk, trophy:Pokal, medal:Medaille, award:Auszeichnung, gem:Edelstein, tree-pine:Tannenbaum/Weihnachten, snowflake:Schneeflocke/Winter, star:Stern, sparkles:Glanz, egg:Ei/Ostern, rabbit:Hase/Ostern, graduation-cap:Doktorhut/Abschluss`,
    p: `confetti:Konfetti/Party, balloon:Luftballon, cake:Torte, gift:Geschenk, trophy:Pokal, medal:Medaille, tree-evergreen:Tannenbaum/Weihnachten, snowflake:Schneeflocke, star:Stern, shooting-star:Sternschnuppe, sparkle:Funkeln, egg:Ei/Ostern, rabbit:Hase/Ostern, champagne:Sekt/Feier, graduation-cap:Doktorhut`,
  },
  Jugend: {
    b: `soccer-ball:Fußball/Sport, basketball:Basketball/Sport, volleyball:Volleyball/Sport, american-football:Football/Sport, ping-pong:Tischtennis/Sport, bowling:Bowling, skateboard:Skateboard, roller-skate:Rollschuh, bicycle:Fahrrad, video-game:Spielkonsole/Zocken Gaming, joystick:Joystick/Gaming, game-die:Würfel/Spieleabend, bullseye:Zielscheibe/Ziel, camping:Zelten/Camp Freizeit, tent:Zirkuszelt/Zelt, backpack:Rucksack/Freizeit Ausflug, rocket:Rakete/Start, high-voltage:Blitz/Energie, robot:Roboter, alien-monster:Pixelmonster/Gaming, ghost:Geist/Gespenst, unicorn:Einhorn/Kinder, teddy-bear:Teddy/Kinder, baby:Baby/Eltern, baby-bottle:Babyflasche/Eltern, child:Kind/Kinder, crayon:Wachsmalstift/Kinder basteln, artist-palette:Farbpalette/Kreativ malen, paintbrush:Pinsel/Kreativ, scissors:Schere/Basteln, kite:Drachen/Kinder Herbst, yo-yo:Jo-Jo/Kinder, playground-slide:Rutsche/Spielplatz Kinder, ferris-wheel:Riesenrad/Ausflug, roller-coaster:Achterbahn/Ausflug, sunglasses:Sonnenbrille/Sommer, t-shirt:T-Shirt/Kleidung, running-shoe:Turnschuh/Sport, mobile-phone:Handy/Social Media, selfie:Selfie/Foto, camera-with-flash:Kamera mit Blitz/Foto, hundred-points:Hundert Punkte/Super`,
    l: `volleyball:Volleyball, dumbbell:Hantel/Sport, bike:Fahrrad, gamepad-2:Controller/Gaming, dices:Würfel/Spieleabend, target:Zielscheibe, tent:Zelt/Camp Freizeit, tent-tree:Zeltplatz/Camp Freizeit, backpack:Rucksack, rocket:Rakete, zap:Blitz/Energie, brush:Pinsel, scissors:Schere/Basteln, blocks:Bauklötze/Kinder, toy-brick:Baustein/Kinder, smartphone:Handy, camera:Kamera/Foto, ferris-wheel:Riesenrad, shirt:T-Shirt`,
    p: `soccer-ball:Fußball, basketball:Basketball, volleyball:Volleyball, game-controller:Controller/Gaming, dice-five:Würfel/Spieleabend, tent:Zelt/Camp, campfire:Lagerfeuer/Camp, backpack:Rucksack, rocket-launch:Rakete, lightning:Blitz, palette:Farbpalette, sneaker:Turnschuh, device-mobile:Handy, camera:Kamera, balloon:Ballon, baby:Baby, lego:Baustein/Kinder, sunglasses:Sonnenbrille`,
  },
  Natur: {
    b: `sun:Sonne/Sommer, sun-with-face:Sonne mit Gesicht/Sommer Kinder, sun-behind-cloud:Sonne und Wolke/Wetter, cloud:Wolke/Himmel, cloud-with-rain:Regenwolke/Wetter, umbrella-with-rain-drops:Regenschirm/Wetter, crescent-moon:Mond/Nacht, full-moon:Vollmond/Nacht, milky-way:Sternenhimmel/Nacht, comet:Komet/Himmel, mountain:Berg/Ausflug, snow-capped-mountain:Schneeberg/Freizeit, national-park:Landschaft/Ausflug, beach-with-umbrella:Strand/Sommer Meer, desert-island:Insel/Sommer Urlaub, palm-tree:Palme/Sommer Palmsonntag, deciduous-tree:Baum, evergreen-tree:Tanne/Wald, potted-plant:Topfpflanze, herb:Zweig/Kräuter, four-leaf-clover:Kleeblatt/Glück, fallen-leaf:Herbstblatt/Herbst, leaf-fluttering-in-wind:Blätter im Wind/Frühling, sunflower:Sonnenblume/Sommer, rose:Rose/Blume, cherry-blossom:Kirschblüte/Frühling Blume, blossom:Blüte/Blume, hibiscus:Hibiskus/Blume Sommer, hyacinth:Hyazinthe/Blume Frühling, lotus:Seerose/Blume, butterfly:Schmetterling/Frühling, honeybee:Biene/Frühling, lady-beetle:Marienkäfer/Glück, bird:Vogel, eagle:Adler, duck:Ente, whale:Wal/Jona, spouting-whale:Wal mit Fontäne/Jona, dolphin:Delfin, turtle:Schildkröte, seal:Robbe/Nordsee, crab:Krabbe/Nordsee, spiral-shell:Muschel/Meer, sailboat:Segelboot/Meer Hafen, passenger-ship:Schiff/Meer Hafen, donkey:Esel/Palmsonntag Weihnachten, camel:Kamel/Weisen Weihnachten, dog-face:Hund, cat-face:Katze, paw-prints:Pfoten/Tier`,
    l: `sun:Sonne/Sommer, cloud:Wolke, cloud-rain:Regenwolke, umbrella:Regenschirm, moon-star:Mond und Stern/Nacht, mountain:Berg, trees:Bäume/Wald, tree-palm:Palme, tree-deciduous:Baum, leaf:Blatt, flower:Blume, flower-2:Blume mit Stiel, clover:Kleeblatt, waves:Wellen/Meer, sailboat:Segelboot, ship:Schiff/Hafen, shell:Muschel, turtle:Schildkröte, paw-print:Pfote`,
    p: `sun:Sonne, cloud:Wolke, moon-stars:Mond und Sterne/Nacht, mountains:Berge, tree:Baum, tree-palm:Palme, leaf:Blatt, flower:Blume, flower-lotus:Seerose, flower-tulip:Tulpe, clover:Kleeblatt, waves:Wellen, sailboat:Segelboot, boat:Schiff, butterfly:Schmetterling, paw-print:Pfote`,
  },
  Essen: {
    b: `hot-beverage:Kaffee/Kirchenkaffee Tee, teapot:Teekanne/Tee, shortcake:Tortenstück/Kuchen Kaffee, cupcake:Cupcake/Kuchen, doughnut:Donut, croissant:Croissant/Frühstück Brunch, pretzel:Brezel/Frühstück, pancakes:Pfannkuchen/Frühstück, waffle:Waffel, cooking:Spiegelei/Kochen Frühstück, fork-and-knife-with-plate:Teller/Mittagessen Essen, pot-of-food:Eintopf/Suppe Mittagessen, steaming-bowl:Schüssel/Suppe, pizza:Pizza/Jugend, hamburger:Burger/Grillen, french-fries:Pommes, hot-dog:Hotdog/Grillen Würstchen, green-salad:Salat/Büfett, cheese-wedge:Käse, spaghetti:Spaghetti/Nudeln, ice-cream:Eisbecher/Eis Sommer, soft-ice-cream:Softeis/Eis Sommer, candy:Bonbon/Süßes, lollipop:Lutscher/Süßes, chocolate-bar:Schokolade/Süßes, red-apple:Apfel/Obst, strawberry:Erdbeere/Obst Sommer, watermelon:Wassermelone/Obst Sommer, cherries:Kirschen/Obst, lemon:Zitrone/Obst, banana:Banane/Obst, carrot:Möhre/Gemüse, tropical-drink:Cocktail/Sommer Saft, cup-with-straw:Becher/Getränk, bubble-tea:Bubble Tea/Getränk Jugend, beverage-box:Trinkpäckchen/Saft Kinder`,
    l: `coffee:Kaffee/Kirchenkaffee, utensils:Besteck/Essen Mittagessen, chef-hat:Kochmütze/Kochen, cooking-pot:Kochtopf/Suppe, soup:Suppe, pizza:Pizza, hamburger:Burger/Grillen, croissant:Croissant/Frühstück, cookie:Keks, ice-cream-cone:Eis/Sommer, apple:Apfel, cherry:Kirschen, cup-soda:Becher/Getränk`,
    p: `coffee:Kaffee, fork-knife:Besteck/Essen, cooking-pot:Kochtopf, bowl-food:Schüssel, pizza:Pizza, hamburger:Burger, cookie:Keks, ice-cream:Eis, orange-slice:Orange/Obst, bowl-steam:Suppe`,
  },
  Termine: {
    b: `calendar:Kalender/Termin Datum, spiral-calendar:Tischkalender/Termin Datum, tear-off-calendar:Abreißkalender/Termin, alarm-clock:Wecker/Uhrzeit, mantelpiece-clock:Uhr/Uhrzeit, hourglass-not-done:Sanduhr/Zeit Bald, stopwatch:Stoppuhr/Countdown, round-pushpin:Stecknadel/Ort Treffpunkt, pushpin:Pinnnadel/Wichtig, loudspeaker:Lautsprecher/Ansage Wichtig, megaphone:Megafon/Ansage, memo:Notiz/Anmelden Liste, clipboard:Klemmbrett/Liste Anmelden, pencil:Bleistift/Schreiben, check-mark-button:Häkchen/Erledigt Ja, red-exclamation-mark:Ausrufezeichen/Wichtig, red-question-mark:Fragezeichen/Fragen Alpha, warning:Achtung/Warnung, information:Information/Info, link:Link/Internet, laptop:Laptop/Online, desktop-computer:Computer/Online, television:Fernseher/Livestream, video-camera:Videokamera/Livestream, bus:Bus/Fahrt Ausflug, automobile:Auto/Fahrdienst, high-speed-train:Zug/Reise, luggage:Koffer/Freizeit Reise, locked:Schloss/Zu, key:Schlüssel, magnifying-glass-tilted-left:Lupe/Suchen, books:Bücher/Büchertisch, newspaper:Zeitung/Gemeindebrief`,
    l: `calendar-days:Kalender/Termin, calendar-heart:Kalender mit Herz/Termin, calendar-check:Termin steht/Anmelden, clock:Uhr/Uhrzeit, alarm-clock:Wecker, hourglass:Sanduhr, timer:Stoppuhr/Countdown, map:Karte/Weg, navigation:Richtung/Weg, megaphone:Megafon/Ansage, bell-ring:Klingel/Erinnerung, clipboard-list:Liste/Anmelden, pencil:Stift/Schreiben, circle-check:Häkchen/Ja, circle-question-mark:Fragezeichen/Fragen Alpha, circle-exclamation-point:Ausrufezeichen/Wichtig, info:Info, qr-code:QR-Code/Scannen, link:Link, wifi:WLAN/Internet, laptop:Laptop, tv:Fernseher/Livestream, video:Video/Livestream, bus:Bus/Ausflug, luggage:Koffer/Reise, search:Lupe, quote:Zitat/Bibelvers, usb:USB-Stick`,
    p: `calendar-dots:Kalender/Termin, calendar-heart:Kalender mit Herz, clock:Uhr/Uhrzeit, alarm:Wecker, map-trifold:Karte/Weg, bell-ringing:Klingel/Erinnerung, clipboard-text:Liste/Anmelden, pencil-simple:Stift, check-circle:Häkchen, question:Fragezeichen/Fragen, warning-circle:Ausrufezeichen, info:Info, wifi-high:WLAN, laptop:Laptop, television:Fernseher, video-camera:Videokamera, bus:Bus, car:Auto/Fahrdienst, quotes:Zitat/Bibelvers, books:Bücher, newspaper:Zeitung/Gemeindebrief`,
  },
  'Weitere Zeichen': {
    l: `arrow-left-right:Pfeil hin und her, arrow-up-from-line:Aufstehen/Auferstehung, ban:Verboten/Stopp, battery-charging:Akku lädt/Kraft auftanken, biceps-flexed:Starker Arm/Kraft, book-check:Buch gelesen/Bibel, book-user:Kontaktbuch/Biografie, brain:Gehirn/Denken Lernen, calendar-clock:Termin mit Uhrzeit, check:Haken/Fertig, circle-dot:Punkt im Kreis, clipboard-check:Liste erledigt, cloud-lightning:Gewitter/Sturm, cloud-sun:Sonne und Wolke, coins:Münzen/Spende Kollekte, door-closed:Geschlossene Tür, drafting-compass:Zirkel/Plan, ear:Ohr/Zuhören Hören, earth:Erde/Welt Mission, eye:Auge/Sehen, eye-off:Auge zu/Unsichtbar, feather:Feder/Schreiben, fence:Zaun/Grenze, file-x:Datei gelöscht/Vergeben, fish:Fisch/Christus Angeln, flag:Fahne/Ziel, focus:Fokus/Ziel, frown:Trauriges Gesicht, gavel:Richterhammer/Urteil, glass-water:Glas Wasser, hammer:Hammer/Bauen, hard-hat:Bauhelm/Baustelle, heart-crack:Gebrochenes Herz, lamp:Lampe/Licht, landmark:Tempel/Geschichte, languages:Sprachen/Übersetzung, life-buoy:Rettungsring/Hilfe, list-checks:Checkliste/Aufgaben, list-ordered:Nummerierte Liste, lock:Schloss/Sicher, mail-open:Offener Brief/Einladung, message-circle-x:Schweigen/Kein Gespräch, pen-line:Stift/Schreiben, person-standing:Mensch/Person, repeat:Wiederholen/Immer, route:Weg/Strecke, scale:Waage/Gerecht, search-check:Lupe mit Haken/Geprüft, send:Papierflieger/Senden, shield-check:Schild mit Haken/Schutz, shield-half:Schild geteilt/Schutz, stethoscope:Stethoskop/Heilung Arzt, sword:Schwert/Kampf, swords:Schwerter/Kampf, trending-up:Aufwärts/Wachstum, user-check:Person dabei/Mitglied, venetian-mask:Maske/Verstecken, wallet:Geldbörse/Spende, wind:Wind/Heiliger Geist, x:Kreuzchen/Nein Falsch`,
  },
  Herzen: {
    b: `red-heart:Rotes Herz/Liebe, pink-heart:Rosa Herz/Liebe, orange-heart:Oranges Herz, yellow-heart:Gelbes Herz, green-heart:Grünes Herz, light-blue-heart:Hellblaues Herz, blue-heart:Blaues Herz, purple-heart:Lila Herz, white-heart:Weißes Herz, black-heart:Schwarzes Herz, two-hearts:Zwei Herzen/Liebe, sparkling-heart:Funkelndes Herz, growing-heart:Wachsendes Herz, beating-heart:Schlagendes Herz, revolving-hearts:Kreisende Herzen, heart-with-ribbon:Herz mit Schleife/Geschenk, heart-with-arrow:Herz mit Pfeil/Valentinstag, heart-exclamation:Herz als Ausrufezeichen, broken-heart:Gebrochenes Herz/Trauer`,
    l: `heart:Herz/Liebe, heart-pulse:Herzschlag/Gesundheit, hand-heart:Herz in der Hand, house-heart:Haus mit Herz/Zuhause`,
    p: `heart:Herz/Liebe, heartbeat:Herzschlag, heart-half:Halbes Herz, heart-straight:Klares Herz`,
  },
  Smileys: {
    b: `grinning-face:Grinsen/Lachen, grinning-face-with-smiling-eyes:Lachen/Freude, beaming-face-with-smiling-eyes:Strahlen/Freude, smiling-face-with-smiling-eyes:Lächeln, smiling-face-with-hearts:Verliebt/Liebe, smiling-face-with-heart-eyes:Herzaugen/Liebe, star-struck:Sternenaugen/Begeistert, face-with-tears-of-joy:Tränen lachen/Lustig, rolling-on-the-floor-laughing:Wegwerfen vor Lachen/Lustig, smiling-face-with-sunglasses:Cool/Sonnenbrille, smiling-face-with-halo:Heiligenschein/Engel, winking-face:Zwinkern, thinking-face:Nachdenken/Frage Alpha, exploding-head:Unglaublich/Wow, face-with-open-mouth:Staunen/Wow, saluting-face:Salutieren/Bereit, face-holding-back-tears:Gerührt/Tränen, relieved-face:Erleichtert/Frieden, sleeping-face:Schlafen/Müde, zany-face:Verrückt/Spaß, nerd-face:Streber/Lernen, cowboy-hat-face:Cowboy, crying-face:Weinen/Trauer, melting-face:Schmelzen/Hitze Sommer`,
    l: `smile:Lächeln, laugh:Lachen, smile-plus:Freude dazu`,
    p: `smiley:Lächeln, smiley-wink:Zwinkern, hands-clapping:Klatschen, thumbs-up:Daumen hoch`,
  },
  Pfeile: {
    b: `backhand-index-pointing-left:Finger nach links/Hier, backhand-index-pointing-down:Finger nach unten/Hier, backhand-index-pointing-up:Finger nach oben/Hier, index-pointing-at-the-viewer:Du/Finger auf dich`,
    l: `arrow-right:Pfeil rechts, arrow-left:Pfeil links, arrow-up:Pfeil hoch, arrow-down:Pfeil runter, arrow-up-right:Pfeil schräg, move-right:Langer Pfeil, corner-down-right:Eckpfeil, chevrons-right:Doppelpfeil, redo-2:Bogenpfeil rechts, undo-2:Bogenpfeil links, refresh-cw:Kreislauf, signpost:Wegweiser/Next Steps, milestone:Meilenstein/Next Steps`,
    p: `arrow-fat-right:Dicker Pfeil rechts, arrow-fat-left:Dicker Pfeil links, arrow-fat-up:Dicker Pfeil hoch, arrow-fat-down:Dicker Pfeil runter, arrow-circle-right:Pfeil im Kreis, signpost:Wegweiser/Next Steps, steps:Stufen/Next Steps, stairs:Treppe/Next Steps, path:Weg/Next Steps, flag:Fahne/Ziel, flag-checkered:Zielflagge/Ziel`,
  },
};

// Rundet die Zahlen eines Pfades. In Bögen dürfen die Schalter 0 und 1 direkt an der nächsten Zahl kleben.
const ANZAHL = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
function rund(d) {
  let aus = '';
  for (const [, c, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*(?:e-?\d+[^a-zA-Z]*)*)/g)) {
    const n = []; let r = rest;
    while ((r = r.replace(/^[\s,]+/, ''))) {
      const m = r.match(c.toLowerCase() === 'a' && [3, 4].includes(n.length % 7) ? /^[01]/ : /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/);
      if (!m) throw Error('Pfad unlesbar');
      n.push(+(+m[0]).toFixed(3)); r = r.slice(m[0].length);
    }
    if (ANZAHL[c.toLowerCase()] ? n.length % ANZAHL[c.toLowerCase()] : n.length) throw Error('Pfad unvollständig');
    aus += c + n.map((x, i) => (i && x >= 0 && !Object.is(x, -0) ? ' ' : '') + (x + 0)).join('');
  }
  return aus;
}
const z = (a, k, s = 0) => +(a[k] ?? s);
// Alles wird zu Pfaden: [Farbe, d, 1 bei evenodd]. Was die Vorschau nicht genau malen könnte, wird abgelehnt.
function pfade(body, art) {
  const aus = [], stapel = [{}];
  for (const m of body.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    const [, zu, tag, rest, selbst] = m;
    if (zu) { stapel.pop(); continue; }
    const a = { ...Object.fromEntries([...rest.matchAll(/([\w-]+)="([^"]*)"/g)].map(x => [x[1], x[2]])) }, e = { ...stapel.at(-1), ...a };
    const dreh = a.transform?.match(/^rotate\(([-\d.]+)(?:[ ,]+([-\d.]+)[ ,]+([-\d.]+))?\)$/), deck = +(a.opacity ?? 1) * +(a['fill-opacity'] ?? 1) * (stapel.at(-1).deck ?? 1);
    if ((a.transform && !(dreh && /^(ellipse|circle)$/.test(tag))) || a['clip-path'] || a.filter || /url/.test(a.fill ?? '') || (art === 'b' && a.stroke)) throw Error('nicht darstellbar');
    if (tag === 'g') { if (!selbst) stapel.push({ fill: e.fill, 'fill-rule': e['fill-rule'], deck }); continue; }
    let d;
    if (tag === 'path') d = a.d;
    else if (tag === 'circle' || tag === 'ellipse') { const w = dreh ? +dreh[1] : 0, c = Math.cos(w * Math.PI / 180), n = Math.sin(w * Math.PI / 180), px = +(dreh?.[2] ?? 0), py = +(dreh?.[3] ?? 0), r = z(a, 'rx', a.r), s = z(a, 'ry', a.r), mx = z(a, 'cx') - px, my = z(a, 'cy') - py, x = px + mx * c - my * n, y = py + mx * n + my * c; d = `M${x - r * c} ${y - r * n}a${r} ${s} ${w} 1 0 ${2 * r * c} ${2 * r * n}a${r} ${s} ${w} 1 0 ${-2 * r * c} ${-2 * r * n}z`; }
    else if (tag === 'rect') { const x = z(a, 'x'), y = z(a, 'y'), b = z(a, 'width'), h = z(a, 'height'), r = Math.min(z(a, 'rx', a.ry ?? 0), b / 2, h / 2); d = r ? `M${x + r} ${y}h${b - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - b}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z` : `M${x} ${y}h${b}v${h}h${-b}z`; }
    else throw Error('unbekannt ' + tag);
    if (art === 'b' && e.fill === 'none') continue;
    aus.push([art === 'b' ? (e.fill ?? '#000') + (deck < 1 ? Math.round(deck * 255).toString(16).padStart(2, '0') : '') : '', rund(d), ...(e['fill-rule'] === 'evenodd' ? [1] : [])]);
  }
  return aus;
}
const FELD = { b: 32, l: 24, p: 256 }, fertig = {}, gruppen = {}, fehlt = [];
for (const [g, arten] of Object.entries(GRUPPEN)) {
  gruppen[g] = [];
  for (const [art, liste] of Object.entries(arten)) for (const zeile of liste.split(/,\s+/)) {
    const [id, rest] = zeile.split(':'), [name, worte = ''] = rest.split('/'), key = `${art}-${id === 'lighthouse' ? 'leuchtturm' : id}`;
    if (name.endsWith('?')) continue;
    try {
      const svg = art === 'b' ? bunt[id]?.body : art === 'l' ? linien[id]?.body : fs.readFileSync(`${PH}${id}-fill.svg`, 'utf8').replace(/<\/?svg[^>]*>/g, '');
      if (!svg) throw Error('gibt es nicht');
      if (!fertig[key]) fertig[key] = [name, worte.toLowerCase(), pfade(svg, art)];
      gruppen[g].push(key);
    } catch (e) { fehlt.push(`${key} (${/ENOENT/.test(e.message) ? 'gibt es nicht' : e.message})`); }
  }
}
fs.writeFileSync('src/figuren.js', `// Von sammlung.mjs erzeugt. b: Fluent Emoji (MIT, Microsoft), l: Lucide (ISC), p: Phosphor (MIT). Lizenzen in src/lizenzen.
export const FELD = ${JSON.stringify(FELD)};
export const GRUPPEN = ${JSON.stringify(gruppen)};
// Kennung: [Name, Suchwörter, Pfade als [Farbe, d, evenodd]]
export const FIGUREN = {
${Object.entries(fertig).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}
};
`);
console.log(Object.keys(fertig).length, 'Figuren,', Math.round(fs.statSync('src/figuren.js').size / 1024), 'KB');
for (const a of 'blp') console.log(a, Object.keys(fertig).filter(k => k[0] === a).length);
if (fehlt.length) console.log('Ausgelassen:', fehlt.join(', '));
