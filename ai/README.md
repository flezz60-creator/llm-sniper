# Skill-Sniper WhatsApp Integration Guide (via Twilio)

Dieser Guide erklärt, wie der autonome Interview-Agent mit WhatsApp verknüpft wird.

## 1. Voraussetzungen
- Twilio Account (mit WhatsApp Sandbox oder eigener Nummer).
- OpenAI API Key.
- Server mit öffentlicher URL (z.B. via Ngrok für lokale Tests).

## 2. Flask Webhook (Die Brücke)

Erstelle eine Datei `src/app.py`, um Twilio-Nachrichten zu empfangen:

```python
from flask import Flask, request
from twilio.twiml.messaging_response import MessagingResponse
from interview_handler import SkillSniperAgent

app = Flask(__name__)
agent = SkillSniperAgent()

# Speicher für Thread-IDs (In Produktion: Redis oder SQL Datenbank verwenden!)
thread_store = {}

@app.route("/whatsapp", methods=['POST'])
def whatsapp_webhook():
    incoming_msg = request.values.get('Body', '').lower()
    from_number = request.values.get('From', '')

    # Thread-ID für diese Nummer abrufen oder neu anlegen
    thread_id = thread_store.get(from_number)
    
    # Nachricht an Agenten senden
    ai_response, new_thread_id = agent.handle_message(thread_id, incoming_msg)
    
    # Thread-ID speichern
    thread_store[from_number] = new_thread_id

    # Twilio Antwort erstellen
    resp = MessagingResponse()
    resp.message(ai_response)
    return str(resp)

if __name__ == "__main__":
    app.run(port=5000)
```

## 3. Twilio Konfiguration
1. Logge dich bei **Twilio** ein.
2. Gehe zu **Messaging > Try it Out > WhatsApp Sandbox**.
3. Setze die **Sandbox Webhook URL** auf deine Server-Adresse (z.B. `https://dein-server.com/whatsapp`).
4. Stelle sicher, dass der Request-Typ auf `POST` steht.

## 4. Ablauf des Interviews
1. Der Kandidat schreibt "Moin" an deine WhatsApp-Nummer.
2. Twilio leitet die Nachricht an deinen Flask-Server weiter.
3. Der `SkillSniperAgent` nutzt die OpenAI Assistants API, um den Kontext zu wahren und die Qualifikationen gemäß `system_prompt.txt` zu prüfen.
4. Sobald der Agent einen Termin vereinbaren will, wird die Funktion `book_interview` getriggert (hier kann z.B. die Calendly-API oder Google Calendar angebunden werden).
5. Der Inhaber erhält nur noch die Benachrichtigung für das finale 10-Minuten-Gespräch.

## 5. Security & Skalierung
- Nutze `environment variables` für alle Keys.
- Verwende eine Datenbank für `thread_store`, damit Chat-Verläufe bei Server-Neustart nicht verloren gehen.
- Implementiere Twilio-Signature Validierung, um sicherzustellen, dass Anfragen nur von Twilio kommen.
