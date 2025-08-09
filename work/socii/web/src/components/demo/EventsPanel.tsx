import { useEffect, useState } from 'react';
import { relay } from '../../lib/relay';

type EventItem = { id: string; owner_uid_hash: string; title: string; event_time: string; location?: string; description?: string };

type Props = {
  identity: { pubHex: string; sec?: Uint8Array };
};

export default function EventsPanel({ identity }: Props) {
  const [items, setItems] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [when, setWhen] = useState('');
  const [location, setLocation] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await relay.eventsList(identity.pubHex, identity.sec);
      setItems(res.events || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identity.pubHex]);

  const create = async () => {
    if (!title.trim() || !when.trim()) return;
    await relay.eventsCreate({ title: title.trim(), event_time: new Date(when).toISOString(), location: location.trim() || undefined }, identity.pubHex, identity.sec);
    setTitle('');
    setWhen('');
    setLocation('');
    await load();
  };

  const rsvp = async (id: string, status: 'going'|'maybe'|'no') => {
    await relay.eventsRsvp(id, status, identity.pubHex, identity.sec);
    await load();
  };

  return (
    <div className="card">
      <div className="row" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>Events</h3>
        <button className="btn" onClick={load} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button>
      </div>
      <div className="row" style={{ gap: 8, marginTop: 8 }}>
        <input className="input" placeholder="Event title" value={title} onChange={(e)=>setTitle(e.target.value)} />
        <input className="input" type="datetime-local" value={when} onChange={(e)=>setWhen(e.target.value)} />
      </div>
      <div className="row" style={{ gap: 8, marginTop: 8 }}>
        <input className="input" placeholder="Location (optional)" value={location} onChange={(e)=>setLocation(e.target.value)} />
        <button className="btn primary" onClick={create}>Create</button>
      </div>

      {(!items || items.length === 0) && !loading && (
        <div className="muted" style={{ marginTop: 8 }}>No events yet</div>
      )}
      <ul style={{ listStyle: 'none', padding: 0, marginTop: 8 }}>
        {items.map((it) => (
          <li key={it.id} className="card" style={{ marginBottom: 8 }}>
            <div style={{ fontWeight: 600 }}>{it.title}</div>
            <div className="muted" style={{ fontSize: 12 }}>{new Date(it.event_time).toLocaleString()} {it.location ? `• ${it.location}` : ''}</div>
            <div className="row" style={{ gap: 8, marginTop: 8 }}>
              <button className="btn" onClick={()=>rsvp(it.id,'going')}>Going</button>
              <button className="btn" onClick={()=>rsvp(it.id,'maybe')}>Maybe</button>
              <button className="btn" onClick={()=>rsvp(it.id,'no')}>No</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}


