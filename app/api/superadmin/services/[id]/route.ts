import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminActor, isSuperAdmin } from '@/lib/admin';
import { getSql } from '@/lib/neon';

const serviceUpdateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  description: z.string().trim().optional().or(z.literal('')),
  price: z.coerce.number().nonnegative('Price must be zero or greater'),
  category: z.string().trim().optional().or(z.literal('')),
  isActive: z.boolean().default(true),
  cemeteryId: z.string().uuid().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminActor();

    if (!admin || !isSuperAdmin(admin)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const data = serviceUpdateSchema.parse(body);
    const sql = getSql();

    const updated = await sql`
      UPDATE "Service"
      SET
        name = ${data.name},
        description = ${data.description?.trim() || null},
        price = ${data.price},
        category = ${data.category?.trim() || 'general'},
        "isActive" = ${data.isActive},
        "cemeteryId" = ${data.cemeteryId ?? null},
        "updatedAt" = NOW()
      WHERE id = ${id}
      RETURNING
        id,
        name,
        description,
        price,
        category,
        "isActive",
        "cemeteryId",
        "createdAt",
        "updatedAt"
    `;

    if (!updated[0]) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    return NextResponse.json(
      { service: updated[0], message: 'Service updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Update superadmin service error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminActor();

    if (!admin || !isSuperAdmin(admin)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;
    const sql = getSql();

    await sql`
      DELETE FROM "Service"
      WHERE id = ${id}
    `;

    return NextResponse.json(
      { message: 'Service deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete superadmin service error:', error);
    return NextResponse.json(
      {
        error:
          'Layanan masih digunakan oleh satu atau lebih pemesanan sehingga tidak dapat dihapus.',
      },
      { status: 400 }
    );
  }
}
