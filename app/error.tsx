'use client';

import { Shield, RefreshCw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center space-y-6 max-w-md">
        <div className="p-4 glass-card rounded-full w-fit mx-auto">
          <Shield className="w-8 h-8 text-white" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white">
            Something went wrong
          </h2>
          <p className="text-white/70">
            We encountered an error while loading your rights guide. Please try again.
          </p>
        </div>

        <button
          onClick={reset}
          className="flex items-center gap-2 btn-primary mx-auto"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    </div>
  );
}
