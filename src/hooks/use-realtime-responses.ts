'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Response } from '@/types';

interface UseRealtimeResponsesOptions {
  projectId: string;
  onNewResponse?: (response: Response) => void;
  onResponseUpdated?: (response: Response) => void;
  enabled?: boolean;
}

export function useRealtimeResponses({
  projectId,
  onNewResponse,
  onResponseUpdated,
  enabled = true,
}: UseRealtimeResponsesOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const supabase = createClient();

  const subscribe = useCallback(() => {
    if (!enabled || !projectId) return;

    const channel = supabase
      .channel(`responses:${projectId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'responses',
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => {
          const newResponse = payload.new as Response;
          onNewResponse?.(newResponse);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'responses',
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => {
          // Handle response updates (e.g., completion)
          const updatedResponse = payload.new as Response;
          onResponseUpdated?.(updatedResponse);
          console.log('Response updated:', payload.new);
        }
      )
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, projectId, onNewResponse, onResponseUpdated, enabled]);

  useEffect(() => {
    const unsubscribe = subscribe();
    return () => {
      unsubscribe?.();
    };
  }, [subscribe]);

  return { isConnected };
}