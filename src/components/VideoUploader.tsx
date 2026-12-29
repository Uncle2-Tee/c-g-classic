"use client";

import { useRef, useState } from "react";

export type UploadedProductVideo = {
  url: string;
  publicId: string;
};

const maxVideoSize = 50 * 1024 * 1024;

export default function VideoUploader({
  initialVideo = null,
  onChange,
}: {
  initialVideo?: UploadedProductVideo | null;
  onChange: (video: UploadedProductVideo | null) => void;
}) {
  const [video, setVideo] = useState(initialVideo);
  const [isExisting, setIsExisting] = useState(Boolean(initialVideo));
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File | undefined) {
    if (!file) return;
    if (file.type !== "video/mp4") {
      setError("Choose an MP4 video.");
      return;
    }
    if (file.size < 1 || file.size > maxVideoSize) {
      setError("Videos must be smaller than 50 MB.");
      return;
    }

    setError("");
    setUploading(true);
    try {
      const signatureResponse = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mimeType: file.type,
          size: file.size,
          resourceType: "video",
        }),
      });
      const signed = await signatureResponse.json();
      if (!signatureResponse.ok) throw new Error(signed.error || "Could not prepare the video upload.");

      const form = new FormData();
      form.append("file", file);
      form.append("api_key", signed.apiKey);
      form.append("timestamp", String(signed.timestamp));
      form.append("folder", signed.folder);
      form.append("signature", signed.signature);

      const result = await new Promise<UploadedProductVideo>((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open("POST", `https://api.cloudinary.com/v1_1/${signed.cloudName}/video/upload`);
        request.onload = () => {
          let data: { secure_url?: string; public_id?: string; error?: { message?: string } };
          try {
            data = JSON.parse(request.responseText || "{}");
          } catch {
            reject(new Error("Cloudinary returned an unreadable upload response."));
            return;
          }
          if (request.status < 200 || request.status >= 300 || !data.secure_url || !data.public_id) {
            reject(new Error(data.error?.message || "Cloudinary rejected the video."));
            return;
          }
          resolve({ url: data.secure_url, publicId: data.public_id });
        };
        request.onerror = () => reject(new Error("Video upload connection failed. Check your internet and try again."));
        request.send(form);
      });

      setVideo(result);
      setIsExisting(false);
      onChange(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Video upload failed. Try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeVideo() {
    if (video && !isExisting) {
      void fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId: video.publicId, resourceType: "video" }),
      }).then(async (response) => {
        if (!response.ok) {
          const result = await response.json();
          setError(result.error || "Could not remove the uploaded video.");
        }
      }).catch((caught) => {
        setError(caught instanceof Error ? caught.message : "Could not remove the uploaded video.");
      });
    }
    setVideo(null);
    onChange(null);
  }

  return (
    <section className="space-y-4 border-t border-[#e7e3db] pt-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl text-[#201e1a]">Try-on video</h2>
          <p className="mt-1 text-xs text-[#77736b]">One MP4 clip, up to 50 MB. Use natural light and let buyers judge the shade and drape.</p>
        </div>
        <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="rounded-full border border-[#c8b58e] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] disabled:opacity-50">
          {uploading ? "Uploading…" : video ? "Replace video" : "Choose video"}
        </button>
        <input ref={inputRef} type="file" accept="video/mp4" className="hidden" onChange={(event) => void upload(event.target.files?.[0])} />
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {video && (
        <div className="max-w-xl space-y-3">
          <video controls playsInline preload="metadata" className="aspect-video w-full bg-black">
            <source src={video.url} type="video/mp4" />
          </video>
          <button type="button" onClick={removeVideo} className="text-xs text-[#77736b] underline">Remove video</button>
        </div>
      )}
    </section>
  );
}
