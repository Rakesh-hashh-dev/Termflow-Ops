import { ClerkProvider, SignIn, UserButton, useSession } from '@clerk/react';
import { useCallback } from 'react';
import Monitor from './Monitor.jsx';
import { readTimers } from './readTimers.js';

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const base = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;

function Connected() {
  const { isLoaded, session } = useSession();
  const read = useCallback(async () => readTimers(base, anon, await session.getToken()), [session]);
  if (!isLoaded) return <p role="status">Checking sign-in…</p>;
  if (!session)
    return (
      <div className="signin">
        <SignIn routing="hash" forceRedirectUrl={location.pathname + '?live'} />
      </div>
    );
  return <Monitor key={session.id} liveRead={read} account={<UserButton />} />;
}
export default function Live() {
  if (!key || !anon || !base)
    return (
      <main className="signin">
        <p>
          Live monitoring is not configured. <a href="monitor.html">View sample data</a>
        </p>
      </main>
    );
  return (
    <ClerkProvider publishableKey={key} afterSignOutUrl={location.pathname + '?live'}>
      <Connected />
    </ClerkProvider>
  );
}
