import styles from "./CertificatePaper.module.css";

export type CertificatePaperProps = {
  recipientName: string;
  roleTitle: string;
  programmeName: string;
  hoursServed: number | string;
  issueDate: string;
  issuedByName: string;
  token?: string;
  verificationUrl?: string;
  qrImage?: string;
  title?: React.ReactNode;
  personalDetails?: { dateOfBirth?: string | null; fatherName?: string | null; residentialAddress?: string | null };
};

export default function CertificatePaper({
  recipientName, roleTitle, programmeName, hoursServed, issueDate, issuedByName,
  token, verificationUrl, qrImage, personalDetails, title = "Certificate of Appreciation",
}: CertificatePaperProps) {
  return (
    <article className={styles.paper} aria-label={token ? "Certificate of Appreciation" : "Certificate preview"}>
      <div className={styles.frame}>
        <div className={styles.watermark} aria-hidden="true">
          <img src="/logo.png" alt="" />
        </div>
        <header className={styles.header}>
          <img src="/logo.png" alt="Gropto Foundation" width={190} height={54} />
          <h2>{title}</h2>
        </header>
        <div className={styles.recognition}>
          <p>Presented to</p>
          <strong>{recipientName || "Recipient name"}</strong>
          <p>{roleTitle || "Volunteer role"} ? {programmeName || "Programme name"} ? {hoursServed || "0"} hours of service</p>
        </div>
        {personalDetails && (
          <dl className={styles.personalDetails}>
            <div><dt>Date of birth</dt><dd>{personalDetails.dateOfBirth?.split("-").reverse().join("/") || "Not provided"}</dd></div>
            <div><dt>Father's name</dt><dd>{personalDetails.fatherName || "Not provided"}</dd></div>
            <div className={styles.address}><dt>Residential address</dt><dd>{personalDetails.residentialAddress || "Not provided"}</dd></div>
          </dl>
        )}
        <footer className={styles.footer}>
          <div className={styles.signature}>
            <strong>{issuedByName}</strong>
            <span>Authorised Signatory</span>
          </div>
          <div className={styles.verification}>
            <div>
              <span>Certificate ID</span>
              <strong>{token || "Assigned when issued"}</strong>
              <span>Issued {issueDate}</span>
            </div>
            {qrImage && verificationUrl ? (
              <a href={verificationUrl} aria-label="Verify this certificate online">
                <img src={qrImage} width={96} height={96} alt="Certificate verification QR code" />
              </a>
            ) : <span className={styles.qrPlaceholder}>QR on issue</span>}
          </div>
        </footer>
      </div>
    </article>
  );
}
