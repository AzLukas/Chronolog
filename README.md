# Chronolog
A website to see what to watch next

## Als App installieren

Die Seite lässt sich wie eine App auf den Startbildschirm legen und öffnet dann ohne Browserleiste. Die zuletzt geladene Fassung lässt sich auch ohne Internet öffnen.

- **iPhone/iPad (Safari):** Teilen-Symbol → „Zum Home-Bildschirm“
- **Android (Chrome):** Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“
- **Computer (Chrome/Edge):** Installieren-Symbol rechts in der Adressleiste

Dateien dafür: `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`. Nach größeren Änderungen in `sw.js` die Zahl in `CACHE` erhöhen (z. B. `chronolog-v2`), damit alle Geräte die neue Fassung laden.

## Datenbank-Regeln (Freunde)

Für „Freunde“ (`shared/<name>`) gibt es Regeln in `firestore.rules`. Nach dem Mergen den Inhalt von `firestore.rules` in der Firebase-Konsole unter **Firestore → Regeln** einfügen und veröffentlichen. „Gemeinsam schauen“ wurde am 10.12.2026 entfernt; die Regel für `together/` ist nur noch für alte Einträge da.

Benachrichtigungen: Im Profil unter „Benachrichtigungen“ einschalten. Erinnert am Tag vorher und am Starttag an Kino- und Serienstarts aus „Demnächst“. Am zuverlässigsten in der installierten App (Android/Chrome prüft auch im Hintergrund, iPhone beim Öffnen der App).

## Firebase einrichten
1. **Konfiguration:** Werte in `firebase-config.js` eintragen (Firebase-Konsole → Projekteinstellungen → Meine Apps → Config).
2. **Anmeldung:** Authentication → Anmeldemethode → **E-Mail/Passwort** aktivieren.
   Unter Authentication → Einstellungen → Autorisierte Domains die GitHub-Pages-Domain eintragen (z. B. `azlukas.github.io`).
3. **Datenbank:** Firestore anlegen, dann den Inhalt von `firestore.rules` unter Firestore → Regeln einfügen und veröffentlichen.
4. **Admin:** Als Erstes auf der Seite das Konto `admin` registrieren – wer es besitzt, ist Admin.

Konten nutzen intern die Ersatz-Adresse `<name>@users.chronolog.app` (es werden keine E-Mails verschickt).
Löscht der Admin ein Konto, bleibt das Login unter Authentication → Users bestehen und muss dort von Hand gelöscht werden.


## App Check (Schutz vor Missbrauch)

Ohne App Check kann jeder, der die (öffentliche) Firebase-Konfiguration kennt, mit eigenen Skripten Konten oder Anfragen anlegen. App Check lässt nur Anfragen von dieser Seite durch.

1. https://www.google.com/recaptcha/admin → neue Website, Typ **reCAPTCHA v3**, Domain `azlukas.github.io` → **Websiteschlüssel** und **geheimen Schlüssel** kopieren.
2. Firebase-Konsole → **App Check** → Apps → Web-App → **reCAPTCHA v3** → geheimen Schlüssel einfügen → Speichern.
3. Den **Websiteschlüssel** in `firebase-config.js` bei `window.APPCHECK_KEY` eintragen.
4. Ein paar Tage in App Check → **APIs** beobachten, ob die Anfragen als „verifiziert“ zählen. Erst dann bei **Cloud Firestore** und **Authentication** auf **Erzwingen** klicken.

## Impressum

Sobald die Seite öffentlich verbreitet wird, in `impressum.js` Name, Anschrift und E-Mail eintragen – dann erscheint unten das Impressum, und der Datenschutz-Text nennt dich als Verantwortlichen.

## Streamingdienste

In `mcu.json`, `sw.json`, `lotr.json` steht unter `pv`, wo ein Titel normalerweise läuft (`d` = Standard, `x` = ohne Angabe, `m` = Ausnahmen, z. B. `{"rop":"prime"}`). Das ändert sich ab und zu – bei Bedarf anpassen.


## Versionen

- **`main` = die Live-Seite** (https://azlukas.github.io/Chronolog/). Dort steht die aktuelle Version, z. B. 1.0.
- **Patches:** Jede Korrektur an der Live-Version geht als Pull Request nach `main` und erhöht in `app.js` `PATCH` um 1 → 1.0.1, 1.0.2 … (kein „Neu in …“-Fenster).
- **Nächste Version (z. B. 1.1)** entsteht im Branch `version-1.1`. Pull Requests für neue Funktionen gehen dorthin, nicht nach `main` – die Live-Seite bleibt unverändert. Im Branch steht in `app.js` `VERSION='1.1',PATCH=0,VERSION_PRE=true` („Version 1.1 (Vorschau)“).
- **Vorschau der nächsten Version ansehen:** https://raw.githack.com/AzLukas/Chronolog/version-1.1/index.html – dafür einmal in Firebase → Authentication → Einstellungen → Autorisierte Domains `raw.githack.com` eintragen. Achtung: Die Vorschau nutzt dieselbe Datenbank wie die Live-Seite.
- **Patches auch in die nächste Version übernehmen:** auf GitHub einen Pull Request von `main` nach `version-1.1` öffnen und mergen (bei Konflikten in `PATCH` gewinnt die Zeile aus `version-1.1`).
- **Neue Version veröffentlichen:** `VERSION_PRE=false` setzen, `new.items` in `ui.de/en/es/zh/ru.json` mit den Neuerungen füllen, dann Pull Request von `version-1.1` nach `main`. Bisherige Nutzer sehen einmal „Neu in 1.1“. Danach Branch `version-1.2` anlegen.

## Aufbau

- `index.html` – nur noch der Aufbau der Seite (HTML)
- `app.js` – die ganze Logik (seit 1.0.2 ausgelagert, wird mit `defer` geladen und vom Service Worker zwischengespeichert)
- `fx.js` – Bewegungs-Effekte (ab 1.1): Schalter federn, Halten zum Bestätigen, magnetische Knöpfe, gleitende Auswahl-Pille, Platzhalter beim Laden, Fortschritt im Knopf, Fenster wachsen aus dem Knopf, Kacheln kippen. Seit 1.1.2 auch rollende Zahlen, weicher Symbol-Wechsel, Blätter von unten am Handy, iOS-Textgröße und Vibrieren. Hängt sich nur ans DOM; bei „Bewegung reduzieren“ aus.
- `style.css` – Gestaltung (Schriftgrößen in `rem`, damit sie der eingestellten Textgröße folgen)
