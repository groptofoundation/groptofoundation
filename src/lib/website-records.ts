export type RecordField = {
  key: string;
  label: string;
  type?: "long" | "number" | "boolean" | "url" | "image" | "date" | "programme" | "campaign";
  required?: boolean;
  nullable?: boolean;
};

function field(key: string, label: string, options: Omit<RecordField, "key" | "label"> = {}): RecordField {
  return { key, label, ...options };
}

const order = field("sortOrder", "Display order", { type: "number" });
const approved = field("isApproved", "Approved for public display", { type: "boolean" });
const image = field("image", "Image URL or site path", { type: "image", required: true });
const programme = field("programmeId", "Linked programme", { type: "programme", nullable: true });
const slug = field("slug", "Page URL slug", { required: true });
const title = field("title", "Title", { required: true });
const description = field("description", "Description", { required: true, type: "long" });
const category = field("category", "Category", { required: true });
const featured = field("featured", "Featured", { type: "boolean" });

type RecordGroup = {
  model: "programme" | "project" | "campaign" | "campaignUpdate" | "location" | "teamMember" | "impactIndicator" | "testimonial" | "partnerOrganisation";
  title: string;
  labelKey: string;
  fields: RecordField[];
  roles?: string[];
};

const operations = ["SUPER_ADMIN", "OPERATIONS_ADMIN"];

export const recordGroups = {
  programmes: {
    model: "programme", title: "Programmes", labelKey: "title",
    fields: [
      title, slug, description, category, image, order, featured,
      field("status", "Status (DRAFT, REVIEW, PUBLISHED, ARCHIVED)", { required: true }),
      field("tagline", "Tagline", { nullable: true }),
      field("iconName", "Icon name"),
      field("location", "Active chapters", { nullable: true }),
      field("objectives", "Objectives", { type: "long", nullable: true }),
      field("activities", "Activities", { type: "long", nullable: true }),
      field("outcomes", "Outcomes", { type: "long", nullable: true }),
    ],
  },
  projects: {
    model: "project", title: "Projects", labelKey: "title",
    fields: [
      title, slug, description, image, featured, programme,
      field("status", "Status (DRAFT, PUBLISHED)", { required: true }),
      field("summary", "Summary", { required: true, type: "long" }),
      field("partnerName", "Partner name", { nullable: true }),
      field("completedAt", "Completion date", { type: "date", nullable: true }),
    ],
  },
  campaigns: {
    model: "campaign", title: "Campaigns", labelKey: "title", roles: operations,
    fields: [
      title, slug, description, category, image, programme,
      field("story", "Story", { required: true, type: "long" }),
      field("status", "Status (DRAFT, PENDING, ACTIVE, PAUSED, COMPLETED, ARCHIVED)", { required: true }),
      field("goalAmount", "Fundraising goal (INR)", { required: true, type: "number" }),
      field("startDate", "Start date", { type: "date" }),
      field("endDate", "End date", { type: "date", nullable: true }),
      field("useOfFunds", "Use of funds", { type: "long", nullable: true }),
    ],
  },
  campaignUpdates: {
    model: "campaignUpdate", title: "Campaign updates", labelKey: "title", roles: operations,
    fields: [
      title,
      field("campaignId", "Campaign", { type: "campaign", required: true }),
      field("content", "Update text", { required: true, type: "long" }),
      field("imageUrl", "Image URL or site path", { type: "image", nullable: true }),
    ],
  },
  locations: {
    model: "location", title: "City chapters", labelKey: "name",
    fields: [
      field("name", "Chapter name", { required: true }), slug, order,
      field("state", "State", { required: true }),
      field("address", "Office address", { required: true, type: "long" }),
      field("phone", "Phone", { required: true }),
      field("email", "Email", { required: true }),
      field("leadPerson", "Chapter lead", { nullable: true }),
      field("mapUrl", "Map URL", { type: "url", nullable: true }),
      field("isActive", "Show chapter on the website", { type: "boolean" }),
    ],
  },
  team: {
    model: "teamMember", title: "Team profiles", labelKey: "name",
    fields: [
      field("name", "Name", { required: true }),
      field("designation", "Designation", { required: true }),
      field("bio", "Bio", { required: true, type: "long" }),
      field("photoUrl", "Profile photo URL or site path", { type: "image" }),
      field("linkedinUrl", "LinkedIn URL", { type: "url", nullable: true }),
      field("isLeadership", "Leadership profile", { type: "boolean" }),
      approved, order,
    ],
  },
  impact: {
    model: "impactIndicator", title: "Impact indicators", labelKey: "metric", roles: operations,
    fields: [
      field("metric", "Metric name", { required: true }),
      field("unit", "Display unit or suffix"),
      field("actual", "Actual", { required: true, type: "number" }),
      field("target", "Target", { required: true, type: "number" }),
      field("reportingPeriod", "Reporting period", { required: true }),
      field("evidenceSource", "Audit source", { required: true }),
      field("verifier", "Signed off by", { required: true }),
      field("lastVerifiedDate", "Last verified date", { type: "date" }),
      approved, order,
    ],
  },
  testimonials: {
    model: "testimonial", title: "Testimonials", labelKey: "reviewerName",
    fields: [
      field("reviewerName", "Reviewer", { required: true }),
      field("roleOrTitle", "Role or title", { required: true }),
      field("rating", "Rating (1–5)", { type: "number", required: true }),
      field("reviewText", "Review", { required: true, type: "long" }),
      field("source", "Source", { required: true }),
      approved, order,
    ],
  },
  partners: {
    model: "partnerOrganisation", title: "Partner organisations", labelKey: "name",
    fields: [
      field("name", "Organisation name", { required: true }),
      field("sector", "Sector", { required: true }),
      field("website", "Website", { type: "url", nullable: true }),
      field("logoUrl", "Logo URL or site path", { type: "image", nullable: true }),
      field("isFeatured", "Featured", { type: "boolean" }),
      field("permissionOnFile", "Permission on file", { type: "boolean" }),
    ],
  },
} satisfies Record<string, RecordGroup>;

export type RecordGroupId = keyof typeof recordGroups;
export const pageRecordGroups: Record<string, RecordGroupId[]> = {
  home: ["programmes", "campaigns", "impact", "team", "testimonials", "partners"],
  programmes: ["programmes", "projects"],
  "programme-detail": ["programmes", "projects"],
  campaigns: ["campaigns", "campaignUpdates"],
  "campaign-detail": ["campaigns", "campaignUpdates"],
  impact: ["impact"],
  team: ["team"],
  locations: ["locations"],
  "location-detail": ["locations"],
  csr: ["partners"],
  donate: ["campaigns"],
};

export function getRecordGroup(id: string): RecordGroup | undefined {
  if (!Object.prototype.hasOwnProperty.call(recordGroups, id)) return undefined;
  return recordGroups[id as RecordGroupId];
}
