import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getCurrentLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation is not supported'));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000 // 5 minutes
    });
  });
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

export function generateCardId(): string {
  return `card_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function generateLogId(): string {
  return `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export async function shareContent(content: {
  title: string;
  text: string;
  url?: string;
}): Promise<void> {
  if (typeof window === 'undefined') {
    return;
  }
  
  if (navigator.share) {
    try {
      await navigator.share(content);
    } catch (error) {
      console.error('Error sharing:', error);
      // Fallback to clipboard
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${content.title}\n\n${content.text}\n\n${content.url || ''}`);
      }
    }
  } else {
    // Fallback to clipboard
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${content.title}\n\n${content.text}\n\n${content.url || ''}`);
    }
  }
}

export function detectUserState(): string {
  // This would typically use IP geolocation or GPS
  // For demo purposes, return a default state
  return 'California';
}

export function vibrate(pattern: number | number[] = 200): void {
  if (typeof window !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}
