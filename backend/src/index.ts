import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Clients initialization
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Routes
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok' });
});

/**
 * Save new leads to the database
 */
app.post('/leads', async (req: Request, res: Response) => {
    const { leads } = req.body; // Array of leads

    if (!leads || !Array.isArray(leads)) {
        return res.status(400).json({ error: 'Invalid leads data' });
    }

    const { data, error } = await supabase
        .from('candidates')
        .insert(leads.map((l: any) => ({
            name: l.name,
            company: l.company,
            qualifications: l.qualifications,
            raw_data: l.raw_data,
            status: 'identified'
        })))
        .select();

    if (error) {
        console.error('Supabase Error:', error);
        return res.status(500).json({ error: error.message });
    }

    res.status(201).json(data);
});

/**
 * Update candidate status from outreach module
 */
app.post('/outreach/update', async (req: Request, res: Response) => {
    const { candidate_id, status, provider, message_type, external_id } = req.body;

    if (!candidate_id || !status) {
        return res.status(400).json({ error: 'Missing candidate_id or status' });
    }

    // 1. Update Candidate Status
    const { error: updateError } = await supabase
        .from('candidates')
        .update({ status })
        .eq('id', candidate_id);

    if (updateError) {
        return res.status(500).json({ error: updateError.message });
    }

    // 2. Log Outreach Event
    const { error: logError } = await supabase
        .from('outreach_logs')
        .insert({
            candidate_id,
            provider,
            message_type,
            status: 'sent',
            external_id
        });

    if (logError) {
        console.warn('Logging failed:', logError.message);
    }

    res.json({ message: 'Status updated and outreach logged' });
});

/**
 * Get all candidates
 */
app.get('/candidates', async (req: Request, res: Response) => {
    const { data, error } = await supabase
        .from('candidates')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        return res.status(500).json({ error: error.message });
    }

    res.json(data);
});

app.listen(port, () => {
    console.log(`Cloud Backend running on port ${port}`);
});
