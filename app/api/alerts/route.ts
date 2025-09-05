import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, location, message, contactIds } = body;

    if (!userId || !location) {
      return NextResponse.json({ 
        error: 'User ID and location are required' 
      }, { status: 400 });
    }

    // Get user's alert contacts
    const { data: contacts, error: contactsError } = await supabase
      .from('alert_contacts')
      .select('*')
      .eq('user_id', userId)
      .in('id', contactIds || []);

    if (contactsError) {
      console.error('Error fetching contacts:', contactsError);
      return NextResponse.json({ 
        error: 'Failed to fetch contacts' 
      }, { status: 500 });
    }

    if (!contacts || contacts.length === 0) {
      return NextResponse.json({ 
        error: 'No valid contacts found' 
      }, { status: 400 });
    }

    // Create interaction log
    const { data: interactionLog, error: logError } = await supabase
      .from('interaction_logs')
      .insert({
        user_id: userId,
        timestamp: new Date().toISOString(),
        location: location,
        alert_sent: true,
        notes: message || 'Emergency alert sent'
      })
      .select()
      .single();

    if (logError) {
      console.error('Error creating interaction log:', logError);
    }

    // In a real implementation, you would integrate with SMS/email services
    // For now, we'll simulate sending alerts
    const alertResults = await Promise.all(
      contacts.map(async (contact) => {
        try {
          // Simulate SMS/email sending
          await simulateAlertSending(contact, message, location);
          return { contactId: contact.id, success: true };
        } catch (error) {
          console.error(`Failed to send alert to ${contact.name}:`, error);
          return { contactId: contact.id, success: false, error: error.message };
        }
      })
    );

    const successCount = alertResults.filter(r => r.success).length;
    const failureCount = alertResults.filter(r => !r.success).length;

    return NextResponse.json({
      success: true,
      alertsSent: successCount,
      alertsFailed: failureCount,
      results: alertResults,
      interactionLogId: interactionLog?.id
    });

  } catch (error) {
    console.error('Error in POST /api/alerts:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

// Simulate alert sending (replace with real SMS/email service)
async function simulateAlertSending(contact: any, message: string, location: any) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const alertMessage = `
🚨 EMERGENCY ALERT 🚨

${message || 'Emergency situation - immediate assistance may be needed'}

Location: ${location.state || 'Unknown'}, ${location.city || 'Unknown'}
${location.coordinates ? `Coordinates: ${location.coordinates.lat}, ${location.coordinates.lng}` : ''}

Time: ${new Date().toLocaleString()}

This is an automated alert from KnowYourRights Card app.
  `.trim();

  // Log the alert (in production, send via SMS/email service)
  console.log(`Alert sent to ${contact.name} (${contact.phone}):`, alertMessage);
  
  // Simulate occasional failures
  if (Math.random() < 0.1) {
    throw new Error('Network timeout');
  }
  
  return true;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ 
        error: 'User ID is required' 
      }, { status: 400 });
    }

    // Get user's alert contacts
    const { data: contacts, error } = await supabase
      .from('alert_contacts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching alert contacts:', error);
      return NextResponse.json({ 
        error: 'Failed to fetch alert contacts' 
      }, { status: 500 });
    }

    return NextResponse.json({ contacts });
  } catch (error) {
    console.error('Error in GET /api/alerts:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}
