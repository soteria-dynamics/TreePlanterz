'use client';

import { useAuth } from '@/lib/auth-context';
import QuoteDisplay from '@/components/QuoteDisplay';
import Leaderboard from '@/components/Leaderboard';
import LoginForm from '@/components/LoginForm';
import EntryForm from '@/components/EntryForm';
import ShiftDisplay from '@/components/ShiftDisplay';

export default function Home() {
  const { planter, isLoading } = useAuth();

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-forest-50 to-earth-50 flex items-center justify-center">
        <div className="text-forest-600">Loading...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-forest-50 to-earth-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-forest-800 mb-4">
            TreePlanterz
          </h1>
          <QuoteDisplay />
        </header>

        {planter && (
          <div className="mb-8">
            <ShiftDisplay />
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {planter ? (
            <EntryForm />
          ) : (
            <LoginForm />
          )}

          <Leaderboard />
        </div>
      </div>
    </main>
  );
}
