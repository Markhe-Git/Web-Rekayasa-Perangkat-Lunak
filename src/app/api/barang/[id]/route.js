import prisma from '@/lib/prisma';

const parseBarangId = (id) => {
  const num = Number(id);
  return Number.isInteger(num) && num > 0 ? num : null;
};

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const barangId = parseBarangId(id);
    if (!barangId) return Response.json({ Error: 'ID barang tidak valid.' }, { status: 400 });

    const barang = await prisma.barang.findUnique({
      where: { IdBarang: barangId },
      include: {
        Kategori: true,
        DetailPeminjaman: { include: { Peminjaman: { include: { User: { select: { Nama: true, Nim: true } } } } } },
      },
    });

    if (!barang) return Response.json({ Error: 'Barang tidak ditemukan.' }, { status: 404 });
    return Response.json(barang);
  } catch (error) {
    console.error('GET /api/barang/[id] error:', error);
    return Response.json({ Error: 'Gagal mengambil detail barang.' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const barangId = parseBarangId(id);
    if (!barangId) return Response.json({ Error: 'ID barang tidak valid.' }, { status: 400 });

    const body = await request.json();
    const { IdKategori, KodeInventaris, NamaBarang, Kondisi, Status } = body;

    const trimmedKode = KodeInventaris !== undefined ? String(KodeInventaris).trim() : undefined;
    const trimmedNama = NamaBarang !== undefined ? String(NamaBarang).trim() : undefined;

    if (trimmedKode !== undefined && !trimmedKode) {
      return Response.json({ Error: 'Kode inventaris tidak boleh kosong.' }, { status: 400 });
    }
    if (trimmedNama !== undefined && !trimmedNama) {
      return Response.json({ Error: 'Nama barang tidak boleh kosong.' }, { status: 400 });
    }

    if (trimmedKode) {
      const existing = await prisma.barang.findFirst({
        where: { KodeInventaris: trimmedKode, NOT: { IdBarang: barangId } },
      });
      if (existing) return Response.json({ Error: 'Kode inventaris sudah digunakan.' }, { status: 409 });
    }

    const barang = await prisma.barang.update({
      where: { IdBarang: barangId },
      data: {
        ...(IdKategori ? { IdKategori: Number(IdKategori) } : {}),
        ...(trimmedKode ? { KodeInventaris: trimmedKode } : {}),
        ...(trimmedNama ? { NamaBarang: trimmedNama } : {}),
        ...(Kondisi ? { Kondisi } : {}),
        ...(Status ? { Status } : {}),
      },
      include: { Kategori: true },
    });

    return Response.json(barang);
  } catch (error) {
    if (error?.code === 'P2002') {
      return Response.json({ Error: 'Kode inventaris sudah digunakan.' }, { status: 409 });
    }
    console.error('PUT /api/barang/[id] error:', error);
    return Response.json({ Error: 'Gagal memperbarui data barang.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const barangId = parseBarangId(id);
    if (!barangId) return Response.json({ Error: 'ID barang tidak valid.' }, { status: 400 });

    const inUse = await prisma.detailPeminjaman.findFirst({
      where: { IdBarang: barangId, Peminjaman: { StatusPeminjaman: { in: ['Pending', 'Approved'] } } },
    });
    if (inUse) return Response.json({ Error: 'Barang sedang dalam peminjaman aktif, tidak dapat dihapus.' }, { status: 400 });

    await prisma.barang.delete({ where: { IdBarang: barangId } });
    return Response.json({ Message: 'Barang berhasil dihapus.' });
  } catch (error) {
    console.error('DELETE /api/barang/[id] error:', error);
    return Response.json({ Error: 'Gagal menghapus barang.' }, { status: 500 });
  }
}
