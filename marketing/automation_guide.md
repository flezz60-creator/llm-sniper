# Automatisierung des Outreach-Prozesses

Um den Outreach von Skill-Sniper zu skalieren, ohne manuell hunderte Nachrichten zu tippen, empfehlen wir folgendes Setup:

## 1. E-Mail Automatisierung (B2B)
**Tool:** [Resend](https://resend.com) oder [Instantly.ai](https://instantly.ai)
- **Vorgehensweise:** Importieren Sie eine CSV-Liste von Handwerksbetrieben.
- **Trigger:** Nutzen Sie die API von Resend, um personalisierte Sequenzen zu senden.
- **Tipp:** Nutzen Sie 'Warm-up' Services, damit Ihre Mails nicht im Spam landen.

## 2. WhatsApp Automatisierung (Kandidaten)
**Tool:** [Twilio WhatsApp Business API](https://www.twilio.com/whatsapp)
- **Vorgehensweise:** Verknüpfen Sie ein CRM (z.B. HubSpot oder ein einfaches Google Sheet via Zapier).
- **Automation:** Sobald ein Kandidat als 'Potenziell' markiert wird, sendet Twilio automatisch das erste Skript aus `outreach_scripts.json`.
- **Wichtig:** Achten Sie auf die Einhaltung der Opt-In Regeln.

## 3. LinkedIn Automatisierung
**Tool:** [Expandi.io](https://expandi.io) oder [Dripify](https://dripify.io)
- **Vorgehensweise:** Definieren Sie Ihre Zielgruppe im LinkedIn Sales Navigator.
- **Workflow:** Die Tools senden automatisch Kontaktanfragen und Follow-up Nachrichten (basierend auf unseren Skripten), sobald die Anfrage angenommen wurde.

## 4. Zentrale Steuerung (Der 'Kleber')
**Tool:** [Make.com](https://make.com) (früher Integromat)
- Verbinden Sie Ihre Tools. Ein neuer Lead in Google Sheets löst automatisch eine E-Mail via Resend und eine LinkedIn-Suche aus.

---
*Hinweis: Automatisierung spart Zeit, aber die persönliche Note im Handwerk ist entscheidend. Nutzen Sie Automatisierung für den Erstkontakt, führen Sie die Gespräche aber persönlich.*
