import prisma from '@/lib/prisma';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get('search') ?? '').trim();

    const users = await prisma.users.findMany({
      where: search ? {
        OR: [
          { Nama: { contains: search } },
          { Nim: { contains: search } },
          { Email: { contains: search } },
        ],
      } : undefined,
      orderBy: { CreatedAt: 'desc' },
      select: { IdUser: true, Nim: true, Nama: true, Email: true, Role: true, CreatedAt: true },
    });

    return Response.json(users);
  } catch (error) {
    console.error('GET /api/users error:', error);
    return Response.json({ Error: 'Gagal memuat data pengguna.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { Nim, Nama, Email, Password, Role } = body;

    const trimmedNim = typeof Nim === 'string' ? Nim.trim() : '';
    const trimmedNama = typeof Nama === 'string' ? Nama.trim() : '';
    const trimmedEmail = typeof Email === 'string' ? Email.trim().toLowerCase() : '';

    if (!trimmedNim || !trimmedNama || !trimmedEmail || typeof Password !== 'string' || !Password.trim()) {
      return Response.json({ Error: 'Semua field wajib diisi.' }, { status: 400 });
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return Response.json({ Error: 'Format email tidak valid.' }, { status: 400 });
    }

    const existing = await prisma.users.findFirst({ where: { OR: [{ Nim: trimmedNim }, { Email: trimmedEmail }] } });
    if (existing) {
      return Response.json({ Error: 'NIM atau Email sudah terdaftar.' }, { status: 409 });
    }

    const user = await prisma.users.create({
      data: { Nim: trimmedNim, Nama: trimmedNama, Email: trimmedEmail, Password, Role: Role ?? 'Anggota' },
    });

    const { Password: _omitted, ...safeUser } = user;
    return Response.json(safeUser, { status: 201 });
  } catch (error) {
    if (error?.code === 'P2002') {
      return Response.json({ Error: 'NIM atau Email sudah terdaftar.' }, { status: 409 });
    }
    console.error('POST /api/users error:', error);
    return Response.json({ Error: 'Gagal menambahkan pengguna.' }, { status: 500 });
  }
}
