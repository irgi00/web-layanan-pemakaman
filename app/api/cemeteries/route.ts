import { NextRequest, NextResponse } from 'next/server';
import { getSql } from '@/lib/neon';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const pageParam = Number.parseInt(searchParams.get('page') || '1', 10);
    const limitParam = Number.parseInt(searchParams.get('limit') || '10', 10);
    const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? limitParam : 10;
    const skip = (page - 1) * limit;

    const country = searchParams.get('country')?.trim() || null;
    const island = searchParams.get('island')?.trim() || null;
    const province = searchParams.get('province')?.trim() || null;
    const city = searchParams.get('city')?.trim() || null;
    const sql = getSql();

    const [cemeteries, totalRows] = await Promise.all([
      sql`
        SELECT
          c.id,
          c.name,
          c.location,
          c.address,
          c.country,
          c.island,
          c.province,
          c.city,
          c.latitude,
          c.longitude,
          c.description,
          COALESCE(p.total_plots, 0)::int AS "totalPlots",
          COALESCE(p.available_plots, 0)::int AS "availablePlots",
          c."pricePerPlot",
          c."imageUrl",
          c."contactEmail",
          c."contactPhone"
        FROM "Cemetery" c
        LEFT JOIN (
          SELECT
            "cemeteryId",
            COUNT(*)::int AS total_plots,
            COUNT(*) FILTER (WHERE status = 'available')::int AS available_plots
          FROM "Plot"
          GROUP BY "cemeteryId"
        ) p ON p."cemeteryId" = c.id
        WHERE c.status = 'active'
          AND (${country}::text IS NULL OR c.country = ${country})
          AND (${island}::text IS NULL OR c.island = ${island})
          AND (${province}::text IS NULL OR c.province = ${province})
          AND (${city}::text IS NULL OR c.city = ${city})
        ORDER BY c."createdAt" DESC
        LIMIT ${limit}
        OFFSET ${skip}
      `,
      sql`
        SELECT COUNT(*)::int AS total
        FROM "Cemetery"
        WHERE status = 'active'
          AND (${country}::text IS NULL OR country = ${country})
          AND (${island}::text IS NULL OR island = ${island})
          AND (${province}::text IS NULL OR province = ${province})
          AND (${city}::text IS NULL OR city = ${city})
      `,
    ]);
    const total = totalRows[0]?.total ?? 0;

    return NextResponse.json(
      {
        cemeteries,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get cemeteries error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
