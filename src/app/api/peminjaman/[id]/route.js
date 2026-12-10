import prisma from '@/lib/prisma';

const parsePeminjamanId = (id) => {
  const num = Number(id);
  return Number.isInteger(num) && num > 0 ? num : null;
};

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const peminjamanId = parsePeminjamanId(id);
    if (!peminjamanId) return Response.json({ Error: 'ID peminjaman tidak valid.' }, { status: 400 });

    const peminjaman = await prisma.peminjaman.findUnique({
      where: { IdPeminjaman: peminjamanId },
      include: {
        User: { select: { Nama: true, Nim: true, Email: true } },
        Admin: { select: { Nama: true } },
        DetailPeminjaman: { include: { Barang: { include: { Kategori: true } } } },
      },
    });

    if (!peminjaman) return Response.json({ Error: 'Peminjaman tidak ditemukan.' }, { status: 404 });
    return Response.json(peminjaman);
  } catch (error) {
    console.error('GET /api/peminjaman/[id] error:', error);
    return Response.json({ Error: 'Gagal mengambil detail peminjaman.' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const peminjamanId = parsePeminjamanId(id);
    if (!peminjamanId) return Response.json({ Error: 'ID peminjaman tidak valid.' }, { status: 400 });

    const body = await request.json();
    const { Action, IdAdminApproval, CatatanAdmin, CatatanKondisiKembali } = body;
    const sanitizedCatatan = typeof CatatanAdmin === 'string' ? CatatanAdmin.trim() : CatatanAdmin;

    const current = await prisma.peminjaman.findUnique({
      where: { IdPeminjaman: peminjamanId },
      include: { DetailPeminjaman: true },
    });
    if (!current) return Response.json({ Error: 'Peminjaman tidak ditemukan.' }, { status: 404 });

    if (Action === 'Approve') {
      if (current.StatusPeminjaman !== 'Pending') return Response.json({ Error: 'Hanya peminjaman Pending yang bisa disetujui.' }, { status: 400 });

      await prisma.$transaction([
        prisma.peminjaman.update({
          where: { IdPeminjaman: peminjamanId },
          data: { StatusPeminjaman: 'Approved', IdAdminApproval: Number(IdAdminApproval), CatatanAdmin: sanitizedCatatan },
        }),
        ...current.DetailPeminjaman.map(d =>
          prisma.barang.update({ where: { IdBarang: d.IdBarang }, data: { Status: 'Dipinjam' } })
        ),
      ]);
    } else if (Action === 'Reject') {
      if (current.StatusPeminjaman !== 'Pending') return Response.json({ Error: 'Hanya peminjaman Pending yang bisa ditolak.' }, { status: 400 });

      await prisma.peminjaman.update({
        where: { IdPeminjaman: peminjamanId },
        data: { StatusPeminjaman: 'Rejected', IdAdminApproval: Number(IdAdminApproval), CatatanAdmin: sanitizedCatatan },
      });
    } else if (Action === 'Complete') {
      if (current.StatusPeminjaman !== 'Approved') return Response.json({ Error: 'Hanya peminjaman Approved yang bisa diselesaikan.' }, { status: 400 });

      const detailUpdates = CatatanKondisiKembali
        ? Object.entries(CatatanKondisiKembali).map(([idDetail, catatan]) =>
            prisma.detailPeminjaman.update({
              where: { IdDetail: Number(idDetail) },
              data: { CatatanKondisiKembali: typeof catatan === 'string' ? catatan.trim() : catatan },
            })
          )
        : [];

      await prisma.$transaction([
        prisma.peminjaman.update({
          where: { IdPeminjaman: peminjamanId },
          data: { StatusPeminjaman: 'Completed', TglRealisasiKembali: new Date() },
        }),
        ...current.DetailPeminjaman.map(d =>
          prisma.barang.update({ where: { IdBarang: d.IdBarang }, data: { Status: 'Tersedia' } })
        ),
        ...detailUpdates,
      ]);
    } else if (Action === 'Cancel') {
      if (current.StatusPeminjaman !== 'Pending') return Response.json({ Error: 'Hanya peminjaman Pending yang bisa dibatalkan.' }, { status: 400 });
      if (body.IdUser && current.IdUser !== Number(body.IdUser)) {
        return Response.json({ Error: 'Anda tidak dapat membatalkan pengajuan peminjaman milik pengguna lain.' }, { status: 403 });
      }
      await prisma.peminjaman.update({ where: { IdPeminjaman: peminjamanId }, data: { StatusPeminjaman: 'Cancelled' } });
    } else {
      return Response.json({ Error: 'Action tidak valid.' }, { status: 400 });
    }

    const updated = await prisma.peminjaman.findUnique({
      where: { IdPeminjaman: peminjamanId },
      include: { User: { select: { Nama: true, Nim: true } }, Admin: { select: { Nama: true } }, DetailPeminjaman: { include: { Barang: true } } },
    });
    return Response.json(updated);
  } catch (error) {
    console.error('PUT /api/peminjaman/[id] error:', error);
    return Response.json({ Error: 'Gagal memproses transaksi peminjaman.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const peminjamanId = parsePeminjamanId(id);
    if (!peminjamanId) return Response.json({ Error: 'ID peminjaman tidak valid.' }, { status: 400 });

    const peminjaman = await prisma.peminjaman.findUnique({ where: { IdPeminjaman: peminjamanId } });
    if (!peminjaman) return Response.json({ Error: 'Peminjaman tidak ditemukan.' }, { status: 404 });
    if (peminjaman.StatusPeminjaman === 'Approved') {
      return Response.json({ Error: 'Peminjaman berstatus Disetujui (Approved) masih berlangsung. Selesaikan pengembalian barang terlebih dahulu sebelum menghapus record.' }, { status: 400 });
    }

    await prisma.peminjaman.delete({ where: { IdPeminjaman: peminjamanId } });
    return Response.json({ Message: 'Record peminjaman berhasil dihapus.' });
  } catch (error) {
    console.error('DELETE /api/peminjaman/[id] error:', error);
    return Response.json({ Error: 'Gagal menghapus record peminjaman.' }, { status: 500 });
  }
}
