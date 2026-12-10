import prisma from '@/lib/prisma';

const parseUserId = (id) => {
  const num = Number(id);
  return Number.isInteger(num) && num > 0 ? num : null;
};

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const userId = parseUserId(id);
    if (!userId) return Response.json({ Error: 'ID user tidak valid.' }, { status: 400 });

    const user = await prisma.users.findUnique({
      where: { IdUser: userId },
      select: { IdUser: true, Nim: true, Nama: true, Email: true, Role: true, CreatedAt: true },
    });

    if (!user) return Response.json({ Error: 'User tidak ditemukan.' }, { status: 404 });
    return Response.json(user);
  } catch (error) {
    console.error('GET /api/users/[id] error:', error);
    return Response.json({ Error: 'Gagal mengambil data pengguna.' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const userId = parseUserId(id);
    if (!userId) return Response.json({ Error: 'ID user tidak valid.' }, { status: 400 });

    const body = await request.json();
    const { Nim, Nama, Email, Password, OldPassword, Role } = body;

    const trimmedNim = typeof Nim === 'string' ? Nim.trim() : Nim;
    const trimmedNama = typeof Nama === 'string' ? Nama.trim() : Nama;
    const trimmedEmail = typeof Email === 'string' ? Email.trim().toLowerCase() : Email;

    if ((trimmedNim !== undefined && !trimmedNim) || (trimmedNama !== undefined && !trimmedNama) || (trimmedEmail !== undefined && !trimmedEmail)) {
      return Response.json({ Error: 'NIM, Nama, dan Email tidak boleh kosong.' }, { status: 400 });
    }

    const existing = await prisma.users.findFirst({
      where: { OR: [{ Nim: trimmedNim }, { Email: trimmedEmail }], NOT: { IdUser: userId } },
    });
    if (existing) return Response.json({ Error: 'NIM atau Email sudah digunakan.' }, { status: 409 });

    const updateData = { Nim: trimmedNim, Nama: trimmedNama, Email: trimmedEmail, Role };
    if (Password) {
      if (typeof Password === 'string' && !Password.trim()) {
        return Response.json({ Error: 'Password baru tidak boleh hanya spasi.' }, { status: 400 });
      }
      if (OldPassword) {
        const currentUserRecord = await prisma.users.findUnique({
          where: { IdUser: userId },
          select: { Password: true },
        });
        if (!currentUserRecord || currentUserRecord.Password !== OldPassword) {
          return Response.json({ Error: 'Password lama yang Anda masukkan salah.' }, { status: 400 });
        }
      }
      updateData.Password = Password;
    }

    const user = await prisma.users.update({ where: { IdUser: userId }, data: updateData });
    const { Password: _omitted, ...safeUser } = user;
    return Response.json(safeUser);
  } catch (error) {
    if (error?.code === 'P2002') {
      return Response.json({ Error: 'NIM atau Email sudah digunakan.' }, { status: 409 });
    }
    console.error('PUT /api/users/[id] error:', error);
    return Response.json({ Error: 'Gagal memperbarui data pengguna.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const userId = parseUserId(id);
    if (!userId) return Response.json({ Error: 'ID user tidak valid.' }, { status: 400 });

    const hasPeminjaman = await prisma.peminjaman.findFirst({
      where: { OR: [{ IdUser: userId }, { IdAdminApproval: userId }] },
    });
    if (hasPeminjaman) return Response.json({ Error: 'User memiliki data peminjaman, tidak dapat dihapus.' }, { status: 400 });

    await prisma.users.delete({ where: { IdUser: userId } });
    return Response.json({ Message: 'User berhasil dihapus.' });
  } catch (error) {
    console.error('DELETE /api/users/[id] error:', error);
    return Response.json({ Error: 'Gagal menghapus pengguna.' }, { status: 500 });
  }
}
