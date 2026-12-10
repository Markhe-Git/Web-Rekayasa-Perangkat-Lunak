import prisma from '@/lib/prisma';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get('search') ?? '').trim();
    const kategori = searchParams.get('kategori') ?? '';
    const status = searchParams.get('status') ?? '';

    const kategoriId = kategori ? Number(kategori) : null;
    if (kategori && (!Number.isInteger(kategoriId) || kategoriId <= 0)) {
      return Response.json({ Error: 'Parameter kategori tidak valid.' }, { status: 400 });
    }

    const barang = await prisma.barang.findMany({
      where: {
        ...(search ? { OR: [{ NamaBarang: { contains: search } }, { KodeInventaris: { contains: search } }] } : {}),
        ...(kategoriId ? { IdKategori: kategoriId } : {}),
        ...(status ? { Status: status } : {}),
      },
      include: {
        Kategori: true,
        DetailPeminjaman: {
          where: {
            Peminjaman: { StatusPeminjaman: 'Approved' },
          },
          include: {
            Peminjaman: {
              include: {
                User: { select: { Nama: true, Nim: true } },
              },
            },
          },
        },
      },
      orderBy: { IdBarang: 'asc' },
    });

    return Response.json(barang);
  } catch (error) {
    console.error('GET /api/barang error:', error);
    return Response.json({ Error: 'Gagal memuat data barang.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { IdKategori, KodeInventaris, NamaBarang, Kondisi, Status } = body;

    const trimmedKode = typeof KodeInventaris === 'string' ? KodeInventaris.trim() : '';
    const trimmedNama = typeof NamaBarang === 'string' ? NamaBarang.trim() : '';
    const kategoriId = Number(IdKategori);

    if (!IdKategori || !Number.isInteger(kategoriId) || kategoriId <= 0 || !trimmedKode || !trimmedNama) {
      return Response.json({ Error: 'Kategori, kode inventaris, dan nama barang wajib diisi.' }, { status: 400 });
    }

    const existing = await prisma.barang.findUnique({ where: { KodeInventaris: trimmedKode } });
    if (existing) return Response.json({ Error: 'Kode inventaris sudah digunakan.' }, { status: 409 });

    const barang = await prisma.barang.create({
      data: {
        IdKategori: kategoriId,
        KodeInventaris: trimmedKode,
        NamaBarang: trimmedNama,
        Kondisi: Kondisi ?? 'Baik',
        Status: Status ?? 'Tersedia',
      },
      include: { Kategori: true },
    });

    return Response.json(barang, { status: 201 });
  } catch (error) {
    if (error?.code === 'P2002') {
      return Response.json({ Error: 'Kode inventaris sudah digunakan.' }, { status: 409 });
    }
    console.error('POST /api/barang error:', error);
    return Response.json({ Error: 'Gagal menambahkan barang.' }, { status: 500 });
  }
}
