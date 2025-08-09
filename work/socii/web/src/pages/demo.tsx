import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { getOrCreateIdentity, fromHex } from '../lib/identity';
import nacl from 'tweetnacl';
import { relay } from '../lib/relay';

import InviteOverlay from '../components/demo/InviteOverlay';
import ProfileCard from '../components/demo/ProfileCard';
import Composer from '../components/demo/Composer';
import StatusFeed from '../components/demo/StatusFeed';
import PendingRequests from '../components/demo/PendingRequests';
import EventsPanel from '../components/demo/EventsPanel';

export default function DemoPage() {
  const router = useRouter();
  const [{ pubHex, sec }, setId] = useState(() => getOrCreateIdentity());
  const [initialized, setInitialized] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');

  // Attempt one-time registration with relay (ed25519 + x25519)
  useEffect(() => {
    setId(getOrCreateIdentity());
  }, []);

  useEffect(() => {
    const run = async () => {
      try {
        // Derive x25519 keypair deterministically from stored seed if present
        let x25519PubHex = '';
        let x25519SecHex = '';
        if (typeof window !== 'undefined') {
          const seedHex = localStorage.getItem('socii_web_seed_hex');
          if (seedHex && seedHex.length >= 64) {
            const seed = fromHex(seedHex);
            const xkp = nacl.box.keyPair.fromSecretKey(seed);
            const toHex = (bytes: Uint8Array) => Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
            x25519PubHex = toHex(xkp.publicKey);
            x25519SecHex = toHex(xkp.secretKey);
          }
        }
        if (pubHex && sec && x25519PubHex && x25519SecHex) {
          await relay.register({ ed25519: pubHex, x25519: x25519PubHex, uidHash: pubHex });
        }
      } catch {
        // Non-fatal for demo, continue
      } finally {
        setInitialized(true);
      }
    };
    run();
  }, [pubHex, sec]);

  // Handle invite=CODE in query
  useEffect(() => {
    const code = (router.query?.invite as string) || '';
    if (code) {
      setInviteCode(code);
      setInviteOpen(true);
    }
  }, [router.query]);

  const identity = useMemo(() => ({ pubHex, sec }), [pubHex, sec]);

  const [refreshToken, setRefreshToken] = useState(0);
  const triggerRefresh = () => setRefreshToken((x) => x + 1);

  if (!initialized) {
    return (
      <main className="stack" style={{ padding: 24 }}>
        <h2>Loading demo…</h2>
      </main>
    );
  }

  return (
    <main className="stack" style={{ padding: 24, gap: 24 }}>
      <header className="row" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0 }}>Socii Demo</h2>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn" onClick={() => setInviteOpen(true)}>Have an invite?</button>
        </div>
      </header>

      <section className="row" style={{ alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 320px', minWidth: 300 }}>
          <ProfileCard identity={identity} onProfileUpdated={triggerRefresh} />
        </div>
        <div style={{ flex: '2 1 520px', minWidth: 360 }}>
          <Composer identity={identity} onPosted={triggerRefresh} />
          <div style={{ height: 16 }} />
          <StatusFeed identity={identity} refreshToken={refreshToken} />
        </div>
        <div style={{ flex: '1 1 320px', minWidth: 300 }}>
          <PendingRequests identity={identity} onChange={triggerRefresh} />
          <div style={{ height: 16 }} />
          <EventsPanel identity={identity} />
        </div>
      </section>

      <InviteOverlay
        isOpen={inviteOpen}
        initialCode={inviteCode}
        onClose={() => setInviteOpen(false)}
        identity={identity}
      />
    </main>
  );
}


