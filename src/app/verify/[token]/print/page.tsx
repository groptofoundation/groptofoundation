import Link from "next/link";
import { notFound } from "next/navigation";
import CertificatePaper from "@/components/CertificatePaper";
import PrintCertificateButton from "@/components/PrintCertificateButton";
import { ContentText } from "@/components/WebsiteContent";
import { certificatePath, certificateQr } from "@/lib/certificate-paper";
import { canAccessAdminSection } from "@/lib/admin-access";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PrintCertificatePage({ params, searchParams }: { params: { token: string }; searchParams: { details?: string } }) {
  const staffCopy = searchParams.details === "staff";
  if (staffCopy) {
    const user = await getCurrentUser();
    if (!user || !canAccessAdminSection(user.roleName, "certificates")) notFound();
  }
  const certificate = await prisma.certificate.findUnique({ where: { token: params.token } });
  if (certificate?.status !== "ISSUED") notFound();
  const [qr, application] = await Promise.all([
    certificateQr(certificate.token),
    staffCopy && certificate.applicationId ? prisma.volunteerApplication.findUnique({
      where: { id: certificate.applicationId },
      select: { dateOfBirth: true, fatherName: true, residentialAddress: true },
    }) : null,
  ]);

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-8 print:min-h-0 print:bg-white print:p-0">
      <div className="mx-auto max-w-5xl print:max-w-none">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link href={certificatePath(certificate.token)} className="text-sm font-semibold text-brand-700">Back to certificate verification</Link>
          {staffCopy && <span className="text-xs font-semibold text-slate-600">Private staff copy</span>}
          <PrintCertificateButton />
        </div>
        <CertificatePaper
          {...certificate}
          {...qr}
          personalDetails={staffCopy ? application ?? {} : undefined}
          issueDate={formatDate(certificate.issueDate)}
          title={<ContentText field="certificate.certificate-of-appreciation-service" fallback="Certificate of Appreciation" />}
        />
      </div>
    </main>
  );
}
