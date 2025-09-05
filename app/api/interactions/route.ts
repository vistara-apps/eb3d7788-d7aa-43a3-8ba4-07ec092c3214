import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { InteractionLog } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      userId, 
      location, 
      recordingUrl, 
      alertSent = false, 
      notes 
    } = body;

    if (!userId || !location) {
      return NextResponse.json({ 
        error: 'User ID and location are required' 
      }, { status: 400 });
    }

    const { data: interactionLog, error } = await supabase
      .from('interaction_logs')
      .insert({
        user_id: userId,
        timestamp: new Date().toISOString(),
        location: location,
        recording_url: recordingUrl || null,
        alert_sent: alertSent,
        notes: notes || null
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating interaction log:', error);
      return NextResponse.json({ 
        error: 'Failed to create interaction log' 
      }, { status: 500 });
    }

    return NextResponse.json({ 
      interactionLog 
    }, { status: 201 });

  } catch (error) {
    console.error('Error in POST /api/interactions:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const logId = searchParams.get('logId');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');

    if (logId) {
      // Get specific interaction log
      const { data: log, error } = await supabase
        .from('interaction_logs')
        .select('*')
        .eq('id', logId)
        .single();

      if (error) {
        console.error('Error fetching interaction log:', error);
        return NextResponse.json({ 
          error: 'Interaction log not found' 
        }, { status: 404 });
      }

      return NextResponse.json({ log });
    }

    if (userId) {
      // Get user's interaction logs
      const { data: logs, error, count } = await supabase
        .from('interaction_logs')
        .select('*', { count: 'exact' })
        .eq('user_id', userId)
        .order('timestamp', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        console.error('Error fetching interaction logs:', error);
        return NextResponse.json({ 
          error: 'Failed to fetch interaction logs' 
        }, { status: 500 });
      }

      return NextResponse.json({ 
        logs,
        total: count,
        hasMore: count ? count > offset + limit : false
      });
    }

    return NextResponse.json({ 
      error: 'User ID or Log ID is required' 
    }, { status: 400 });

  } catch (error) {
    console.error('Error in GET /api/interactions:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { logId, userId, ...updates } = body;

    if (!logId || !userId) {
      return NextResponse.json({ 
        error: 'Log ID and User ID are required' 
      }, { status: 400 });
    }

    const { data: updatedLog, error } = await supabase
      .from('interaction_logs')
      .update(updates)
      .eq('id', logId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error updating interaction log:', error);
      return NextResponse.json({ 
        error: 'Failed to update interaction log' 
      }, { status: 500 });
    }

    return NextResponse.json({ interactionLog: updatedLog });

  } catch (error) {
    console.error('Error in PUT /api/interactions:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const logId = searchParams.get('logId');
    const userId = searchParams.get('userId');

    if (!logId || !userId) {
      return NextResponse.json({ 
        error: 'Log ID and User ID are required' 
      }, { status: 400 });
    }

    const { error } = await supabase
      .from('interaction_logs')
      .delete()
      .eq('id', logId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error deleting interaction log:', error);
      return NextResponse.json({ 
        error: 'Failed to delete interaction log' 
      }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error in DELETE /api/interactions:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}
