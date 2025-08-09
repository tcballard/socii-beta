import { useEffect, useState } from 'react';
import { relay } from '../../lib/relay';

type StatusItem = { id: string; uid_hash: string; content: string; created_at: string; profiles?: { display_name?: string; avatar_url?: string } };

type Props = {
  identity: { pubHex: string; sec?: Uint8Array };
  refreshToken?: number;
};

export default function StatusFeed({ identity, refreshToken = 0 }: Props) {
  const [items, setItems] = useState<StatusItem[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await relay.statusList(identity.pubHex, identity.sec);
      setItems(res.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identity.pubHex, refreshToken]);

  return (
    <div className="card">
      <div className="row" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>Status Feed</h3>
        <button className="btn" onClick={load} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button>
      </div>
      {(!items || items.length === 0) && !loading && (
        <div className="muted" style={{ marginTop: 8 }}>No updates yet</div>
      )}
      <ul style={{ listStyle: 'none', padding: 0, marginTop: 8 }}>
        {items.map((it) => (
          <li key={it.id} className="card" style={{ marginBottom: 8 }}>
            <div className="row" style={{ marginBottom: 6 }}>
              {it.profiles?.avatar_url ? (
                <img src={it.profiles.avatar_url} alt="avatar" style={{ width: 32, height: 32, borderRadius: 2, border: '1px solid var(--border)' }} />
              ) : (
                <div style={{ width: 32, height: 32, borderRadius: 2, border: '1px solid var(--border)' }} />
              )}
              <div>
                <div style={{ fontWeight: 600 }}>{it.profiles?.display_name || 'Someone'}</div>
                <div className="muted" style={{ fontSize: 12 }}>{new Date(it.created_at).toLocaleString()}</div>
              </div>
            </div>
            <div>{it.content}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}


