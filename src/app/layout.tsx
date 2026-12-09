import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageContext";
import { WebsiteContentProvider } from "@/components/WebsiteContent";
import { getWebsiteContent } from "@/lib/website-content";

const defaultMetadata: Metadata = {
  title: "Gropto Foundation — Transforming Lives with Radical Transparency",
  description:
    "Official digital platform for Gropto Foundation. Empowering underprivileged communities across India through nutrition, education, and mobile healthcare intervention.",
  keywords: [
    "Gropto Foundation",
    "NGO Delhi",
    "Child Nutrition NGO",
    "Donate India",
    "Volunteer Delhi NCR",
    "Verified NGO",
  ],
  openGraph: {
    title: "Gropto Foundation — Radical Transparency in Social Impact",
    description:
      "Join us in creating tangible, audited change across India. Verified donations, real-time campaign progress, and community empowerment.",
    url: "https://groptofoundation.org",
    siteName: "Gropto Foundation",
    type: "website",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const values = await getWebsiteContent().catch((): Record<string, string> => ({}));
  return {
    ...defaultMetadata,
    title: values["seo.title"] || defaultMetadata.title,
    description: values["seo.description"] || defaultMetadata.description,
    openGraph: {
      ...defaultMetadata.openGraph,
      title: values["seo.social-title"] || defaultMetadata.openGraph?.title,
      description: values["seo.social-description"] || defaultMetadata.openGraph?.description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = await getWebsiteContent().catch(() => ({}));
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-white text-gray-900 selection:bg-brand-500 selection:text-white min-h-screen flex flex-col">
        <WebsiteContentProvider values={content}>
          <LanguageProvider>{children}</LanguageProvider>
        </WebsiteContentProvider>
      </body>
    </html>
  );
}
