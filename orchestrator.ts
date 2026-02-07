import { createClient } from '@supabase/supabase-js';
import { hunt, ScrapedLead } from './core/src/hunter.js';
import dotenv from 'dotenv';
import express from 'express';
import OpenAI from 'openai';

dotenv.config();

// Configuration
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

const app = express();
app.use(express.json());

/**
 * SKILL-SNIPER ORCHESTRATOR
 * The "Brain" of the autonomous business loop.
 */
class SkillSniperOrchestrator {
    
    /**
     * 1. Sourcing Loop: Trigger the Hunter and save new leads
     */
    async runSourcing(query: string) {
        console.log(`[Sourcing] Starting hunt for: ${query}`);
        const leads = await hunt(query);
        
        let newLeadsCount = 0;
        for (const lead of leads) {
            // Check for duplicates
            const { data: existing } = await supabase
                .from('candidates')
                .select('id')
                .eq('name', lead.title)
                .maybeSingle();

            if (!existing) {
                // Insert into Supabase
                const { error } = await supabase.from('candidates').insert({
                    name: lead.title,
                    company: lead.title,
                    qualifications: [lead.description], // Array for Postgres TEXT[]
                    status: 'identified',
                    raw_data: JSON.stringify(lead)
                });
                
                if (!error) newLeadsCount++;
            }
        }
        console.log(`[Sourcing] Completed. Found ${leads.length} leads, ${newLeadsCount} new candidates added.`);
    }

    /**
     * 2. Outreach Loop: Start sequences for identified candidates
     */
    async runOutreach() {
        console.log(`[Outreach] Checking for new candidates to contact...`);
        
        const { data: candidates, error } = await supabase
            .from('candidates')
            .select('*')
            .eq('status', 'identified')
            .limit(10);

        if (error || !candidates) return;

        for (const candidate of candidates) {
            console.log(`[Outreach] Contacting ${candidate.name}...`);
            
            // Logic for Email/WhatsApp Interface preparation
            // In production, this would call Twilio or an SMTP service
            await this.sendFirstTouch(candidate);

            // Update status in CRM
            await supabase
                .from('candidates')
                .update({ status: 'contacted' })
                .eq('id', candidate.id);
        }
    }

    private async sendFirstTouch(candidate: any) {
        // Placeholder for real outreach API (Twilio/SendGrid)
        console.log(`>>> Sending WhatsApp to ${candidate.name}: "Hi, wir haben eine spannende Stelle für dich..."`);
        
        // Log outreach
        await supabase.from('outreach_logs').insert({
            candidate_id: candidate.id,
            provider: 'whatsapp',
            message_type: 'initial_outreach',
            status: 'sent'
        });
    }

    /**
     * 3. Response Handling: The Interview AI Activation
     */
    async handleIncomingMessage(candidatePhone: string, message: string) {
        console.log(`[Response] New message from ${candidatePhone}: "${message}"`);

        // Find candidate in DB
        const { data: candidate } = await supabase
            .from('candidates')
            .select('*')
            .eq('phone', candidatePhone) // Assuming phone is stored
            .maybeSingle();

        if (!candidate) {
            console.warn(`[Response] Received message from unknown source: ${candidatePhone}`);
            return "Who are you?";
        }

        // Update status to interviewing
        await supabase
            .from('candidates')
            .update({ status: 'interviewing' })
            .eq('id', candidate.id);

        // Trigger AI Agent (Interview Logic)
        const aiResponse = await this.triggerInterviewAI(candidate, message);
        
        return aiResponse;
    }

    private async triggerInterviewAI(candidate: any, userMessage: string) {
        // Logic to communicate with OpenAI Assistant (Mirroring Python implementation)
        // For brevity, we assume an assistant is already configured
        console.log(`[AI] Processing response for ${candidate.name} via OpenAI...`);
        
        // Simple AI response for now (would use Threads API in production)
        const completion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: "You are the Skill-Sniper Interviewer. Goal: Qualify candidate and book a meeting." },
                { role: "user", content: userMessage }
            ],
            functions: [{
                name: "book_interview",
                description: "Books a final interview with Matze",
                parameters: {
                    type: "object",
                    properties: {
                        date: { type: "string" },
                        time: { type: "string" }
                    },
                    required: ["date", "time"]
                }
            }]
        });

        const responseMessage = completion.choices[0].message;

        if (responseMessage.function_call && responseMessage.function_call.name === 'book_interview') {
            const args = JSON.parse(responseMessage.function_call.arguments);
            await this.notifyMatze(candidate, args.date, args.time);
            return `Klasse! Ich habe den Termin für den ${args.date} um ${args.time} Uhr eingetragen. Matze freut sich!`;
        }

        return responseMessage.content;
    }

    /**
     * 4. The "10% Part": Notify Matze only when a meeting is booked
     */
    private async notifyMatze(candidate: any, date: string, time: string) {
        console.log(`[NOTIFY] 🚨 TERMIN GEBUCHT! Candidate: ${candidate.name} am ${date} um ${time}`);
        
        // This would be a high-priority notification (WhatsApp/SMS/Email)
        // Implementation:
        // await twilio.messages.create({ body: `Neuer Termin: ${candidate.name} am ${date} @ ${time}`, to: MATZE_PHONE });
        
        await supabase.from('candidates').update({ status: 'ready' }).eq('id', candidate.id);
    }
}

// Instantiate Orchestrator
const orchestrator = new SkillSniperOrchestrator();

// Webhook Handler for WhatsApp (Twilio/Meta)
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Orchestrator is alive' });
});

app.post('/webhooks/whatsapp', async (req, res) => {
    const { From, Body } = req.body;
    const response = await orchestrator.handleIncomingMessage(From, Body);
    res.send(`<Response><Message>${response}</Message></Response>`);
});

// Main Loop (Manual Trigger for Demo)
async function start() {
    console.log("Skill-Sniper Orchestrator started.");
    
    // Example sequence
    await orchestrator.runSourcing("Elektrotechnik");
    await orchestrator.runOutreach();
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Orchestrator Server running on port ${PORT}`);
    // Optional: Auto-start the loop
    // setInterval(() => start(), 3600000); // Run every hour
});

export { orchestrator };
