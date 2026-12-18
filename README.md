# akk-jumah-bot

Kleiner, ernst gemeinter WhatsApp-Gruppen-Bot (Node.js + TypeScript + `Baileys`) fuer wiederkehrende Fragen nach dem Freitagsgebet (Jumah/Cuma) in der AKK.

> **Hinweis:** Laeuft ganz normal auf der CPU (kein CUDA/Blackwell noetig). Empfehlung: Fuer den Produktivbetrieb eine Zweit-SIM nutzen, da `Baileys` eine inoffizielle WhatsApp-Web-Bridge ist.

## Schnellstart
1. `npm install`
2. `.env.example` nach `.env` kopieren
3. `npm start` und QR-Code mit WhatsApp (*Verknuepfte Geraete*) scannen
4. `GROUP_JID` aus der Terminal-Ausgabe in `.env` eintragen und neu starten

## Admin-Befehle
- `/absage` — Setzt den Status fuer heute auf *findet nicht statt*
- `/reset` — Setzt den Status zurueck auf *findet statt*
