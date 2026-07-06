"use client";

import { useRef, useState, type FormEvent } from "react";
import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type UploadState = {
  message?: string;
  ok?: boolean;
};

export function ImageUploader({ leadId }: { leadId: string }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<UploadState>({});
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const file = fileRef.current?.files?.[0];

    if (!file) {
      setState({ message: "Choose an image before uploading." });
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setPending(true);
    setState({});

    try {
      const response = await fetch(`/api/leads/${leadId}/images`, {
        method: "POST",
        body: formData,
      });

      const data = (await response.json().catch(() => null)) as
        | { message?: string; image?: unknown }
        | null;

      if (!response.ok) {
        setState({
          message: data?.message ?? "Could not upload image.",
        });
        return;
      }

      formRef.current?.reset();
      setState({
        ok: true,
        message: "Image uploaded.",
      });
      router.refresh();
    } catch {
      setState({ message: "Could not upload image." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">
      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          {state.message}
        </Alert>
      ) : null}

      <div className="space-y-1.5">
        <label
          htmlFor={`lead-image-${leadId}`}
          className="text-sm font-semibold"
        >
          Upload image
        </label>
        <Input
          ref={fileRef}
          id={`lead-image-${leadId}`}
          name="file"
          type="file"
          accept="image/*"
          required
        />
        <p className="text-xs text-muted">
          JPG, PNG, WEBP, GIF, or AVIF up to 10 MB.
        </p>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          <Upload className="h-4 w-4" />
          {pending ? "Uploading..." : "Upload image"}
        </Button>
      </div>
    </form>
  );
}
