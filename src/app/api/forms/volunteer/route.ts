import { attemptVolunteerEmail, queueVolunteerEmail } from "@/lib/volunteer-email.mjs";
import { parseVolunteerCertificateDetails, volunteerCertificateFields } from "@/lib/volunteer-certificate-details";
import { readPublicForm } from "@/lib/public-form";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    const body = await readPublicForm(req, ["opportunityId", "applicantName", "email", "phone", "skills", "availability", "preferredLocation", "notes", ...volunteerCertificateFields]);
    if (!body) return NextResponse.json({ error: "Please enter valid form details." }, { status: 400 });
    const {
      opportunityId,
      applicantName,
      email,
      phone,
      skills,
      availability,
      preferredLocation,
      notes,
    } = body;

    if (!applicantName || !email || !phone) {
      return NextResponse.json(
        { error: "Name, email, and phone are required." },
        { status: 400 }
      );
    }

    const certificateDetails = parseVolunteerCertificateDetails(body);
    if (!certificateDetails.fields) return NextResponse.json({ error: certificateDetails.error }, { status: 400 });

    if (opportunityId && (!/^[a-f0-9]{24}$/i.test(opportunityId) || !await prisma.volunteerOpportunity.findUnique({ where: { id: opportunityId, status: "OPEN" }, select: { id: true } }))) {
      return NextResponse.json({ error: "This volunteer opportunity is unavailable." }, { status: 400 });
    }

    const { application, emailJob } = await prisma.$transaction(async (tx) => {
      // 1. Find or create Contact in CRM
      const contact = await tx.contact.upsert({
        where: { email: email.toLowerCase() },
        update: {},
        create: {
          name: applicantName.trim(),
          email: email.toLowerCase().trim(),
          phone: phone.trim(),
          type: "VOLUNTEER",
          notes: `Volunteer application for location: ${preferredLocation || "Not specified"}`,
        },
      });

      // 2. Create Volunteer Application
      const application = await tx.volunteerApplication.create({
        data: {
          opportunityId: opportunityId || null,
          applicantName: applicantName.trim(),
          email: email.toLowerCase().trim(),
          phone: phone.trim(),
          skills: skills || "General Support",
          availability: availability || "Flexible",
          preferredLocation: preferredLocation || "Delhi NCR",
          ...certificateDetails.fields,
          notes: notes || null,
          stage: "NEW",
        },
      });

      // 3. Create CRM Lead for Coordinator
      const lead = await tx.crmLead.create({
        data: {
          contactId: contact.id,
          title: `Volunteer Application: ${applicantName} (${skills || "General"})`,
          source: "VOLUNTEER_FORM",
          stage: "NEW",
          priority: "MEDIUM",
          notes: [`Availability: ${availability || "Flexible"}`, `Location: ${preferredLocation || "Delhi NCR"}`, notes].filter(Boolean).join("\n"),
        },
      });

      // 4. Log CRM activity
      await tx.crmActivity.create({
        data: {
          contactId: contact.id,
          leadId: lead.id,
          type: "NOTE",
          description: `Submitted volunteer application for ${preferredLocation}.`,
          performedBy: "Website Application Form",
        },
      });

      const emailJob = await queueVolunteerEmail(tx, "APPLICATION_RECEIVED", application);
      return { application, emailJob };
    });

    await attemptVolunteerEmail(prisma, emailJob.id);

    // 5. Audit Log
    await logAudit({
      userName: applicantName,
      action: "CREATE",
      module: "VOLUNTEERS",
      recordId: application.id,
      details: { email, phone, location: preferredLocation },
    });

    return NextResponse.json({
      success: true,
      message: "Application submitted successfully! Our volunteer coordinator will reach out shortly.",
      applicationId: application.id,
    });
  } catch (error) {
    console.error("Volunteer form error:", error);
    return NextResponse.json(
      { error: "Failed to submit application. Please try again." },
      { status: 500 }
    );
  }
}

