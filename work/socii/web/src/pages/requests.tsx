import { useEffect, useState } from 'react';
import { useMounted } from '../lib/useMounted';
import { getOrCreateIdentity } from '../lib/identity';
import { relay } from '../lib/relay';

export default function Requests() {
  const mounted = useMounted();
  const [{ pubHex, sec }] = useState(() => getOrCreateIdentity());
  const [requests, setRequests] = useState<Array<{ id:string; requester_uid_hash:string; profiles?:{ display_name?:string; avatar_url?:string } }>>([]);

  const load = async () => {
    const res = await relay.contactRequestsIncoming(pubHex, sec);
    setRequests(res.requests);
  };

  useEffect(()=>{ if(mounted) load(); /* eslint-disable-next-line */ }, [mounted]);
  if (!mounted) return null;

  return (
    <main className="stack">
      <h2>Contact Requests</h2>
      <ul style={{ listStyle:'none', padding:0 }}>
        {requests.map(r => (
          <li key={r.id} className="card" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div style={{ display:'flex', gap:8, alignItems:'center' }}>
              {r.profiles?.avatar_url ? (
                <img src={r.profiles.avatar_url} alt="avatar" style={{ width:32, height:32, borderRadius:2, border:'1px solid var(--border)' }} />
              ) : (
                <div style={{ width:32, height:32, borderRadius:2, border:'1px solid var(--border)', background:'#f5f5f5' }} />
              )}
              <div>
                <div style={{ fontWeight:600 }}>{r.profiles?.display_name || r.requester_uid_hash}</div>
                <div className="muted" style={{ fontSize:12 }}>{r.requester_uid_hash}</div>
              </div>
            </div>
            <button className="btn" onClick={async ()=>{ await relay.contactRequestAccept(r.id, pubHex, sec); load(); }}>Accept</button>
          </li>
        ))}
      </ul>
    </main>
  );
}


