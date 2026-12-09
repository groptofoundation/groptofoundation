import { ContentText } from "@/components/WebsiteContent";
import PublicLayout from "@/components/PublicLayout";

export default function TermsPage() {
  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-200 shadow-sm space-y-6">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="terms.statutory-disclosure" fallback={"Statutory Disclosure"} />
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              <ContentText field="terms.terms-conditions" fallback={"Terms & Conditions"} />
            </h1>
            <p className="text-xs text-gray-500"><ContentText field="terms.effective-date-4-november-2026" fallback={"Effective Date: 4 November 2026"} /></p>

            <div className="prose prose-sm text-gray-700 space-y-4 leading-relaxed">
              <p>
                <ContentText field="terms.welcome-to-groptofoundation-org-by-accessing" fallback={"Welcome to groptofoundation.org. By accessing or using this website, you agree to comply with and be bound by the following terms of use."} />
              </p>

              <h3 className="text-lg font-bold text-gray-900 pt-2"><ContentText field="terms.1-use-of-website-content" fallback={"1. Use of Website Content"} /></h3>
              <p>
                <ContentText field="terms.all-text-graphics-logos-and-digital" fallback={"All text, graphics, logos, and digital assets on this site are the property of Gropto Foundation. No content, data, or photographs may be scraped or republished without prior written consent."} />
              </p>

              <h3 className="text-lg font-bold text-gray-900 pt-2"><ContentText field="terms.2-voluntary-donations" fallback={"2. Voluntary Donations"} /></h3>
              <p>
                <ContentText field="terms.all-financial-contributions-made-to-gropto" fallback={"All financial contributions made to Gropto Foundation are voluntary gifts aimed at charitable relief, education, and healthcare objectives. Donors declare that funds contributed originate from lawful sources."} />
              </p>

              <h3 className="text-lg font-bold text-gray-900 pt-2"><ContentText field="terms.3-certificate-verification-integrity" fallback={"3. Certificate Verification Integrity"} /></h3>
              <p>
                <ContentText field="terms.gropto-foundation-volunteer-certificates-are-validated" fallback={"Gropto Foundation volunteer certificates are validated exclusively through our official token verification registry (/verify). Unauthorized generation, alteration, or falsification of certificate credentials is strictly prohibited."} />
              </p>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

