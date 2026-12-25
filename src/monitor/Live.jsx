import { AuthenticateWithRedirectCallback, ClerkProvider, useClerk, useSession, useUser } from '@clerk/react';
import { useSignIn } from '@clerk/react/legacy';
import { useCallback, useEffect, useState } from 'react';
import Monitor from './Monitor.jsx';
import { readTimers } from './readTimers.js';

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const base = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;
const HOME = location.pathname;
const LEAVING = 'monitor.leaving';
const returning = new URLSearchParams(location.search).has('signed');

function Screen({ title, busy, children }) {
  return (
    <main className="signin" aria-busy={busy || undefined}>
      <div>
        <h1 role={busy ? 'status' : undefined}>{title}</h1>
        {children}
      </div>
    </main>
  );
}

// For steps that can hang without an error, such as a blocked or unreachable sign-in service.
function Waiting({ title, children }) {
  const [long, setLong] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLong(true), 15_000);
    return () => clearTimeout(timer);
  }, []);
  if (!long) return <Screen busy title={title}>{children}</Screen>;
  return (
    <Screen title="Sign-in isn’t answering">
      <p>Check your connection, then try again.</p>
      <button type="button" onClick={() => location.assign(HOME)}>Try again</button>
    </Screen>
  );
}

function SignIn() {
  const { signIn, isLoaded } = useSignIn();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const unknown = signIn?.firstFactorVerification?.error?.code === 'external_account_not_found';
  async function start() {
    setBusy(true);
    setFailed(false);
    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: `${location.origin}${HOME}?signed`,
        redirectUrlComplete: location.origin + HOME,
      });
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }
  return (
    <Screen title="TermFlow monitor">
      <p>For TermFlow admins. Sign in with the Google account you use for TermFlow.</p>
      <button type="button" onClick={start} disabled={!isLoaded || busy}>
        {busy ? 'Opening Google' : 'Continue with Google'}
      </button>
      {unknown && !busy && <p role="alert">That Google account isn’t in TermFlow. Try another one.</p>}
      {failed && <p role="alert">Google sign-in didn’t open. Try again.</p>}
    </Screen>
  );
}

// Back from Google.
function Returning() {
  const { session } = useSession();
  const inside = Boolean(session);
  // Clerk's own step has nothing to do for someone who is signed in already, and would wait forever.
  useEffect(() => {
    if (inside) location.replace(HOME);
  }, [inside]);
  return (
    <Waiting title="Signing you in">
      {/* Never makes a new TermFlow account: someone without one goes back to the sign-in screen. */}
      <AuthenticateWithRedirectCallback transferable={false} signInUrl={HOME} signUpUrl={HOME} signInForceRedirectUrl={HOME} />
    </Waiting>
  );
}

function Connected() {
  const { isLoaded, session } = useSession();
  const { user } = useUser();
  const { signOut } = useClerk();
  const id = session?.id;
  const [leaving, setLeaving] = useState(() => ({ id: sessionStorage.getItem(LEAVING), failed: true }));
  // Clerk hands out a new session object with every token. Reading again each time would restart the history.
  const read = useCallback(() => readTimers(base, anon, async options => (await window.Clerk.session?.getToken(options)) ?? null), []);
  if (!isLoaded) return <Waiting title="Opening the monitor" />;
  if (!id) return <SignIn />;
  // The data goes off the screen first: signing out needs the network, and can fail or hang.
  // Clerk reloads the page even after a failure, so the wish to leave is kept outside it.
  async function goOut() {
    sessionStorage.setItem(LEAVING, id);
    setLeaving({ id });
    const late = new Promise((_, reject) => setTimeout(reject, 10_000));
    try {
      await Promise.race([signOut(), late]);
    } catch {
      setLeaving({ id, failed: true });
    }
  }
  const leave = text => <button type="button" onClick={goOut}>{text}</button>;
  function stay() {
    sessionStorage.removeItem(LEAVING);
    setLeaving({});
  }
  if (leaving.id === id)
    return leaving.failed ? (
      <Screen title="Sign-out didn’t go through">
        <p role="alert">You’re still signed in on this browser. Check your connection, then try again.</p>
        {leave('Try again')}
        <button type="button" className="quiet" onClick={stay}>Stay signed in</button>
      </Screen>
    ) : (
      <Screen busy title="Signing you out" />
    );
  return (
    <Monitor
      key={id}
      liveRead={read}
      account={leave('Sign out')}
      refused={
        <Screen title="This account can’t open the monitor">
          <p role="alert">
            You’re signed in as {user?.primaryEmailAddress?.emailAddress}. Ask a TermFlow superadmin for a role that can see job
            health, or use another account.
          </p>
          {leave('Use another account')}
        </Screen>
      }
    />
  );
}

export default function Live() {
  if (!key || !anon || !base)
    return (
      <Screen title="The live monitor isn’t set up here">
        <p><a href="monitor.html?sample">See it with made-up data</a></p>
      </Screen>
    );
  return (
    <ClerkProvider publishableKey={key} afterSignOutUrl={HOME} signInUrl={HOME} signUpUrl={HOME} prefetchUI={false} telemetry={false}>
      {returning ? <Returning /> : <Connected />}
    </ClerkProvider>
  );
}
