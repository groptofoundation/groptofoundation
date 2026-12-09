import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { contentRoles } from "@/lib/website-content";
import { getRecordGroup, type RecordField } from "@/lib/website-records";

type FieldValue = string | number | boolean | Date | null;
type ContentRecord = Record<string, FieldValue>;
type RecordStore = {
  findMany(args: { select: Record<string, boolean>; orderBy: Record<string, "asc"> }): Promise<ContentRecord[]>;
  update(args: { where: { id: string }; data: ContentRecord; select: Record<string, boolean> }): Promise<ContentRecord>;
  create(args: { data: ContentRecord; select: Record<string, boolean> }): Promise<ContentRecord>;
};

const statuses: Record<string, string[]> = {
  programme: ["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED"],
  project: ["DRAFT", "PUBLISHED"],
  campaign: ["DRAFT", "PENDING", "ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"],
};

async function getEditor(request: Request) {
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: "Sign in required." }, { status: 401 }) };
  const group = getRecordGroup(new URL(request.url).searchParams.get("group") ?? "");
  if (!group) return { error: NextResponse.json({ error: "Unknown content type." }, { status: 404 }) };
  if (!(group.roles ?? contentRoles).includes(user.roleName)) {
    return { error: NextResponse.json({ error: "Access to this content type is restricted." }, { status: 403 }) };
  }
  const select = Object.fromEntries(["id", ...group.fields.map(({ key }) => key)].map((key) => [key, true]));
  // Every registered model uses the same Prisma CRUD shape and MongoDB ObjectId.
  const store = prisma[group.model] as unknown as RecordStore;
  return { group, select, store, user };
}

function convert(field: RecordField, input: unknown): FieldValue | undefined {
  if (field.type === "boolean") {
    if (typeof input !== "boolean") throw new Error(field.label + " must be true or false.");
    return input;
  }
  if (typeof input !== "string" || input.length > 12000) {
    throw new Error(field.label + " must be text under 12,000 characters.");
  }
  const value = input.trim();
  if (!value) {
    if (field.required) throw new Error(field.label + " is required.");
    if (field.nullable) return null;
    return field.type === "date" || field.type === "number" ? undefined : "";
  }
  if (field.type === "number") {
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0
      || (field.key === "sortOrder" && !Number.isSafeInteger(number))
      || (field.key === "rating" && (!Number.isInteger(number) || number < 1 || number > 5))
      || (["goalAmount", "target"].includes(field.key) && number === 0)) {
      throw new Error("Enter a valid number for " + field.label + ".");
    }
    return number;
  }
  if (field.type === "date") {
    const date = new Date(value + "T00:00:00.000Z");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(date.getTime()) || !date.toISOString().startsWith(value)) {
      throw new Error("Enter a valid date for " + field.label + ".");
    }
    return date;
  }
  if (field.type === "url" || field.type === "image") {
    const url = URL.canParse(value) ? new URL(value) : null;
    const sitePath = /^\/(?![\/\\])/.test(value) && !value.includes("\\");
    if (!sitePath && url?.protocol !== "https:" && url?.protocol !== "http:") {
      throw new Error(field.label + " must be an HTTP(S) URL or a site path.");
    }
  }
  if ((field.type === "programme" || field.type === "campaign") && !/^[a-f0-9]{24}$/i.test(value)) {
    throw new Error("Choose a valid " + field.type + ".");
  }
  if (field.key === "slug" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw new Error("Use lowercase letters, numbers and hyphens for the URL slug.");
  }
  return value;
}

export async function GET(request: Request) {
  const editor = await getEditor(request);
  if (editor.error) return editor.error;
  const { group, select, store } = editor;
  try {
    const relationFields = group.fields.filter(({ type }) => type === "programme" || type === "campaign");
    const [records, options] = await Promise.all([
      store.findMany({ select, orderBy: { [group.labelKey]: "asc" } }),
      Promise.all(relationFields.map(async ({ key, type }) => {
        const args = { select: { id: true, title: true }, orderBy: { title: "asc" } } as const;
        const choices = type === "programme" ? await prisma.programme.findMany(args) : await prisma.campaign.findMany(args);
        return [key, choices] as const;
      })),
    ]);
    return NextResponse.json({ records, options: Object.fromEntries(options) });
  } catch {
    return NextResponse.json({ error: "Could not load records." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const editor = await getEditor(request);
  if (editor.error) return editor.error;
  const { group, select, store, user } = editor;
  const body = await request.json().catch(() => null);
  const id = body?.id;
  if (!body || !body.values || typeof body.values !== "object" || Array.isArray(body.values)
    || (id !== null && (typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id)))) {
    return NextResponse.json({ error: "Invalid record." }, { status: 400 });
  }

  const editable = new Map(group.fields.map((field) => [field.key, field]));
  let data: ContentRecord;
  try {
    const values = Object.entries(body.values).flatMap(([key, input]) => {
      const field = editable.get(key);
      if (!field) throw new Error("This field cannot be edited.");
      const value = convert(field, input);
      if (key === "status" && typeof value === "string" && !statuses[group.model]?.includes(value)) {
        throw new Error("Choose a listed status.");
      }
      return value === undefined ? [] : [[key, value] as const];
    });
    data = Object.fromEntries(values);
    if (id === null) {
      for (const field of group.fields) {
        if (field.required && !(field.key in data)) throw new Error(field.label + " is required.");
      }
      if (group.model === "teamMember") data.photoUrl ??= "";
      if (group.model === "impactIndicator") data.unit ??= "";
    }
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid field value." }, { status: 400 });
  }

  try {
    for (const field of group.fields) {
      const target = data[field.key];
      if (typeof target !== "string" || (field.type !== "programme" && field.type !== "campaign")) continue;
      const args = { where: { id: target }, select: { id: true } } as const;
      const linked = field.type === "programme" ? await prisma.programme.findUnique(args) : await prisma.campaign.findUnique(args);
      if (!linked) return NextResponse.json({ error: "The linked " + field.type + " no longer exists." }, { status: 400 });
    }
    const record = id === null ? await store.create({ data, select }) : await store.update({ where: { id }, data, select });
    revalidatePath("/", "layout");
    await logAudit({
      userId: user.userId,
      userName: user.name,
      module: "CMS",
      action: id === null ? "CREATE" : "UPDATE",
      recordId: String(record.id),
      details: { contentType: group.title, fields: Object.keys(data) },
    });
    return NextResponse.json({ record });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") return NextResponse.json({ error: "That URL slug is already in use." }, { status: 409 });
      if (error.code === "P2025") return NextResponse.json({ error: "The record no longer exists." }, { status: 404 });
    }
    return NextResponse.json({ error: "Could not save the record." }, { status: 500 });
  }
}
