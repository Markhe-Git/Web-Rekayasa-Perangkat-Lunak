import prisma from '@/lib/prisma';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') ?? '';
    const userId = searchParams.get('userId') ?? '';
    const search = (searchParams.get('search') ?? '').trim();

    const parsedUserId = userId ? Number(userId) : null;
    if (userId && (!Number.isInteger(parsedUserId) || parsedUserId <= 0)) {
      return Response.json({ Error: 'Parameter userId tidak valid.' }, { status: 400 });
    }

    const peminjaman = await prisma.peminjaman.findMany({
      where: {
        ...(status ? { StatusPeminjaman: status } : {}),
        ...(parsedUserId ? { IdUser: parsedUserId } : {}),
        ...(search
          ? {
              OR: [
                { TujuanPinjam: { contains: search } },
                { User: { Nama: { contains: search } } },
                { User: { Nim: { contains: search } } },
              ],
            }
          : {}),
      },
      include: {
        User: { select: { Nama: true, Nim: true, Email: true } },
        Admin: { select: { Nama: true } },
        DetailPeminjaman: { include: { Barang: { include: { Kategori: true } } } },
      },
      orderBy: { TglPengajuan: 'desc' },
    });

    return Response.json(peminjaman);
  } catch (error) {
    console.error('GET /api/peminjaman error:', error);
    return Response.json({ Error: 'Gagal memuat data peminjaman.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { IdUser, TglPinjam, TglRencanaKembali, TujuanPinjam, Items } = body;

    const trimmedTujuan = typeof TujuanPinjam === 'string' ? TujuanPinjam.trim() : '';
    const parsedUserId = Number(IdUser);

    if (!IdUser || !Number.isInteger(parsedUserId) || parsedUserId <= 0 || !TglPinjam || !TglRencanaKembali || !trimmedTujuan || !Array.isArray(Items) || !Items.length) {
      return Response.json({ Error: 'Semua field dan minimal 1 barang wajib diisi.' }, { status: 400 });
    }

    const tglPinjamDate = new Date(TglPinjam);
    const tglKembaliDate = new Date(TglRencanaKembali);

    if (Number.isNaN(tglPinjamDate.getTime()) || Number.isNaN(tglKembaliDate.getTime())) {
      return Response.json({ Error: 'Format tanggal peminjaman tidak valid.' }, { status: 400 });
    }

    if (tglKembaliDate <= tglPinjamDate) {
      return Response.json({ Error: 'Tanggal rencana kembali harus lebih lambat dari tanggal pinjam.' }, { status: 400 });
    }

    const uniqueItemIds = [...new Set(Items.map(Number))];
    if (uniqueItemIds.some((id) => !Number.isInteger(id) || id <= 0)) {
      return Response.json({ Error: 'Terdapat ID barang yang tidak valid.' }, { status: 400 });
    }

    const unavailable = await prisma.barang.findMany({
      where: { IdBarang: { in: uniqueItemIds }, Status: { not: 'Tersedia' } },
    });
    if (unavailable.length > 0) {
      const names = unavailable.map(b => b.NamaBarang).join(', ');
      return Response.json({ Error: `Barang tidak tersedia: ${names}` }, { status: 409 });
    }

    const peminjaman = await prisma.peminjaman.create({
      data: {
        IdUser: parsedUserId,
        TglPinjam: tglPinjamDate,
        TglRencanaKembali: tglKembaliDate,
        TujuanPinjam: trimmedTujuan,
        StatusPeminjaman: 'Pending',
        DetailPeminjaman: { createMany: { data: uniqueItemIds.map(id => ({ IdBarang: id })) } },
      },
      include: {
        User: { select: { Nama: true, Nim: true } },
        DetailPeminjaman: { include: { Barang: true } },
      },
    });

    return Response.json(peminjaman, { status: 201 });
  } catch (error) {
    console.error('POST /api/peminjaman error:', error);
    return Response.json({ Error: 'Gagal membuat pengajuan peminjaman.' }, { status: 500 });
  }
}
