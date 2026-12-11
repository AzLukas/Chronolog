// Firebase-Konfiguration für Chronolog (Projekt chronolog-fanproject).
// Diese Werte sind öffentlich und dürfen im Repository stehen – geschützt wird die Datenbank durch firestore.rules.
// Werte aus: Firebase-Konsole → Projekteinstellungen → Allgemein → Meine Apps → SDK-Einrichtung (Config).
// Solange apiKey leer ist, läuft die Seite ohne Profile (Fortschritt nur im Browser).
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBmVdcn_-Hf4fV9LrKQ9QbD0lcI-VhAtCM",
  authDomain: "chronolog-fanproject.firebaseapp.com",
  projectId: "chronolog-fanproject",
  storageBucket: "chronolog-fanproject.firebasestorage.app",
  messagingSenderId: "498302733416",
  appId: "1:498302733416:web:e072d1c41611a43c1b3fdd"
};

// App Check (Schutz vor Missbrauch der Datenbank): reCAPTCHA-v3-Websiteschlüssel hier eintragen.
// Leer = App Check aus. Einrichtung siehe README → „App Check“.
window.APPCHECK_KEY = '';
