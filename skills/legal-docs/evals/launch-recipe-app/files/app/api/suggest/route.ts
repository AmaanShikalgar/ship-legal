import OpenAI from 'openai';
import { supabase } from '../../../lib/supabase';

const openai = new OpenAI();

export async function POST(req: Request) {
  const { userId, ingredients } = await req.json();
  const { data: profile } = await supabase.from('profiles').select('display_name, dietary_notes').eq('id', userId).single();
  const { data: recipes } = await supabase.from('recipes').select('title, body').eq('author', userId).limit(20);
  const reply = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: `Suggest a recipe for ${profile?.display_name}. Dietary notes: ${profile?.dietary_notes}. Their recipes: ${JSON.stringify(recipes)}` },
      { role: 'user', content: ingredients },
    ],
  });
  return Response.json({ text: reply.choices[0].message.content });
}
