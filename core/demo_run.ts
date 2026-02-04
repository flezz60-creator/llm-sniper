import { hunt } from './src/hunter';
import { processRawData } from './src/processor';
import fs from 'fs';
import path from 'path';

async function runDemo() {
    console.log("=== SKILL-SNIPER DEMO MISSION STARTED ===");
    
    // 1. PHASE: SOURCING
    console.log("[PHASE 1] Sourcing: Search for 'Elektro' professionals in Berlin...");
    const leads = await hunt("elektro", 3);
    
    if (leads.length === 0) {
        console.log("[-] No leads found in this sector today. Adjusting search parameters...");
        return;
    }
    
    const targetLead = leads[0];
    console.log(`[+] TARGET LOCATED: ${targetLead.title}`);
    console.log(`[+] RAW DATA: ${targetLead.description}`);

    // 2. PHASE: AI ANALYSIS
    console.log("\n[PHASE 2] AI Analysis: Extracting structured data...");
    const structured = await processRawData(`${targetLead.title}\n${targetLead.description}`);
    console.log(`[+] STRUCTURED DATA:`, JSON.stringify(structured, null, 2));

    // 3. PHASE: INTERVIEW AGENT SIMULATION
    console.log("\n[PHASE 3] Interview Agent: Initiating contact (Simulation)...");
    const systemPrompt = fs.readFileSync(path.join(__dirname, '..', 'skill-sniper-ai', 'prompts', 'system_prompt.txt'), 'utf8');
    
    console.log("--- CHAT LOG (SNEAK PEEK) ---");
    console.log("BOT: Moin! Ich bin's, der Skill-Sniper. Hab gesehen, ihr macht starke Arbeit im Bereich " + structured.qualifications.join(", ") + ".");
    console.log("BOT: Wir suchen gerade jemanden wie dich für ein Projekt, wo man nicht nur an der Strippe zieht, sondern echt was bewegen kann. Bock mal kurz zu quatschen?");
    console.log("CANDIDATE: Klingt interessant. Um was geht's genau?");
    console.log("BOT: Tacheles: Es geht um [JOB_NAME] bei einem Meisterbetrieb, der moderne Wärmepumpen-Systeme verbaut. Hast du schon mal mit KNX oder Smart Home hantiert?");
    console.log("----------------------------");

    console.log("\n=== DEMO MISSION COMPLETE: Target is ready for final 10% (You) ===");
}

runDemo();
