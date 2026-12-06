import { prisma } from "../src/lib/prisma";
import { parseUserAgent } from "../src/lib/user-agent";

async function main() {
  const BATCH_SIZE = 100;
  let updated = 0;

  while (true) {
    const rows = await prisma.visitorLog.findMany({
      where: {
        browser: null,
        userAgent: { not: null },
      },
      select: {
        id: true,
        userAgent: true,
      },
      take: BATCH_SIZE,
    });

    if (rows.length === 0) break;

    await Promise.all(
      rows.map((row) => {
        const parsed = parseUserAgent(row.userAgent);
        return prisma.visitorLog.update({
          where: { id: row.id },
          data: {
            browser: parsed.browser,
            browserVersion: parsed.browserVersion,
            os: parsed.os,
          },
        });
      })
    );

    updated += rows.length;
  }

  console.log(`Backfilled UA metadata for ${updated} VisitorLog rows.`);
}

main()
  .catch((err) => {
    console.error("Backfill failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
