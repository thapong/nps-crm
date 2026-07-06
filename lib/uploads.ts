import path from "node:path";

export function leadUploadDirectory(leadId: string) {
  return path.resolve(process.cwd(), "public", "uploads", "leads", leadId);
}

export function leadUploadUrl(leadId: string, fileName: string) {
  return path.posix.join("/uploads/leads", leadId, fileName);
}
