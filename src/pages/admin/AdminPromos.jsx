import { useEffect, useState } from 'react';
import { api } from '../../api';

export default function AdminPromos() {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ code: '', discount_percent: '', expires_at: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    api.getPromos().then(r => setPromos(r.promos)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.code || !form.discount_percent) return alert('Code and discount are required');
    setSaving(true);
    try {
      await api.createPromo({
        code: form.code.toUpperCase(),
        discount_percent: parseFloat(form.discount_percent),
        expires_at: form.expires_at || null
      });
      setForm({ code: '', discount_percent: '', expires_at: '' });
      load();
    } catch (e) { alert(e.message); }
    finally { setSaving(false); }
  };

  const toggle = async (id, is_active) => {
    await api.togglePromo(id, is_active ? 0 : 1);
    load();
  };

  return (
    <div>
      <h2 className="admin-page-title">Promo Codes</h2>

      {/* Add Promo */}
      <div className="admin-card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 16 }}>Add New Promo Code</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 12, alignItems: 'flex-end' }}>
          <div className="input-group">
            <label>Code</label>
            <input
              value={form.code}
              onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
              placeholder="SUMMER25"
              style={{ textTransform: 'uppercase', letterSpacing: 1 }}
            />
          </div>
          <div className="input-group">
            <label>Discount %</label>
            <input
              type="number" min="1" max="100"
              value={form.discount_percent}
              onChange={e => setForm(f => ({ ...f, discount_percent: e.target.value }))}
              placeholder="25"
            />
          </div>
          <div className="input-group">
            <label>Expires At (optional)</label>
            <input
              type="date"
              value={form.expires_at}
              onChange={e => setForm(f => ({ ...f, expires_at: e.target.value }))}
            />
          </div>
          <button className="btn-primary" onClick={create} disabled={saving}>
            {saving ? '...' : 'Create'}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="admin-card">
        {loading ? <div className="loader"><div className="spinner" /></div> : (
          <table>
            <thead>
              <tr><th>Code</th><th>Discount</th><th>Expires</th><th>Status</th><th>Created</th><th>Action</th></tr>
            </thead>
            <tbody>
              {promos.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--gray-text)', padding: 32 }}>No promo codes yet</td></tr>
              )}
              {promos.map(p => (
                <tr key={p.id}>
                  <td><code style={{ fontSize: 13, letterSpacing: 1 }}>{p.code}</code></td>
                  <td style={{ color: 'var(--green)', fontWeight: 600 }}>{p.discount_percent}%</td>
                  <td style={{ color: 'var(--gray-text)' }}>{p.expires_at ? new Date(p.expires_at).toLocaleDateString('en-IN') : 'Never'}</td>
                  <td>
                    <span className={`badge ${p.is_active ? 'badge-green' : 'badge-gray'}`}>
                      {p.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ color: 'var(--gray-text)', fontSize: 12 }}>
                    {new Date(p.created_at).toLocaleDateString('en-IN')}
                  </td>
                  <td>
                    <button
                      onClick={() => toggle(p.id, p.is_active)}
                      style={{
                        fontSize: 12,
                        border: `1px solid ${p.is_active ? 'var(--red)' : 'var(--green)'}`,
                        color: p.is_active ? 'var(--red)' : 'var(--green)',
                        background: 'none', padding: '4px 10px', borderRadius: 3, cursor: 'pointer'
                      }}
                    >
                      {p.is_active ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
