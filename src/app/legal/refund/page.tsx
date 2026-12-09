import { ContentText } from "@/components/WebsiteContent";
import PublicLayout from "@/components/PublicLayout";

export default function RefundPolicyPage() {
  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-200 shadow-sm space-y-6">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="refund.statutory-disclosure" fallback={"Statutory Disclosure"} />
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              <ContentText field="refund.donation-refund-policy" fallback={"Donation & Refund Policy"} />
            </h1>
            <p className="text-xs text-gray-500"><ContentText field="refund.effective-date-4-november-2026" fallback={"Effective Date: 4 November 2026"} /></p>

            <div className="prose prose-sm text-gray-700 space-y-4 leading-relaxed">
              <p>
                <ContentText field="refund.gropto-foundation-is-dedicated-to-responsible" fallback={"Gropto Foundation is dedicated to responsible and transparent financial administration. We recognize that technical errors or accidental duplicate donations can occasionally occur."} />
              </p>

              <h3 className="text-lg font-bold text-gray-900 pt-2"><ContentText field="refund.1-refund-eligibility" fallback={"1. Refund Eligibility"} /></h3>
              <p>
                <ContentText field="refund.refund-requests-are-entertained-under-the" fallback={"Refund requests are entertained under the following circumstances:"} />
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
                <li><ContentText field="refund.technical-glitch-resulting-in-a-duplicate" fallback={"Technical glitch resulting in a duplicate debit for a single intended donation."} /></li>
                <li><ContentText field="refund.incorrect-donation-amount-entered-erroneously-by" fallback={"Incorrect donation amount entered erroneously by the supporter."} /></li>
                <li><ContentText field="refund.unauthorized-transaction-reported-within-7-business" fallback={"Unauthorized transaction reported within 7 business days of debit."} /></li>
              </ul>

              <h3 className="text-lg font-bold text-gray-900 pt-2"><ContentText field="refund.2-processing-time-maker-checker-verification" fallback={"2. Processing Time & Maker/Checker Verification"} /></h3>
              <p>
                <ContentText field="refund.in-accordance-with-prd-section-9" fallback={"In accordance with PRD Section 9, all refund requests undergo formal maker/checker review by our Fundraising & Finance Manager. Approved refunds are initiated through the originating payment gateway back to the source bank account within 7 to 10 working days."} />
              </p>

              <h3 className="text-lg font-bold text-gray-900 pt-2"><ContentText field="refund.3-how-to-request-a-refund" fallback={"3. How to Request a Refund"} /></h3>
              <p>
                <ContentText field="refund.please-email" fallback={"Please email "} /><code><ContentText field="refund.finance-groptofoundation-org" fallback={"finance@groptofoundation.org"} /></code>
                <ContentText field="refund.with-your-transaction-reference-number-e" fallback={" with your transaction reference number (e.g., GRP-DON-XXXX), date, amount, and reason for the refund request."} />
              </p>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

