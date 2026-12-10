import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as loginRoute from '@/app/api/auth/login/route';
import * as registerRoute from '@/app/api/auth/register/route';
import * as barangCollection from '@/app/api/barang/route';
import * as barangItem from '@/app/api/barang/[id]/route';
import * as peminjamanCollection from '@/app/api/peminjaman/route';
import * as peminjamanItem from '@/app/api/peminjaman/[id]/route';
import * as usersCollection from '@/app/api/users/route';
import * as userItem from '@/app/api/users/[id]/route';

const prismaMock = vi.hoisted(() => ({
  users: {
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  barang: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  peminjaman: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  detailPeminjaman: {
    findFirst: vi.fn(),
    update: vi.fn(),
  },
  $transaction: vi.fn((promises) => Promise.all(promises)),
}));

vi.mock('@/lib/prisma', () => ({ default: prismaMock }));

const makeRequest = (url, body) => ({
  url,
  json: vi.fn().mockResolvedValue(body),
});

const itemParams = (id) => ({ params: Promise.resolve({ id }) });

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Project Review Audit Fixes & Search Feature Suite (16 Tests)', () => {
  it('1. Login POST rejects whitespace-only identifier with 400 without querying DB', async () => {
    const res = await loginRoute.POST(makeRequest('http://localhost/api/auth/login', {
      identifier: '   ',
      password: 'secret',
    }));
    expect(res.status).toBe(400);
    expect(prismaMock.users.findFirst).not.toHaveBeenCalled();
  });

  it('2. Register POST rejects whitespace-only Nama and invalid email domain with 400', async () => {
    const resSpace = await registerRoute.POST(makeRequest('http://localhost/api/auth/register', {
      Nim: '241001', Nama: '   ', Email: 'valid@himtika.or.id', Password: 'Password1!',
    }));
    expect(resSpace.status).toBe(400);

    const resEmail = await registerRoute.POST(makeRequest('http://localhost/api/auth/register', {
      Nim: '241001', Nama: 'Budi', Email: 'budi@invalid', Password: 'Password1!',
    }));
    expect(resEmail.status).toBe(400);
  });

  it('3. Barang GET returns 400 for non-numeric kategori query param', async () => {
    const res = await barangCollection.GET(makeRequest('http://localhost/api/barang?kategori=abc'));
    expect(res.status).toBe(400);
    expect(prismaMock.barang.findMany).not.toHaveBeenCalled();
  });

  it('4. Barang GET catches DB error and returns 500 JSON consistently', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    prismaMock.barang.findMany.mockRejectedValue(new Error('DB connection error'));
    const res = await barangCollection.GET(makeRequest('http://localhost/api/barang'));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.Error).toBeTruthy();
  });

  it('5. Barang POST trims KodeInventaris before duplicate uniqueness check', async () => {
    prismaMock.barang.findUnique.mockResolvedValue({ IdBarang: 1, KodeInventaris: 'INV-01' });
    const res = await barangCollection.POST(makeRequest('http://localhost/api/barang', {
      IdKategori: 1, KodeInventaris: '  INV-01  ', NamaBarang: 'Proyektor',
    }));
    expect(prismaMock.barang.findUnique).toHaveBeenCalledWith({ where: { KodeInventaris: 'INV-01' } });
    expect(res.status).toBe(409);
  });

  it('6. Barang [id] returns 400 on non-numeric id for GET, PUT, and DELETE', async () => {
    const getRes = await barangItem.GET(makeRequest('http://localhost/api/barang/abc'), itemParams('abc'));
    const putRes = await barangItem.PUT(makeRequest('http://localhost/api/barang/abc', { NamaBarang: 'Tes' }), itemParams('abc'));
    const delRes = await barangItem.DELETE(makeRequest('http://localhost/api/barang/abc'), itemParams('abc'));
    expect(getRes.status).toBe(400);
    expect(putRes.status).toBe(400);
    expect(delRes.status).toBe(400);
  });

  it('7. Barang [id] PUT rejects whitespace-only NamaBarang and trims valid updates', async () => {
    const badRes = await barangItem.PUT(makeRequest('http://localhost/api/barang/4', {
      NamaBarang: '   ',
    }), itemParams('4'));
    expect(badRes.status).toBe(400);

    prismaMock.barang.findFirst.mockResolvedValue(null);
    prismaMock.barang.update.mockResolvedValue({ IdBarang: 4, NamaBarang: 'Proyektor HD' });
    const okRes = await barangItem.PUT(makeRequest('http://localhost/api/barang/4', {
      KodeInventaris: '  INV-04  ', NamaBarang: '  Proyektor HD  ',
    }), itemParams('4'));
    expect(okRes.status).toBe(200);
    expect(prismaMock.barang.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ KodeInventaris: 'INV-04', NamaBarang: 'Proyektor HD' }),
    }));
  });

  it('8. Peminjaman GET supports search query across TujuanPinjam, User Nama, and NIM', async () => {
    prismaMock.peminjaman.findMany.mockResolvedValue([]);
    const res = await peminjamanCollection.GET(makeRequest('http://localhost/api/peminjaman?search=Seminar'));
    expect(res.status).toBe(200);
    expect(prismaMock.peminjaman.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        OR: [
          { TujuanPinjam: { contains: 'Seminar' } },
          { User: { Nama: { contains: 'Seminar' } } },
          { User: { Nim: { contains: 'Seminar' } } },
        ],
      }),
    }));
  });

  it('9. Peminjaman POST rejects whitespace-only TujuanPinjam with 400', async () => {
    const res = await peminjamanCollection.POST(makeRequest('http://localhost/api/peminjaman', {
      IdUser: 2, TglPinjam: '2026-11-01', TglRencanaKembali: '2026-11-03', TujuanPinjam: '   ', Items: [1],
    }));
    expect(res.status).toBe(400);
  });

  it('10. Peminjaman POST rejects TglRencanaKembali earlier than or equal to TglPinjam', async () => {
    const res = await peminjamanCollection.POST(makeRequest('http://localhost/api/peminjaman', {
      IdUser: 2, TglPinjam: '2026-11-05T10:00', TglRencanaKembali: '2026-11-03T10:00', TujuanPinjam: 'Rapat', Items: [1],
    }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.Error).toMatch(/lebih lambat/i);
  });

  it('11. Peminjaman POST rejects invalid date strings with 400', async () => {
    const res = await peminjamanCollection.POST(makeRequest('http://localhost/api/peminjaman', {
      IdUser: 2, TglPinjam: 'not-a-date', TglRencanaKembali: '2026-11-03', TujuanPinjam: 'Rapat', Items: [1],
    }));
    expect(res.status).toBe(400);
  });

  it('12. Peminjaman POST deduplicates duplicate item IDs before creating DetailPeminjaman', async () => {
    prismaMock.barang.findMany.mockResolvedValue([]);
    prismaMock.peminjaman.create.mockResolvedValue({ IdPeminjaman: 99, StatusPeminjaman: 'Pending' });
    const res = await peminjamanCollection.POST(makeRequest('http://localhost/api/peminjaman', {
      IdUser: 2, TglPinjam: '2026-11-01', TglRencanaKembali: '2026-11-03', TujuanPinjam: '  Rapat  ', Items: [5, 5, 6],
    }));
    expect(res.status).toBe(201);
    expect(prismaMock.peminjaman.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        TujuanPinjam: 'Rapat',
        DetailPeminjaman: { createMany: { data: [{ IdBarang: 5 }, { IdBarang: 6 }] } },
      }),
    }));
  });

  it('13. Peminjaman [id] returns 400 on invalid non-numeric id', async () => {
    const res = await peminjamanItem.PUT(makeRequest('http://localhost/api/peminjaman/xyz', { Action: 'Approve' }), itemParams('xyz'));
    expect(res.status).toBe(400);
  });

  it('14. Users POST rejects whitespace-only Nim/Nama/Email and invalid email format', async () => {
    const spaceRes = await usersCollection.POST(makeRequest('http://localhost/api/users', {
      Nim: '   ', Nama: 'Andi', Email: 'andi@example.com', Password: 'secret',
    }));
    expect(spaceRes.status).toBe(400);

    const emailRes = await usersCollection.POST(makeRequest('http://localhost/api/users', {
      Nim: '24001', Nama: 'Andi', Email: 'invalid-email', Password: 'secret',
    }));
    expect(emailRes.status).toBe(400);
  });

  it('15. Users POST omits Password field from 201 response payload', async () => {
    prismaMock.users.findFirst.mockResolvedValue(null);
    prismaMock.users.create.mockResolvedValue({
      IdUser: 12, Nim: '24001', Nama: 'Andi', Email: 'andi@example.com', Password: 'secret', Role: 'Anggota',
    });
    const res = await usersCollection.POST(makeRequest('http://localhost/api/users', {
      Nim: ' 24001 ', Nama: ' Andi ', Email: 'ANDI@example.com', Password: 'secret',
    }));
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.Password).toBeUndefined();
    expect(body.Email).toBe('andi@example.com');
  });

  it('16. Users [id] returns 400 on invalid id and rejects whitespace-only Password on PUT', async () => {
    const badIdRes = await userItem.DELETE(makeRequest('http://localhost/api/users/bad'), itemParams('bad'));
    expect(badIdRes.status).toBe(400);

    prismaMock.users.findFirst.mockResolvedValue(null);
    const badPassRes = await userItem.PUT(makeRequest('http://localhost/api/users/7', {
      Nim: '123', Nama: 'Andi', Email: 'andi@example.com', Role: 'Anggota', Password: '   ',
    }), itemParams('7'));
    expect(badPassRes.status).toBe(400);
  });
});
