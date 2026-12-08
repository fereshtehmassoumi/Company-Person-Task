# Company-Person-Task

Eine Webanwendung zur Verwaltung von Firmen, Mitarbeitenden und Aufgaben. Auf der Startseite gibt es Kurzberichte zu Firmen nach Branche, Mitarbeitenden pro Firma und dem Stand der Aufgabenzuweisung.
1.Startseite
Die Startseite bietet einen schnellen Einstieg in die wichtigsten Bereiche. Über drei Schaltflächen öffnet man die Mitarbeitendenliste, die Firmenliste oder die Aufgabenzuweisung.
So sind häufig genutzte Funktionen direkt erreichbar.
2.Firmenverwaltung
Die Firmenübersicht zeigt die gespeicherten Firmen in einer Tabelle. Zu den verfügbaren Angaben gehören Firmenname. Über die Suche findet man eine Firma. Die Firmenliste lässt sich als CSV-Datei exportieren.
Beim Klick auf eine Firma öffnet sich ein Seitenpanel mit den Details. Dort kann man auch die Mitarbeitenden der Firma anzeigen und Bearbeiten einer Firma werden die vorhandenen Werte in das Formular übernommen. 
Meine Änderungen erscheinen nach dem Speichern in der Übersicht. Wenn ich eine Bearbeitung abbreche, kann ich entscheiden, ob ich die Änderungen verwerfen möchte.
3.Mitarbeitendenverwaltung
1.3.mitarbeter erstellen:
Neue Mitarbeitende werden in einem mehrstufigen Formular erfasst. Zuerst gibt man die persönlichen Daten ein. Danach folgen berufliche Angaben und die Auswahl der Firma. Fehlt die passende Firma, kann man sie aus dem Formular heraus anlegen. Bei den Pflichtfeldern prüft das Formular die Eingaben, bevor es zum nächsten Schritt wechselt.
Vor dem Speichern zeigt eine Zusammenfassung die eingegebenen Daten. Dort kann man noch einmal prüfen, ob beispielsweise der Name, die E-Mail-Adresse und die Firma stimmen. Bei einem Speicherfehler bleiben die Eingaben erhalten und eine Fehlermeldung erscheint. 
2.3. Mitarbeitendenübersicht:
Die Mitarbeitendenübersicht zeigt die erfassten Personen und die Firma. Über die Suche und die Firmenauswahl kann man die Liste eingrenzen.
Ein Klick auf eine Person öffnet ein Seitenpanel mit weiteren Angaben, etwa zur Position, Abteilung und Adresse. Vorhandene Einträge lassen sich bearbeiten oder löschen.
4.Aufgabenverwaltung:
1.4 Aufgabe erstellen: Im Aufgabenformular kann man eine Aufgabe mit einem Namen, einem Startzeitpunkt, einer geplanten Dauer, einer Priorität und einer Beschreibung erfassen. 
2.4 Aufgabezuweisung: 
Die Seite Aufgabenzuweisung zeigt Aufgaben und Mitarbeitende nebeneinander. Man kann mehrere Aufgaben und eine Person auswählen und die Aufgaben anschließend gesammelt zuweisen.

## Funktionen

- Firmen und Mitarbeitende anlegen, bearbeiten, suchen und löschen
- Aufgaben erstellen, bearbeiten und Mitarbeitenden zuweisen
- Anmeldung mit Keycloak und rollenbasierter Zugriff
- Benutzeroberfläche auf Deutsch und Englisch

## Technik

Das Frontend liegt in `quasar-project/` und verwendet Vue, Quasar und TypeScript.
Das Backend liegt in `api/` und verwendet Node.js, Express und Neo4j. Keycloak übernimmt die Anmeldung und stellt die Zugriffstoken aus.

## Lokal starten

Du brauchst Node.js 24, npm, pnpm sowie eine erreichbare Neo4j-Datenbank und einen laufenden Keycloak-Server.

### 1. Keycloak konfigurieren

Die lokale Konfiguration erwartet Keycloak unter `http://localhost:8080` mit dem Realm `final-project`. Richte den öffentlichen Client `final-project-frontend` ein, erlaube die Weiterleitung für `http://localhost:9000/*` und setze den Web Origin auf `http://localhost:9000`. Vergib die Realm-Rolle `Admin` an das Konto für die Verwaltungsseiten. Für das Anlegen von Mitarbeitenden braucht die API einen separaten vertraulichen Client mit Dienstkonto und Berechtigungen zur Benutzerverwaltung.

### 2. Backend starten

Lege die Datei `api/.env` an und ersetze die Platzhalter durch deine lokalen Werte. Die Datei enthält vertrauliche Daten und gehört nicht ins Repository.

```dotenv
PORT=3000
NEO4J_URI=neo4j://localhost:7687
NEO4J_DATABASE=neo4j
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=<dein-neo4j-passwort>
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=final-project
KEYCLOAK_ADMIN_CLIENT_ID=<deine-client-id>
KEYCLOAK_ADMIN_CLIENT_SECRET=<dein-client-secret>
```

##Führe im Projektordner aus:


cd api
npm ci
npm run dev


### 3. Frontend starten

Öffne ein zweites Terminal im Projektordner und führe aus:

cd quasar-project
pnpm install
pnpm run dev

Öffne `http://localhost:9000`. Der Entwicklungsserver leitet Anfragen unter `/api` an das Backend auf Port `3000` weiter.
