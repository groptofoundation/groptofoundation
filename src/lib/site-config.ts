import { prisma } from "@/lib/prisma";

export type SocialPlatform = "instagram" | "facebook" | "whatsapp" | "linkedin" | "youtube" | "x" | "other";

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  showInFooter: boolean;
  showInSocialRail: boolean;
  showInContact: boolean;
  isActive: boolean;
}

export type MediaPlacement = "homepage" | "about" | "programmes" | "donate";

export interface WorkMediaItem {
  id: string;
  type: "image" | "video";
  url: string;
  title: string;
  caption: string;
  placements: MediaPlacement[];
  isActive: boolean;
}

export interface DonationInfoConfig {
  headline: string;
  instructions: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  ifscCode: string;
  paymentLinkLabel: string;
  paymentLinkUrl: string;
  taxNote: string;
  placements: {
    showOnDonatePage: boolean;
    showOnHomepage: boolean;
    showInFooter: boolean;
    showOnContactPage: boolean;
  };
}

export interface ContactInfoConfig {
  officeAddress: string;
  phone: string;
  whatsappUrl: string;
  email: string;
}

export interface SiteConfig {
  socialLinks: SocialLinkItem[];
  workMedia: WorkMediaItem[];
  donationInfo: DonationInfoConfig;
  contactInfo: ContactInfoConfig;
}

export const DEFAULT_INSTAGRAM_URL = "https://www.instagram.com/groptofoundation";

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "soc-instagram",
    platform: "instagram",
    label: "Instagram (@gropto.officials)",
    url: DEFAULT_INSTAGRAM_URL,
    showInFooter: true,
    showInSocialRail: true,
    showInContact: true,
    isActive: true,
  },
  {
    id: "soc-facebook",
    platform: "facebook",
    label: "Facebook (Gropto Foundation)",
    url: "https://www.facebook.com/share/1A2FoNWCsM/",
    showInFooter: true,
    showInSocialRail: true,
    showInContact: true,
    isActive: true,
  },
  {
    id: "soc-linkedin",
    platform: "linkedin",
    label: "LinkedIn (Gropto Foundation)",
    url: "https://www.linkedin.com/company/gropto-foundation/",
    showInFooter: true,
    showInSocialRail: true,
    showInContact: true,
    isActive: true,
  },
  {
    id: "soc-whatsapp",
    platform: "whatsapp",
    label: "WhatsApp (+91 79020 96353)",
    url: "https://wa.me/917902096353",
    showInFooter: true,
    showInSocialRail: true,
    showInContact: true,
    isActive: true,
  },
];

export const DEFAULT_WORK_MEDIA: WorkMediaItem[] = [
  {
    id: "media-1",
    type: "image",
    url: "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=600&q=80",
    title: "Nutrition Drive",
    caption: "1,500 hot nutritious khichdi bowls served in Rohini cluster today. Warm smiles all around!",
    placements: ["homepage"],
    isActive: true,
  },
  {
    id: "media-2",
    type: "image",
    url: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80",
    title: "Shiksha Setu",
    caption: "Interactive science experiments at our Shiksha Setu center. Future innovators in the making.",
    placements: ["homepage"],
    isActive: true,
  },
  {
    id: "media-3",
    type: "image",
    url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80",
    title: "Preventive Health Camp",
    caption: "Free preventive eye and dental checkup camp organized in partnership with local medical interns.",
    placements: ["homepage"],
    isActive: true,
  },
  {
    id: "media-4",
    type: "image",
    url: "/campaigns/winter-relief.jpg",
    title: "Winter Relief Drive",
    caption: "Thermal blankets for winter relief. Illustrative photo.",
    placements: ["homepage"],
    isActive: true,
  },
];

export const DEFAULT_DONATION_INFO: DonationInfoConfig = {
  headline: "Direct Contribution & Payment Details",
  instructions:
    "Support Gropto Foundation's charitable programmes securely online or via direct transfer. Share your transaction reference on WhatsApp (+91 79020 96353) or email connect@groptofoundation.org for your official receipt.",
  bankName: "",
  accountName: "Gropto Foundation",
  accountNumber: "",
  ifscCode: "",
  paymentLinkLabel: "Donate Online Now",
  paymentLinkUrl: "/donate",
  taxNote: "All contributions are applied strictly toward the charitable objects of Gropto Foundation.",
  placements: {
    showOnDonatePage: true,
    showOnHomepage: false,
    showInFooter: false,
    showOnContactPage: false,
  },
};

export const DEFAULT_CONTACT_INFO: ContactInfoConfig = {
  officeAddress: "B-230, Trans Yamuna Colony, Rambagh, Agra - 282006, India",
  phone: "+91 79020 96353",
  whatsappUrl: "https://wa.me/917902096353",
  email: "connect@groptofoundation.org",
};

function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getSiteConfig(): Promise<SiteConfig> {
  try {
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: [
            "SITE_SOCIAL_LINKS",
            "SITE_WORK_MEDIA",
            "SITE_DONATION_INFO",
            "contact_phone",
            "contact_whatsapp",
            "contact_email",
            "office_address",
          ],
        },
      },
    });

    const map = settings.reduce((acc, s) => {
      acc[s.key] = s.value;
      return acc;
    }, {} as Record<string, string>);

    const socialLinks = safeJsonParse<SocialLinkItem[]>(
      map["SITE_SOCIAL_LINKS"],
      DEFAULT_SOCIAL_LINKS
    );

    const workMedia = safeJsonParse<WorkMediaItem[]>(
      map["SITE_WORK_MEDIA"],
      DEFAULT_WORK_MEDIA
    );

    const parsedDonation = safeJsonParse<Partial<DonationInfoConfig>>(
      map["SITE_DONATION_INFO"],
      {}
    );
    const donationInfo: DonationInfoConfig = {
      ...DEFAULT_DONATION_INFO,
      ...parsedDonation,
      placements: {
        ...DEFAULT_DONATION_INFO.placements,
        ...(parsedDonation.placements || {}),
      },
    };

    const contactInfo: ContactInfoConfig = {
      officeAddress: map["office_address"] || DEFAULT_CONTACT_INFO.officeAddress,
      phone: map["contact_phone"] || DEFAULT_CONTACT_INFO.phone,
      whatsappUrl: DEFAULT_CONTACT_INFO.whatsappUrl,
      email: map["contact_email"] || DEFAULT_CONTACT_INFO.email,
    };

    const waLink = socialLinks.find((s) => s.platform === "whatsapp" && s.isActive);
    if (waLink?.url) {
      contactInfo.whatsappUrl = waLink.url;
    }

    return { socialLinks, workMedia, donationInfo, contactInfo };
  } catch {
    return {
      socialLinks: DEFAULT_SOCIAL_LINKS,
      workMedia: DEFAULT_WORK_MEDIA,
      donationInfo: DEFAULT_DONATION_INFO,
      contactInfo: DEFAULT_CONTACT_INFO,
    };
  }
}
