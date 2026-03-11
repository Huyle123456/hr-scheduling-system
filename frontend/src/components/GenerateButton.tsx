'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { generateSchedule } from '@/lib/api';

interface Props {
  generatedBy?: 'ai' | 'fallback';
}

export function GenerateButton({ generatedBy }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSource, setLastSource] = useState<'ai' | 'fallback' | null>(generatedBy ?? null);
  const router = useRouter();

  async function handleGenerate() {
    setIsLoading(true);
    setError(null);
    try {
      const today = new Date().toISOString().split('T')[0];
      const res = await generateSchedule(today);
      setLastSource(res.data.generated_by);
      // Refresh the Server Component to re-fetch and display the new schedule
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-4">
      <button
        onClick={handleGenerate}
        disabled={isLoading}
        className="px-5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg
                   hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed
                   transition-colors flex items-center gap-2"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            Generating...
          </>
        ) : (
          'Generate Schedule'
        )}
      </button>

      {lastSource && !isLoading && (
        <span className={`text-xs px-2 py-1 rounded font-medium ${
          lastSource === 'ai'
            ? 'bg-green-100 text-green-700'
            : 'bg-orange-100 text-orange-700'
        }`}>
          {lastSource === 'ai' ? 'AI Generated' : 'Fallback Algorithm'}
        </span>
      )}

      {error && (
        <span className="text-xs text-red-600">{error}</span>
      )}
    </div>
  );
}
