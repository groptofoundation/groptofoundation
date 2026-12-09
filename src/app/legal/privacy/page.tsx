import { ContentText } from "@/components/WebsiteContent";
import PublicLayout from "@/components/PublicLayout";

export default function PrivacyPolicyPage() {
  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-200 shadow-sm space-y-6">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="privacy.statutory-disclosure" fallback={"Statutory Disclosure"} />
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              <ContentText field="privacy.privacy-policy" fallback={"Privacy Policy"} />
            </h1>
            <p className="text-xs text-gray-500"><ContentText field="privacy.last-updated-4-november-2026" fallback={"Last updated: 4 November 2026"} /></p>

            <div className="prose prose-sm text-gray-700 space-y-4 leading-relaxed">
              <p>
                <ContentText field="privacy.gropto-foundation-is-committed-to-protecting" fallback={"Gropto Foundation is committed to protecting your privacy in full compliance with applicable Indian data protection regulations (including the Digital Personal Data Protection Act). This policy explains how we collect, store, and process donor, volunteer, and partner information."} />
              </p>

              <h3 className="text-lg font-bold text-gray-900 pt-2"><ContentText field="privacy.1-data-we-collect" fallback={"1. Data We Collect"} /></h3>
              <p>
                <ContentText field="privacy.we-only-collect-data-strictly-necessary" fallback={"We only collect data strictly necessary to fulfill donation acknowledgements, volunteer coordination, or CSR partnership communications. This includes name, email, phone number, and address. PAN details are collected solely where required for tax certification receipts."} />
              </p>

              <h3 className="text-lg font-bold text-gray-900 pt-2"><ContentText field="privacy.2-payment-card-security" fallback={"2. Payment & Card Security"} /></h3>
              <p>
                <ContentText field="privacy.in-strict-adherence-to-prd-section" fallback={"In strict adherence to PRD Section 19, Gropto Foundation never stores payment card numbers, CVVs, or UPI PINs on its servers. All payment transactions are executed through PCI-DSS certified gateway providers via server-to-server encrypted protocols."} />
              </p>

              <h3 className="text-lg font-bold text-gray-900 pt-2"><ContentText field="privacy.3-beneficiary-data-privacy" fallback={"3. Beneficiary Data Privacy"} /></h3>
              <p>
                <ContentText field="privacy.we-uphold-strict-dignity-standards-for" fallback={"We uphold strict dignity standards for all community beneficiaries. Photographs or testimonials of minors are never collected or displayed without verified, recorded parental/guardian consent."} />
              </p>

              <h3 className="text-lg font-bold text-gray-900 pt-2"><ContentText field="privacy.4-contact-for-grievances" fallback={"4. Contact for Grievances"} /></h3>
              <p>
                <ContentText field="privacy.for-any-data-access-rectification-or" fallback={"For any data access, rectification, or deletion requests, please contact our Data Protection Officer at: "} /><code><ContentText field="privacy.grievance-groptofoundation-org" fallback={"grievance@groptofoundation.org"} /></code>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

