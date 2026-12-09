export async function readPublicForm<Field extends string>(
  request: Request,
  fields: readonly Field[]
): Promise<Partial<Record<Field, string>> | null> {
  const payload: unknown = await request.json().catch(() => null);
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  const values = payload as Record<string, unknown>;
  const form: Partial<Record<Field, string>> = {};
  for (const field of fields) {
    const value = values[field];
    if (value == null) continue;
    if (typeof value !== "string" || value.length > 12000) return null;
    form[field] = value.trim();
  }
  const email = values.email;
  if (typeof email === "string" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return null;
  return form;
}
