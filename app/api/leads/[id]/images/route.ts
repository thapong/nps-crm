import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { addLeadImage, getLeadById } from "@/lib/leads";
import { leadUploadDirectory, leadUploadUrl } from "@/lib/uploads";
import { revalidatePath } from "next/cache";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

const allowedMimeTypes = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["image/avif", "avif"],
]);

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const actor = await getCurrentUser();

  if (!actor) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const leadId = id.trim();

  if (!leadId) {
    return NextResponse.json({ message: "Lead ID is required." }, { status: 400 });
  }

  const lead = await getLeadById(actor, leadId);

  if (!lead) {
    return NextResponse.json({ message: "Lead not found." }, { status: 404 });
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { message: "Submit one image using multipart form data." },
      { status: 400 },
    );
  }

  const fileEntries = formData.getAll("file");

  if (fileEntries.length !== 1) {
    return NextResponse.json(
      { message: "Upload exactly one image." },
      { status: 400 },
    );
  }

  const file = fileEntries[0];

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "Upload a valid image file." }, { status: 400 });
  }

  if (!allowedMimeTypes.has(file.type)) {
    return NextResponse.json(
      { message: "Unsupported image format." },
      { status: 400 },
    );
  }

  if (file.size <= 0) {
    return NextResponse.json({ message: "The image file is empty." }, { status: 400 });
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return NextResponse.json(
      { message: "Image must be 10 MB or smaller." },
      { status: 413 },
    );
  }

  const storedFileName = buildStoredFileName(file.name, allowedMimeTypes.get(file.type)!);
  const uploadDirectory = leadUploadDirectory(leadId);
  const uploadFilePath = path.join(uploadDirectory, storedFileName);
  const publicFilePath = leadUploadUrl(leadId, storedFileName);

  await mkdir(uploadDirectory, { recursive: true });

  try {
    await writeFile(uploadFilePath, Buffer.from(await file.arrayBuffer()));

    const image = await addLeadImage(actor, leadId, {
      filePath: publicFilePath,
      fileName: storedFileName,
    });

    revalidatePath(`/dashboard/leads/${leadId}`);

    return NextResponse.json({ image });
  } catch (error) {
    await unlink(uploadFilePath).catch(() => {});

    const message =
      error instanceof Error && error.message === "Lead not found."
        ? "Lead not found."
        : "Could not save the uploaded image.";

    return NextResponse.json(
      { message },
      { status: message === "Lead not found." ? 404 : 500 },
    );
  }
}

function buildStoredFileName(originalName: string, extension: string) {
  const baseName = path.basename(originalName, path.extname(originalName));
  const safeBaseName =
    baseName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "image";

  return `${safeBaseName}-${Date.now()}-${randomUUID().slice(0, 8)}.${extension}`;
}
