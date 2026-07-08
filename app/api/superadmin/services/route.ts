import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminActor, isSuperAdmin } from '@/lib/admin';
import { getSql } from '@/lib/neon';

const serviceSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  description: z.string().trim().optional().or(z.literal('')),
  price: z.coerce.number().nonnegative('Price must be zero or greater'),
  category: z.string().trim().optional().or(z.literal('')),
  isActive: z.boolean().default(true),
  cemeteryId: z.string().uuid('Cemetery is required'),
});

export async function GET(request: NextRequest) {
  try {
    const admin = await getAdminActor();

    if (!admin || !isSuperAdmin(admin)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const cemeteryId = searchParams.get('cemeteryId');
    const sql = getSql();

    const services = cemeteryId
      ? await sql`
          SELECT
            s.id,
            s.name,
            s.description,
            s.price,
            s.category,
            s."isActive",
            s."cemeteryId",
            c.name AS "cemeteryName",
            s."createdAt",
            s."updatedAt"
          FROM "Service" s
          LEFT JOIN "Cemetery" c ON c.id = s."cemeteryId"
          WHERE s."cemeteryId" = ${cemeteryId}
          ORDER BY s.name ASC
        `
      : await sql`
          SELECT
            s.id,
            s.name,
            s.description,
            s.price,
            s.category,
            s."isActive",
            s."cemeteryId",
            c.name AS "cemeteryName",
            s."createdAt",
            s."updatedAt"
          FROM "Service" s
          LEFT JOIN "Cemetery" c ON c.id = s."cemeteryId"
          ORDER BY s.name ASC
        `;

    return NextResponse.json({ services }, { status: 200 });
  } catch (error) {
    console.error('Get superadmin services error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminActor();

    if (!admin || !isSuperAdmin(admin)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const data = serviceSchema.parse(body);
    const sql = getSql();

    const inserted = await sql`
      INSERT INTO "Service" (
        id,
        "cemeteryId",
        name,
        description,
        price,
        category,
        "isActive",
        "createdAt",
        "updatedAt"
      )
      VALUES (
        gen_random_uuid(),
        ${data.cemeteryId},
        ${data.name},
        ${data.description?.trim() || null},
        ${data.price},
        ${data.category?.trim() || 'general'},
        ${data.isActive},
        NOW(),
        NOW()
      )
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

    return NextResponse.json(
      { service: inserted[0], message: 'Service created successfully' },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Create superadmin service error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
