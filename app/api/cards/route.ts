import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import OpenAI from 'openai';
import { SavedCard, CardContent } from '@/lib/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, state, language = 'en', situation = 'general' } = body;

    if (!userId || !state) {
      return NextResponse.json({ 
        error: 'User ID and state are required' 
      }, { status: 400 });
    }

    // Generate card content using AI
    const cardContent = await generateCardContent(state, language, situation);
    
    // Get user's location data
    const locationData = {
      state,
      city: body.city || null,
      coordinates: body.coordinates || null
    };

    // Save card to database
    const { data: savedCard, error } = await supabase
      .from('saved_cards')
      .insert({
        user_id: userId,
        content: cardContent,
        location_data: locationData
      })
      .select()
      .single();

    if (error) {
      console.error('Error saving card:', error);
      return NextResponse.json({ 
        error: 'Failed to save card' 
      }, { status: 500 });
    }

    return NextResponse.json({ 
      card: savedCard,
      shareableUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/cards/${savedCard.id}`
    }, { status: 201 });

  } catch (error) {
    console.error('Error in POST /api/cards:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const cardId = searchParams.get('cardId');

    if (cardId) {
      // Get specific card
      const { data: card, error } = await supabase
        .from('saved_cards')
        .select('*')
        .eq('id', cardId)
        .single();

      if (error) {
        console.error('Error fetching card:', error);
        return NextResponse.json({ 
          error: 'Card not found' 
        }, { status: 404 });
      }

      return NextResponse.json({ card });
    }

    if (userId) {
      // Get user's cards
      const { data: cards, error } = await supabase
        .from('saved_cards')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching user cards:', error);
        return NextResponse.json({ 
          error: 'Failed to fetch cards' 
        }, { status: 500 });
      }

      return NextResponse.json({ cards });
    }

    return NextResponse.json({ 
      error: 'User ID or Card ID is required' 
    }, { status: 400 });

  } catch (error) {
    console.error('Error in GET /api/cards:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cardId = searchParams.get('cardId');
    const userId = searchParams.get('userId');

    if (!cardId || !userId) {
      return NextResponse.json({ 
        error: 'Card ID and User ID are required' 
      }, { status: 400 });
    }

    const { error } = await supabase
      .from('saved_cards')
      .delete()
      .eq('id', cardId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error deleting card:', error);
      return NextResponse.json({ 
        error: 'Failed to delete card' 
      }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error in DELETE /api/cards:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

async function generateCardContent(
  state: string, 
  language: 'en' | 'es', 
  situation: string
): Promise<CardContent> {
  try {
    const prompt = `
Generate a concise, shareable rights card for ${state} in ${language === 'es' ? 'Spanish' : 'English'}.

Situation context: ${situation}

Create a card with:
1. A clear title
2. 3-5 most important rights for this situation
3. 2-3 practical scripts/phrases to use
4. 2-3 state-specific important notes

Keep it concise and actionable - this card should fit on a mobile screen and be easily shareable.

Format as JSON:
{
  "title": "Card title",
  "rights": ["right1", "right2", "right3"],
  "scripts": [
    {
      "situation": "When to use",
      "whatToSay": "Exact phrase",
      "whatNotToSay": "What to avoid"
    }
  ],
  "stateSpecific": ["note1", "note2"],
  "language": "${language}"
}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a legal expert creating concise, practical rights cards for police interactions. Focus on the most essential information."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.2,
      max_tokens: 1000
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No content generated');
    }

    return JSON.parse(content);
  } catch (error) {
    console.error('Error generating card content:', error);
    
    // Fallback content
    return {
      title: language === 'es' ? 'Tus Derechos Básicos' : 'Your Basic Rights',
      rights: [
        language === 'es' 
          ? 'Tienes derecho a permanecer en silencio'
          : 'You have the right to remain silent',
        language === 'es'
          ? 'Tienes derecho a un abogado'
          : 'You have the right to an attorney',
        language === 'es'
          ? 'Puedes negarte a registros sin una orden'
          : 'You can refuse searches without a warrant'
      ],
      scripts: [
        {
          situation: language === 'es' ? 'Durante cualquier interacción' : 'During any interaction',
          whatToSay: language === 'es' 
            ? 'Estoy ejerciendo mi derecho a permanecer en silencio'
            : 'I am exercising my right to remain silent',
          whatNotToSay: language === 'es'
            ? 'No admitas culpa ni proporciones información innecesaria'
            : 'Do not admit guilt or provide unnecessary information'
        }
      ],
      stateSpecific: [
        language === 'es'
          ? `Leyes específicas de ${state} pueden aplicar`
          : `${state}-specific laws may apply`
      ],
      language
    };
  }
}
