import { setupDb } from './db.js';
import { hunt } from './hunter.js';
import { processRawData } from './processor.js';

async function main() {
    console.log("🚀 Starting Skill-Sniper MVP Core...");
    
    // 1. Setup DB
    const db = await setupDb();
    console.log("✅ Database initialized.");

    // 2. Start Hunter
    const query = "IT Dienstleistungen";
    console.log(`🔍 Hunting for leads: "${query}"...`);
    const rawLeads = await hunt(query, 10);
    console.log(`🎯 Found ${rawLeads.length} raw leads.`);

    // 3. Process with OpenAI and Store
    console.log("🧠 Processing leads with OpenAI GPT-4o-mini...");
    
    for (const lead of rawLeads) {
        console.log(`   - Processing: ${lead.title}`);
        const structured = await processRawData(`${lead.title}\n${lead.description}`);
        
        await db.run(
            `INSERT INTO candidates (name, company, qualifications, raw_data, status) 
             VALUES (?, ?, ?, ?, ?)`,
            [
                structured.name,
                structured.company || lead.title,
                structured.qualifications.join(', '),
                JSON.stringify(lead),
                'identified'
            ]
        );
    }

    // 4. Report
    console.log("\n📊 --- REPORT: 10 TEST LEADS ---");
    const savedLeads = await db.all("SELECT * FROM candidates ORDER BY created_at DESC LIMIT 10");
    
    savedLeads.forEach((l, i) => {
        console.log(`${i+1}. [${l.status.toUpperCase()}] ${l.company}`);
        console.log(`   Name: ${l.name || 'N/A'}`);
        console.log(`   Skills: ${l.qualifications}`);
        console.log('---');
    });

    await db.close();
}

main().catch(console.error);
