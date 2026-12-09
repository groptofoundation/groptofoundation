import nodemailer from "nodemailer";

/** @typedef {"APPLICATION_RECEIVED" | "APPLICATION_APPROVED" | "CERTIFICATE_ISSUED"} VolunteerEmailEvent */
/** @typedef {{ id: string; email: string; applicantName: string }} VolunteerRecipient */
/** @typedef {import("@prisma/client").Prisma.TransactionClient} Transaction */
/** @typedef {import("@prisma/client").PrismaClient} PrismaClient */
/** @typedef {import("@prisma/client").VolunteerEmail} VolunteerEmail */

const leaseDuration = 2 * 60_000;

/** @param {Transaction} tx @param {VolunteerEmailEvent} event @param {VolunteerRecipient} application @param {string} [certificateToken] */
export async function queueVolunteerEmail(tx, event, application, certificateToken) {
  const id = event + ":" + application.id;
  return tx.volunteerEmail.upsert({
    where: { id },
    update: {},
    create: {
      id,
      event,
      applicationId: application.id,
      recipient: application.email,
      recipientName: application.applicantName,
      certificateToken,
    },
    select: { id: true },
  });
}

export function createVolunteerMailTransport() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_APP_PASSWORD?.replace(/\s/g, "");
  if (!user || !pass) return null;
  const port = Number(process.env.SMTP_PORT || 465);

  return {
    user,
    transport: nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: { user, pass },
      connectionTimeout: 8_000,
      greetingTimeout: 5_000,
      socketTimeout: 8_000,
      disableFileAccess: true,
      disableUrlAccess: true,
    }),
  };
}

/** @param {VolunteerEmail} message */
function messageContent(message) {
  const greeting = "Hello " + message.recipientName + ",";
  const footer = "Gropto Foundation";
  switch (message.event) {
    case "APPLICATION_RECEIVED":
      return {
        subject: "Volunteer application received | Gropto Foundation",
        text: [greeting, "We received your volunteer application. It is under review. We will email you when its status changes to approved.", footer].join("\n\n"),
      };
    case "APPLICATION_APPROVED":
      return {
        subject: "Volunteer application approved | Gropto Foundation",
        text: [greeting, "Your volunteer application has been approved. Our volunteer team will share the next steps.", footer].join("\n\n"),
      };
    case "CERTIFICATE_ISSUED": {
      if (!message.certificateToken) throw new Error("Certificate number missing.");
      const url = new URL("/verify/" + encodeURIComponent(message.certificateToken) + "/print", process.env.NEXT_PUBLIC_SITE_URL || "https://groptofoundation.org");
      return {
        subject: "Your volunteer certificate is ready | Gropto Foundation",
        text: [greeting, "Your volunteer certificate has been issued.", "Certificate number: " + message.certificateToken, "View or save as PDF: " + url.href, footer].join("\n\n"),
      };
    }
    default:
      throw new Error("Unknown volunteer email event.");
  }
}

/**
 * Attempts one due email. A lease prevents simultaneous requests from sending it twice.
 * @param {PrismaClient} db
 * @param {string} id
 * @param {ReturnType<typeof createVolunteerMailTransport>} smtp
 */
export async function deliverVolunteerEmail(db, id, smtp = createVolunteerMailTransport()) {
  if (!smtp) return "unconfigured";
  const now = new Date();
  const lease = new Date(now.valueOf() + leaseDuration);
  const claimed = await db.volunteerEmail.updateMany({
    where: { id, status: { in: ["PENDING", "SENDING"] }, nextAttemptAt: { lte: now } },
    data: { status: "SENDING", nextAttemptAt: lease, attempts: { increment: 1 } },
  });
  if (!claimed.count) return "skipped";

  const message = await db.volunteerEmail.findUniqueOrThrow({ where: { id } });
  const claim = { id, status: "SENDING", nextAttemptAt: lease };
  try {
    const result = await smtp.transport.sendMail({
      from: { name: "Gropto Foundation", address: smtp.user },
      to: { name: message.recipientName, address: message.recipient },
      messageId: "<" + id.replace(/:/g, ".") + "@groptofoundation.org>",
      ...messageContent(message),
    });
    if (Array.isArray(result.accepted) && !result.accepted.length) throw new Error("SMTP rejected recipient.");
  } catch (failure) {
    const delay = Math.min(60 * 60_000, 60_000 * 2 ** Math.min(message.attempts - 1, 6));
    await db.volunteerEmail.updateMany({
      where: claim,
      data: { status: "PENDING", nextAttemptAt: new Date(Date.now() + delay) },
    });
    const code = failure instanceof Error && "code" in failure ? failure.code : undefined;
    console.warn("Volunteer email queued for retry.", typeof code === "string" ? code : "DELIVERY_FAILED");
    return "pending";
  }

  await db.volunteerEmail.updateMany({
    where: claim,
    data: { status: "SENT", sentAt: new Date() },
  });
  return "sent";
}

/** @param {PrismaClient} db @param {string} id */
export async function attemptVolunteerEmail(db, id) {
  try {
    await deliverVolunteerEmail(db, id);
  } catch {
    console.warn("Volunteer email delivery did not complete. The outbox entry remains available.");
  }
}
