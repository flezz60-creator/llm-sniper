import os
import time
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

class SkillSniperAgent:
    def __init__(self, api_key=None):
        self.client = OpenAI(api_key=api_key or os.getenv("OPENAI_API_KEY"))
        self.assistant_id = self._get_or_create_assistant()

    def _get_or_create_assistant(self):
        # In einer echten Umgebung würden wir die ID speichern, um sie nicht jedes Mal neu zu erstellen
        with open("skill-sniper-ai/prompts/system_prompt.txt", "r") as f:
            instructions = f.read()

        assistant = self.client.beta.assistants.create(
            name="Skill-Sniper Interviewer",
            instructions=instructions,
            model="gpt-4o",
            tools=[{
                "type": "function",
                "function": {
                    "name": "book_interview",
                    "description": "Bucht einen Termin für ein finales Gespräch mit dem Inhaber.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "date": {"type": "string", "description": "Datum des Termins (YYYY-MM-DD)"},
                            "time": {"type": "string", "description": "Uhrzeit des Termins (HH:MM)"},
                            "candidate_name": {"type": "string", "description": "Name des Kandidaten"}
                        },
                        "required": ["date", "time", "candidate_name"]
                    }
                }
            }]
        )
        return assistant.id

    def handle_message(self, thread_id, user_message):
        """
        Verarbeitet eine eingehende Nachricht von WhatsApp (via Twilio).
        thread_id: Die eindeutige ID des Chats (z.B. die WhatsApp-Nummer des Absenders).
        """
        
        # 1. Thread laden oder erstellen
        # In der Praxis sollte man die Zuordnung WhatsApp-Nummer <-> Thread-ID in einer DB speichern
        if not thread_id:
            thread = self.client.beta.threads.create()
            thread_id = thread.id

        # 2. Nachricht zum Thread hinzufügen
        self.client.beta.threads.messages.create(
            thread_id=thread_id,
            role="user",
            content=user_message
        )

        # 3. Run starten
        run = self.client.beta.threads.runs.create(
            thread_id=thread_id,
            assistant_id=self.assistant_id
        )

        # 4. Auf Antwort warten (Polling)
        while True:
            run_status = self.client.beta.threads.runs.retrieve(
                thread_id=thread_id,
                run_id=run.id
            )
            
            if run_status.status == 'completed':
                messages = self.client.beta.threads.messages.list(thread_id=thread_id)
                return messages.data[0].content[0].text.value, thread_id
            
            elif run_status.status == 'requires_action':
                # Hier würde die Logik für das Function Calling (Terminbuchung) greifen
                tool_calls = run_status.required_action.submit_tool_outputs.tool_calls
                tool_outputs = []
                for tool_call in tool_calls:
                    if tool_call.function.name == "book_interview":
                        # Hier Termin in Kalender eintragen (z.B. via Google Calendar API)
                        tool_outputs.append({
                            "tool_call_id": tool_call.id,
                            "output": "{\"status\": \"success\", \"message\": \"Termin wurde gebucht.\"}"
                        })
                
                self.client.beta.threads.runs.submit_tool_outputs(
                    thread_id=thread_id,
                    run_id=run.id,
                    tool_outputs=tool_outputs
                )
            
            time.sleep(1)

if __name__ == "__main__":
    # Test-Lauf
    agent = SkillSniperAgent()
    print("Agent bereit. (Simuliere WhatsApp-Chat)")
    
    t_id = None
    while True:
        msg = input("User: ")
        response, t_id = agent.handle_message(t_id, msg)
        print(f"Skill-Sniper: {response}")
