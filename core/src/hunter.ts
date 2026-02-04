import axios from 'axios';
import * as cheerio from 'cheerio';

export interface ScrapedLead {
    title: string;
    description: string;
    url?: string;
}

export async function hunt(query: string, limit: number = 10): Promise<ScrapedLead[]> {
    const searchUrl = `https://www.gelbeseiten.de/suche/${encodeURIComponent(query)}/berlin`;
    
    console.log(`Hunting at: ${searchUrl}`);
    
    try {
        const response = await axios.get(searchUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'de,en-US;q=0.7,en;q=0.3',
            }
        });

        const $ = cheerio.load(response.data);
        const leads: ScrapedLead[] = [];

        $('article.mod-Treffer').each((i, el) => {
            if (leads.length >= limit) return;
            
            const name = $(el).find('h2').text().trim() || 'No Name';
            const address = $(el).find('address').text().trim().replace(/\s+/g, ' ') || '';
            const teaser = $(el).find('.gs_teaser').text().trim().replace(/\s+/g, ' ') || '';
            
            if (name !== 'No Name') {
                leads.push({
                    title: name,
                    description: `${address} | ${teaser}`
                });
            }
        });

        // Fallback for different layout
        if (leads.length === 0) {
            $('h2').each((i, el) => {
                if (leads.length >= limit) return;
                const name = $(el).text().trim();
                if (name && name.length > 3) {
                    leads.push({
                        title: name,
                        description: "Found in general listing"
                    });
                }
            });
        }

        return leads;
    } catch (error) {
        console.error("Error during hunt:", error);
        return [];
    }
}
