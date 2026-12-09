import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, CheckCircle2, Printer } from "lucide-react";
import CertificatePaper from "@/components/CertificatePaper";
import { ContentText } from "@/components/WebsiteContent";
import PublicLayout from "@/components/PublicLayout";
import { certificatePath, certificateQr } from "@/lib/certificate-paper";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CertificateDetailPage({ params }: { params: { token: string } }) {
  const certificate = await prisma.certificate.findUnique({ where: { token: params.token } });
  if (!certificate) notFound();
  const issued = certificate.status === "ISSUED";
  const qr = issued ? await certificateQr(certificate.token) : null;

  return (
    <PublicLayout>
      <div className="min-h-screen bg-[#F7F2E9] px-4 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-5xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link href="/verify" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-brand-700">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <ContentText field="certificate.back-to-verification-search" fallback="Back to Verification Search" />
            </Link>
            {issued && (
              <Link href={certificatePath(certificate.token) + "/print"} className="inline-flex items-center gap-2 rounded-xl bg-[#0D1B2A] px-4 py-2 text-sm font-bold text-white">
                <Printer className="h-4 w-4" aria-hidden="true" /> Print / Save as PDF
              </Link>
            )}
          </div>

          {issued ? (
            <>
              <p className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <ContentText field="certificate.official-valid-certificate" fallback="Official & Valid Certificate" />
              </p>
              <CertificatePaper {...certificate} {...qr} issueDate={formatDate(certificate.issueDate)}
                title={<ContentText field="certificate.certificate-of-appreciation-service" fallback="Certificate of Appreciation" />}
              />
            </>
          ) : (
            <section className="rounded-2xl border border-red-200 bg-white p-6">
              <p className="inline-flex items-center gap-2 text-sm font-bold text-red-700">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <ContentText field="certificate.revoked-certificate" fallback="REVOKED CERTIFICATE" />
              </p>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">{certificate.recipientName}</h1>
              <p className="mt-1 font-mono text-sm text-slate-600">{certificate.token}</p>
              <p className="mt-4 text-sm text-red-800">
                <ContentText field="certificate.revocation-notice" fallback="Revocation notice:" />{" "}
                {certificate.revokeReason || "Administrative review"}
              </p>
            </section>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
