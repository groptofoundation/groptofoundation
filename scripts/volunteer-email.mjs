import { PrismaClient } from "@prisma/client";
import { createVolunteerMailTransport, deliverVolunteerEmail } from "../src/lib/volunteer-email.mjs";

const smtp = createVolunteerMailTransport();
if (!smtp) {
  console.error("Set SMTP_USER and SMTP_APP_PASSWORD in .env before running this command.");
  process.exitCode = 1;
} else if (process.argv.includes("--verify")) {
  try {
    await smtp.transport.verify();
    console.log("Gmail SMTP authentication succeeded. No email was sent.");
  } catch (error) {
    console.error("SMTP verification failed.", error?.code || "SMTP_ERROR");
    process.exitCode = 1;
  }
} else {
  const db = new PrismaClient();
  try {
    const pending = await db.volunteerEmail.findMany({
      where: { status: { in: ["PENDING", "SENDING"] }, nextAttemptAt: { lte: new Date() } },
      orderBy: { createdAt: "asc" },
      take: 50,
      select: { id: true },
    });
    const results = { sent: 0, pending: 0, skipped: 0, unconfigured: 0 };
    for (const job of pending) {
      results[await deliverVolunteerEmail(db, job.id, smtp)]++;
    }
    console.log("Volunteer email retry:", results);
    if (results.pending) process.exitCode = 1;
  } catch (error) {
    console.error("Volunteer email retry failed.", error?.code || "RETRY_ERROR");
    process.exitCode = 1;
  } finally {
    await db.$disconnect();
  }
}
