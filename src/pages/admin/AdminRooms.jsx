import { useEffect, useState } from 'react';
import { api } from '../../api';

const EMPTY_ROOM = { name: '', type: 'studio', description: '', price_per_night: '', max_guests: 2, amenities: '', image_url: '', is_active: 1 };

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | {room}
  const [form, setForm] = useState(EMPTY_ROOM);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api.getRooms().then(r => setRooms(r.rooms)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(EMPTY_ROOM); setModal('add'); };
  const openEdit = (room) => {
    setForm({ ...room, amenities: room.amenities.join(', ') });
    setModal(room);
  };

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        price_per_night: parseFloat(form.price_per_night),
        amenities: form.amenities.split(',').map(a => a.trim()).filter(Boolean)
      };
      if (modal === 'add') {
        await api.createRoom(payload);
      } else {
        await api.updateRoom(modal.id, payload);
      }
      load();
      setModal(null);
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (id) => {
    if (!window.confirm('Deactivate this room?')) return;
    await api.deleteRoom(id);
    load();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 className="admin-page-title" style={{ marginBottom: 0 }}>Rooms</h2>
        <button className="btn-primary" onClick={openAdd}>+ Add Room</button>
      </div>

      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {rooms.map(room => (
            <div key={room.id} className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
              <img src={room.image_url} alt={room.name} style={{ width: '100%', height: 160, objectFit: 'cover' }} />
              <div style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>{room.name}</h4>
                  <span className={`badge ${room.is_active ? 'badge-green' : 'badge-red'}`}>
                    {room.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--gray-text)', marginBottom: 8 }}>{room.description}</p>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--navy)', marginBottom: 12 }}>
                  ₹{room.price_per_night?.toLocaleString('en-IN')} / night
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn-outline-gold" style={{ flex: 1, padding: '7px', fontSize: 12 }} onClick={() => openEdit(room)}>Edit</button>
                  <button
                    onClick={() => deactivate(room.id)}
                    style={{ flex: 1, padding: '7px 14px', border: '1.5px solid var(--red)', borderRadius: 4, color: 'var(--red)', background: 'none', fontSize: 12, cursor: 'pointer' }}
                  >
                    Deactivate
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 20 }}>
              {modal === 'add' ? 'Add New Room' : 'Edit Room'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="input-group">
                  <label>Room Name</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="input-group">
                  <label>Type</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                    style={{ border: '1px solid var(--gray-mid)', borderRadius: 4, padding: '10px 12px' }}>
                    {['studio', 'suite', 'deluxe', 'standard'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="input-group">
                <label>Description</label>
                <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="input-group">
                  <label>Price per Night (₹)</label>
                  <input type="number" value={form.price_per_night} onChange={e => setForm(f => ({ ...f, price_per_night: e.target.value }))} />
                </div>
                <div className="input-group">
                  <label>Max Guests</label>
                  <input type="number" value={form.max_guests} onChange={e => setForm(f => ({ ...f, max_guests: e.target.value }))} />
                </div>
              </div>
              <div className="input-group">
                <label>Amenities (comma separated)</label>
                <input value={form.amenities} onChange={e => setForm(f => ({ ...f, amenities: e.target.value }))} placeholder="WiFi, AC, TV" />
              </div>
              <div className="input-group">
                <label>Image URL</label>
                <input value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} />
              </div>
              <button className="btn-primary" style={{ justifyContent: 'center' }} onClick={save} disabled={saving}>
                {saving ? 'Saving...' : 'Save Room'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
