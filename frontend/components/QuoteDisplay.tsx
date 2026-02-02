'use client';

import { useState, useEffect } from 'react';
import { api, Quote } from '@/lib/api';

export default function QuoteDisplay() {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuote = async () => {
      try {
        const data = await api.getRandomQuote();
        setQuote(data);
      } catch (error) {
        console.error('Failed to fetch quote:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuote();
  }, []);

  if (loading) {
    return (
      <div className="text-center animate-pulse">
        <p className="text-earth-600 italic">Loading inspiration...</p>
      </div>
    );
  }

  if (!quote) {
    return null;
  }

  return (
    <div className="text-center mb-8">
      <blockquote className="text-lg text-earth-700 italic">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      {quote.author && (
        <p className="text-sm text-earth-600 mt-2">— {quote.author}</p>
      )}
    </div>
  );
}
