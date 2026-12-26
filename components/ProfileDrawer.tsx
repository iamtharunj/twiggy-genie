'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api, type User } from './api';
import { ProfileFields, readProfile } from './ui';

type Coords = { lat: number; lng: number } | null;

export function ProfileDrawer({ user, onClose, onSaved, onSignOut }: { user: User; onClose: () => void; onSaved: () => Promise<void>; onSignOut: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [coords, setCoords] = useState<Coords>(user.lat != null && user.lng != null ? { lat: user.lat, lng: user.lng } : null);
  const [place, setPlace] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);

  function locate() {
    if (!navigator.geolocation) return setPlace('This browser cannot share a location.');
    setPlace('Finding you…');
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        if (c.latitude < 6 || c.latitude > 38 || c.longitude < 68 || c.longitude > 98) return setPlace('That location is outside India, so it was not used.');
        setCoords({ lat: c.latitude, lng: c.longitude });
        setPlace('Location added. Save to use it.');
      },
      () => setPlace('Could not get your location. Delivery times use the city centre.'),
      { timeout: 10_000 },
    );
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const p = readProfile(f);
    setBusy(true);
    setError('');
    setStatus('');
    try {
      // A new city makes the old pin wrong.
      const pin = p.city === user.city || coords?.lat !== user.lat ? coords : null;
      await api('me', 'PUT', { ...p, name: String(f.get('name')), address: String(f.get('address')) || null, lat: pin?.lat ?? null, lng: pin?.lng ?? null });
      setCoords(pin);
      await onSaved();
      setStatus('Saved.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} className="drawer" onClose={onClose} aria-labelledby="profile-title">
      <div className="drawer-head">
        <h2 id="profile-title">Your profile</h2>
        <button className="btn quiet" onClick={() => ref.current?.close()}>Close</button>
      </div>
      <form onSubmit={save}>
        <label className="field">Name<input name="name" defaultValue={user.name} maxLength={60} autoComplete="name" /></label>
        <ProfileFields value={{ diet: user.diet, city: user.city, budget: String(user.budget), allergens: user.allergens }} />
        <label className="field">Delivery address<textarea name="address" rows={2} maxLength={200} defaultValue={user.address ?? ''} autoComplete="street-address" /></label>
        <div className="row">
          <button type="button" className="btn" onClick={locate}>Use my location</button>
          {coords && <button type="button" className="btn quiet" onClick={() => { setCoords(null); setPlace('Location removed. Save to apply.'); }}>Remove location</button>}
        </div>
        <p className="hint" role="status">{place || (coords ? 'A location is saved for delivery times.' : '')}</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary wide" disabled={busy}>{busy ? 'Saving' : 'Save changes'}</button>
        <p role="status">{status}</p>
      </form>
      <Connect />
      <button className="btn" onClick={onSignOut}>{user.email ? 'Log out' : 'End guest session'}</button>
    </dialog>
  );
}

function Connect() {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const url = `${window.location.origin}/mcp`;
  const config = JSON.stringify({ mcpServers: { twiggy: { url, headers: { Authorization: `Bearer ${token || '<your token>'}` } } } }, null, 2);

  const create = async () => {
    setError('');
    try {
      setToken((await api<{ token: string }>('me/token', 'POST')).token);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const copy = (what: string, value: string) => (
    <button type="button" className="btn" onClick={() => navigator.clipboard.writeText(value).then(() => setCopied(what), () => setError('Copy failed. Select the text and copy it.'))}>
      {copied === what ? 'Copied' : `Copy ${what}`}
    </button>
  );

  return (
    <section className="connect" aria-labelledby="connect-title">
      <h3 id="connect-title">Connect your AI assistant</h3>
      <p className="hint">Order from Cursor, MCP Inspector or any MCP client. It gets your profile, your diet and your allergies.</p>
      <code>{url}</code>
      <div className="row">{copy('URL', url)}{!token && <button type="button" className="btn primary" onClick={create}>Create token</button>}</div>
      {token && (
        <>
          <p className="warn">This token can act as you. It is shown only now.</p>
          <code>{token}</code>
          <div className="row">{copy('token', token)}</div>
        </>
      )}
      <p className="hint">Cursor: add this to <b>mcp.json</b>. MCP Inspector: choose Streamable HTTP, enter the URL, and set the header <b>Authorization: Bearer token</b>.</p>
      <pre tabIndex={0}>{config}</pre>
      <div className="row">{copy('config', config)}</div>
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}
