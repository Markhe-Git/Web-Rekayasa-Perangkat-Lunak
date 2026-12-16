'use client';
import { useState, useEffect, useCallback } from 'react';
import ConfirmModal from '@/components/ConfirmModal';
import AppIcon from '@/components/AppIcon';

const STATUS_LABEL = {
  Pending: 'Menunggu',
  Approved: 'Disetujui',
  Rejected: 'Ditolak',
  Completed: 'Selesai',
  Cancelled: 'Dibatalkan',
};

const getDueBadge = (p) => {
  if (p.StatusPeminjaman !== 'Approved' || !p.TglRencanaKembali) return null;
  const diffMs = new Date(p.TglRencanaKembali).getTime() - Date.now();
  if (diffMs < 0) return { label: 'Terlambat', bg: 'var(--danger-light)', color: 'var(--danger)' };
  if (diffMs <= 24 * 60 * 60 * 1000) return { label: 'Jatuh Tempo ≤ 24j', bg: 'var(--warning-light)', color: 'var(--warning)' };
  return null;
};

function PeminjamanFormModal({ barangList, onClose, onSaved, currentUser }) {
  const [form, setForm] = useState({
    IdUser: String(currentUser?.IdUser || ''),
    TglPinjam: '',
    TglRencanaKembali: '',
    TujuanPinjam: '',
    Items: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const toggleBarang = (id) => {
    setForm(f => ({
      ...f,
      Items: f.Items.includes(id) ? f.Items.filter(i => i !== id) : [...f.Items, id],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTujuan = form.TujuanPinjam.trim();
    if (!trimmedTujuan) { setError('Tujuan peminjaman tidak boleh kosong.'); return; }
    if (!form.TglPinjam || !form.TglRencanaKembali) { setError('Tanggal pinjam dan rencana kembali wajib diisi.'); return; }
    if (new Date(form.TglRencanaKembali) <= new Date(form.TglPinjam)) {
      setError('Tanggal rencana kembali harus lebih lambat dari tanggal pinjam.');
      return;
    }
    if (!form.Items.length) { setError('Pilih minimal 1 barang.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/peminjaman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, TujuanPinjam: trimmedTujuan }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.Error ?? 'Terjadi kesalahan.'); return; }
      onSaved();
    } catch {
      setError('Gagal terhubung ke server. Silakan coba lagi.');
    } finally { setLoading(false); }
  };

  const availableBarang = barangList.filter(b => b.Status === 'Tersedia');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">Ajukan Peminjaman Barang</div>
          <button className="modal-close" onClick={onClose}><AppIcon name="close" size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error"><AppIcon name="warning" size={16} /> {error}</div>}
            <div className="form-group">
              <label className="form-label">Nama Peminjam</label>
              <input
                className="form-control"
                value={`${currentUser?.Nama || 'Anggota'} (${currentUser?.Nim || '-'})`}
                disabled
                readOnly
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tujuan Peminjaman</label>
              <textarea
                id="input-tujuan"
                className="form-control"
                value={form.TujuanPinjam}
                onChange={set('TujuanPinjam')}
                required
                placeholder="Sebutkan kegiatan atau tujuan peminjaman barang..."
              />
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Tanggal Pinjam</label>
                <input
                  id="input-tgl-pinjam"
                  className="form-control"
                  type="datetime-local"
                  value={form.TglPinjam}
                  onChange={set('TglPinjam')}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Rencana Pengembalian</label>
                <input
                  id="input-tgl-kembali"
                  className="form-control"
                  type="datetime-local"
                  value={form.TglRencanaKembali}
                  onChange={set('TglRencanaKembali')}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Pilih Barang ({form.Items.length} dipilih)</label>
              <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', maxHeight: 220, overflowY: 'auto', padding: 4 }}>
                {availableBarang.length === 0 ? (
                  <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
                    Tidak ada barang yang berstatus tersedia saat ini
                  </div>
                ) : availableBarang.map(b => (
                  <label
                    key={b.IdBarang}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 12px',
                      cursor: 'pointer',
                      borderRadius: 'var(--radius-sm)',
                      transition: 'var(--transition)',
                      background: form.Items.includes(b.IdBarang) ? 'var(--accent-light)' : 'transparent',
                    }}
                  >
                    <input
                      type="checkbox"
                      id={`barang-${b.IdBarang}`}
                      checked={form.Items.includes(b.IdBarang)}
                      onChange={() => toggleBarang(b.IdBarang)}
                      style={{ accentColor: 'var(--accent)', width: 16, height: 16 }}
                    />
                    <div>
                      <div style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500 }}>{b.NamaBarang}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{b.KodeInventaris} · {b.Kategori?.NamaKategori}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Batal</button>
            <button id="btn-submit-peminjaman" type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Mengirim...' : 'Kirim Pengajuan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DetailModalMember({ peminjaman, onClose }) {
  const p = peminjaman;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">Detail Peminjaman #{p.IdPeminjaman}</div>
          <button className="modal-close" onClick={onClose}><AppIcon name="close" size={16} /></button>
        </div>
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span className={`badge badge-${p.StatusPeminjaman.toLowerCase()}`}>{STATUS_LABEL[p.StatusPeminjaman]}</span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Diajukan {new Date(p.TglPengajuan).toLocaleString('id-ID')}</span>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Peminjam</div>
              <div className="detail-value">{p.User?.Nama} ({p.User?.Nim})</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Diproses Oleh</div>
              <div className="detail-value">{p.Admin?.Nama ?? 'Menunggu Verifikasi Admin'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Tanggal Pinjam</div>
              <div className="detail-value">{new Date(p.TglPinjam).toLocaleString('id-ID')}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Rencana Kembali</div>
              <div className="detail-value">{new Date(p.TglRencanaKembali).toLocaleString('id-ID')}</div>
            </div>
            {p.TglRealisasiKembali && (
              <div className="detail-item">
                <div className="detail-label">Realisasi Kembali</div>
                <div className="detail-value">{new Date(p.TglRealisasiKembali).toLocaleString('id-ID')}</div>
              </div>
            )}
            <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
              <div className="detail-label">Tujuan Peminjaman</div>
              <div className="detail-value">{p.TujuanPinjam}</div>
            </div>
          </div>

          <div>
            <div className="detail-label" style={{ marginBottom: 8 }}>Barang yang Dipinjam</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {p.DetailPeminjaman?.map(d => (
                <div key={d.IdDetail} style={{ background: 'var(--bg-primary)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{d.Barang?.NamaBarang}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{d.Barang?.KodeInventaris}</div>
                  {d.CatatanKondisiKembali && (
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}><AppIcon name="note" size={13} /> {d.CatatanKondisiKembali}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {p.CatatanAdmin && (
            <div style={{ background: 'var(--bg-primary)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
              <div className="detail-label" style={{ marginBottom: 4 }}>Catatan dari Admin</div>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{p.CatatanAdmin}</div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Tutup</button>
        </div>
      </div>
    </div>
  );
}

export default function PeminjamanMember({ currentUser }) {
  const [list, setList] = useState([]);
  const [barang, setBarang] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [detail, setDetail] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const fetchPeminjaman = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set('status', filterStatus);
      if (search.trim()) params.set('search', search.trim());
      const res = await fetch(`/api/peminjaman?${params}`);
      const data = await res.json();
      setList(res.ok && Array.isArray(data) ? data : []);
    } catch {
      setList([]);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, search]);

  useEffect(() => {
    fetch('/api/barang').then(r => r.json()).then(setBarang);
  }, []);

  useEffect(() => {
    fetchPeminjaman();
  }, [fetchPeminjaman]);

  const executeCancel = async () => {
    if (!confirmCancel) return;
    setCancelling(confirmCancel.IdPeminjaman);
    try {
      const res = await fetch(`/api/peminjaman/${confirmCancel.IdPeminjaman}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Action: 'Cancel' }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.Error ?? 'Gagal membatalkan.');
      else { setConfirmCancel(null); fetchPeminjaman(); }
    } finally {
      setCancelling(null);
    }
  };

  return (
    <div className="page-content">
      {modal && (
        <PeminjamanFormModal
          barangList={barang}
          currentUser={currentUser}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            fetchPeminjaman();
            fetch('/api/barang').then(r => r.json()).then(setBarang);
          }}
        />
      )}
      {detail && (
        <DetailModalMember
          peminjaman={detail}
          onClose={() => setDetail(null)}
        />
      )}

      {/* Modal Konfirmasi Batal Peminjaman */}
      <ConfirmModal
        isOpen={!!confirmCancel}
        onClose={() => setConfirmCancel(null)}
        onConfirm={executeCancel}
        title="Batalkan Peminjaman"
        message="Apakah Anda yakin ingin membatalkan pengajuan peminjaman ini?"
        details={confirmCancel ? (
          <div>
            <div><strong>Tujuan:</strong> {confirmCancel.TujuanPinjam}</div>
            <div><strong>Tanggal Pinjam:</strong> {new Date(confirmCancel.TglPinjam).toLocaleDateString('id-ID')}</div>
            <div><strong>Barang:</strong> {confirmCancel.DetailPeminjaman?.length ?? 0} unit</div>
          </div>
        ) : null}
        confirmText="Ya, Batalkan"
        confirmVariant="danger"
        icon="warning"
        loading={cancelling === confirmCancel?.IdPeminjaman}
      />

      <div className="page-header">
        <div className="page-title">Transaksi Peminjaman</div>
        <div className="page-subtitle">Ajukan peminjaman barang dan pantau status persetujuan</div>
      </div>

      <div className="page-body">
        <div className="toolbar">
          <div className="toolbar-left" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div className="search-wrapper">
              <span className="search-icon"><AppIcon name="search" size={16} /></span>
              <input
                id="search-peminjaman-member"
                className="search-input"
                placeholder="Cari peminjam, NIM, tujuan..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="tabs" style={{ marginBottom: 0 }}>
              {['', 'Pending', 'Approved', 'Completed', 'Rejected', 'Cancelled'].map(s => (
                <button
                  key={s}
                  id={`tab-${s || 'semua'}`}
                  className={`tab${filterStatus === s ? ' active' : ''}`}
                  onClick={() => setFilterStatus(s)}
                >
                  {s === '' ? 'Semua' : STATUS_LABEL[s]}
                </button>
              ))}
            </div>
            {(search || filterStatus) && (
              <button
                id="btn-reset-filter-peminjaman"
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => { setSearch(''); setFilterStatus(''); }}
              >
                Reset Filter
              </button>
            )}
          </div>
          <div className="toolbar-right">
            <button id="btn-ajukan-peminjaman" className="btn btn-primary" onClick={() => setModal(true)}>
              + Ajukan Peminjaman
            </button>
          </div>
        </div>

        <div className="card">
          <div className="table-wrapper">
            {loading ? (
              <div className="loading"><div className="spinner"></div> Memuat...</div>
            ) : list.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><AppIcon name="peminjaman" size={40} /></div>
                <div className="empty-state-text">Tidak ada data peminjaman</div>
                <div className="empty-state-sub">Belum ada pengajuan dengan filter ini</div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Peminjam</th>
                    <th>Tujuan</th>
                    <th>Tgl Pinjam</th>
                    <th>Rencana Kembali</th>
                    <th>Barang</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((p, i) => {
                    const isMyLoan = currentUser && p.IdUser === currentUser.IdUser;
                    const dueBadge = getDueBadge(p);
                    return (
                      <tr key={p.IdPeminjaman}>
                        <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{i + 1}</td>
                        <td>
                          <div style={{ fontWeight: 500 }}>
                            {p.User?.Nama} {isMyLoan && <span style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>(Saya)</span>}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.User?.Nim}</div>
                        </td>
                        <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.TujuanPinjam}
                        </td>
                        <td style={{ fontSize: 13 }}>{new Date(p.TglPinjam).toLocaleDateString('id-ID')}</td>
                        <td style={{ fontSize: 13 }}>
                          <div>{new Date(p.TglRencanaKembali).toLocaleDateString('id-ID')}</div>
                          {dueBadge && (
                            <span style={{ display: 'inline-block', marginTop: 2, fontSize: 11, fontWeight: 600, padding: '2px 6px', borderRadius: 4, background: dueBadge.bg, color: dueBadge.color }}>
                              {dueBadge.label}
                            </span>
                          )}
                        </td>
                        <td>
                          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                            {p.DetailPeminjaman?.length ?? 0} unit
                          </span>
                        </td>
                        <td>
                          <span className={`badge badge-${p.StatusPeminjaman.toLowerCase()}`}>
                            {STATUS_LABEL[p.StatusPeminjaman]}
                          </span>
                        </td>
                        <td>
                          <div className="action-btns">
                            <button className="btn btn-secondary btn-sm" onClick={() => setDetail(p)}>Detail</button>
                            {p.StatusPeminjaman === 'Pending' && isMyLoan && (
                              <button className="btn btn-warning btn-sm" onClick={() => setConfirmCancel(p)}>Batal</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
