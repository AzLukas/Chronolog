# Chronolog
A website to see what to watch next

## Firebase einrichten
1. **Konfiguration:** Werte in `firebase-config.js` eintragen (Firebase-Konsole → Projekteinstellungen → Meine Apps → Config).
2. **Anmeldung:** Authentication → Anmeldemethode → **E-Mail/Passwort** aktivieren.
   Unter Authentication → Einstellungen → Autorisierte Domains die GitHub-Pages-Domain eintragen (z. B. `azlukas.github.io`).
3. **Datenbank:** Firestore anlegen, dann den Inhalt von `firestore.rules` unter Firestore → Regeln einfügen und veröffentlichen.
4. **Admin:** Als Erstes auf der Seite das Konto `admin` registrieren – wer es besitzt, ist Admin.

Konten nutzen intern die Ersatz-Adresse `<name>@users.chronolog.app` (es werden keine E-Mails verschickt).
Löscht der Admin ein Konto, bleibt das Login unter Authentication → Users bestehen und muss dort von Hand gelöscht werden.
