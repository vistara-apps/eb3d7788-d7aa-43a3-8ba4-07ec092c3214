import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { StateSpecificRights } from '@/lib/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// State-specific legal information database
const STATE_LEGAL_DATA: Record<string, any> = {
  'California': {
    recordingLaws: 'One-party consent state - you can record conversations you are part of',
    policeInteractionLaws: 'You have the right to record police in public spaces',
    searchLaws: 'Police need probable cause for vehicle searches without consent',
    arrestLaws: 'You must be read Miranda rights before custodial interrogation',
    specialNotes: [
      'California has strong privacy protections',
      'Body cameras are required for many police departments',
      'You can refuse field sobriety tests (but may face license suspension)'
    ]
  },
  'Texas': {
    recordingLaws: 'One-party consent state - you can record conversations you are part of',
    policeInteractionLaws: 'Recording police is legal in public spaces',
    searchLaws: 'Police need reasonable suspicion for Terry stops',
    arrestLaws: 'Miranda rights required before custodial interrogation',
    specialNotes: [
      'Open carry laws are permissive',
      'Castle doctrine applies to vehicles',
      'No duty to retreat in public spaces'
    ]
  },
  'New York': {
    recordingLaws: 'One-party consent state - you can record conversations you are part of',
    policeInteractionLaws: 'Recording police is legal in public spaces',
    searchLaws: 'Stop and frisk requires reasonable suspicion',
    arrestLaws: 'Miranda rights required before custodial interrogation',
    specialNotes: [
      'NYPD has specific body camera policies',
      'Right to Know Act requires officers to identify themselves',
      'Civilian Complaint Review Board handles police misconduct'
    ]
  }
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const state = searchParams.get('state');
    const language = searchParams.get('language') || 'en';

    if (!state) {
      return NextResponse.json({ 
        error: 'State parameter is required' 
      }, { status: 400 });
    }

    // Get base state data
    const stateData = STATE_LEGAL_DATA[state] || STATE_LEGAL_DATA['California'];
    
    // Generate AI-enhanced content
    const enhancedRights = await generateStateSpecificRights(state, language);
    
    const response: StateSpecificRights = {
      state,
      rights: enhancedRights.rights,
      scripts: enhancedRights.scripts,
      importantNotes: [
        ...stateData.specialNotes,
        ...enhancedRights.importantNotes
      ]
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error in GET /api/states:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

async function generateStateSpecificRights(state: string, language: 'en' | 'es') {
  try {
    const prompt = `
Generate state-specific legal rights information for ${state} in ${language === 'es' ? 'Spanish' : 'English'}.

Please provide:
1. General rights during police interactions
2. Traffic stop specific rights
3. Home search rights
4. Arrest rights
5. Questioning rights
6. Practical scripts for common situations
7. Important state-specific notes

Format the response as JSON with the following structure:
{
  "rights": {
    "general": ["right1", "right2", ...],
    "trafficStop": ["right1", "right2", ...],
    "homeSearch": ["right1", "right2", ...],
    "arrest": ["right1", "right2", ...],
    "questioning": ["right1", "right2", ...]
  },
  "scripts": [
    {
      "situation": "Traffic Stop",
      "whatToSay": "Exact phrase to use",
      "whatNotToSay": "What to avoid saying"
    }
  ],
  "importantNotes": ["note1", "note2", ...]
}

Keep responses concise, practical, and legally accurate for ${state}.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a legal expert specializing in civil rights and police interactions. Provide accurate, practical legal information."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 2000
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No content generated');
    }

    return JSON.parse(content);
  } catch (error) {
    console.error('Error generating AI content:', error);
    
    // Fallback to basic rights if AI fails
    return {
      rights: {
        general: [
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
        trafficStop: [
          language === 'es'
            ? 'Debes proporcionar licencia, registro y seguro'
            : 'You must provide license, registration, and insurance',
          language === 'es'
            ? 'Puedes rechazar pruebas de sobriedad en el campo'
            : 'You can refuse field sobriety tests'
        ],
        homeSearch: [
          language === 'es'
            ? 'La policía necesita una orden para registrar tu casa'
            : 'Police need a warrant to search your home',
          language === 'es'
            ? 'Puedes rechazar la entrada sin una orden'
            : 'You can refuse entry without a warrant'
        ],
        arrest: [
          language === 'es'
            ? 'Tienes derecho a permanecer en silencio'
            : 'You have the right to remain silent',
          language === 'es'
            ? 'Tienes derecho a un abogado'
            : 'You have the right to an attorney'
        ],
        questioning: [
          language === 'es'
            ? 'Puedes preguntar si puedes irte'
            : 'You can ask if you are free to leave',
          language === 'es'
            ? 'Puedes negarte a responder preguntas'
            : 'You can refuse to answer questions'
        ]
      },
      scripts: [
        {
          situation: language === 'es' ? 'Parada de Tráfico' : 'Traffic Stop',
          whatToSay: language === 'es' 
            ? 'Estoy ejerciendo mi derecho a permanecer en silencio'
            : 'I am exercising my right to remain silent',
          whatNotToSay: language === 'es'
            ? 'No admitas culpa ni proporciones información innecesaria'
            : 'Do not admit guilt or provide unnecessary information'
        }
      ],
      importantNotes: [
        language === 'es'
          ? `Las leyes de ${state} pueden tener disposiciones específicas`
          : `${state} laws may have specific provisions`
      ]
    };
  }
}
