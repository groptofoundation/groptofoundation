export const volunteerCertificateFields = ["dateOfBirth", "fatherName", "residentialAddress"] as const;

export function parseVolunteerCertificateDetails(input: Record<string, unknown>) {
  const fields: Partial<Record<(typeof volunteerCertificateFields)[number], string | null>> = {};

  for (const key of volunteerCertificateFields) {
    const value = input[key];
    if (value === undefined) continue;
    if (value !== null && typeof value !== "string") return { error: "Invalid certificate details." };
    fields[key] = value?.trim() || null;
  }

  if (fields.dateOfBirth) {
    const date = new Date(fields.dateOfBirth + "T00:00:00.000Z");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.dateOfBirth) || !Number.isFinite(date.valueOf())
      || date.toISOString().slice(0, 10) !== fields.dateOfBirth || date.valueOf() > Date.now()) {
      return { error: "Enter a valid date of birth." };
    }
  }

  if ((fields.fatherName?.length ?? 0) > 100 || (fields.residentialAddress?.length ?? 0) > 300) {
    return { error: "Father's name or address is too long." };
  }

  return { fields };
}
