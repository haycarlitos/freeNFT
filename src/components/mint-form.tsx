"use client";

import { useState } from "react";
import MintResult from "./mint-result";

type Status = "idle" | "uploading" | "success" | "error";

interface MintData {
  txHash: string;
  imageUrl: string;
  name: string;
  description: string;
  recipient: string;
}

export default function MintForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [mintData, setMintData] = useState<MintData | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [imageLoaded, setImageLoaded] = useState(false);

  function reset() {
    setStatus("idle");
    setError("");
    setMintData(null);
    setImageUrl("");
    setImageLoaded(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setStatus("uploading");

    const form = e.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const description = (
      form.elements.namedItem("description") as HTMLTextAreaElement
    ).value;
    const walletAddress = (
      form.elements.namedItem("walletAddress") as HTMLInputElement
    ).value;

    try {
      const res = await fetch("/api/mint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl,
          name,
          description,
          ...(walletAddress ? { walletAddress } : {}),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Minting failed.");
      }

      setMintData(data);
      setStatus("success");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "success" && mintData) {
    return <MintResult data={mintData} onReset={reset} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Image URL */}
      <div>
        <label htmlFor="imageUrl" className="block text-sm font-medium mb-1.5">
          Image URL
        </label>
        <input
          id="imageUrl"
          type="url"
          required
          placeholder="https://example.com/image.png"
          value={imageUrl}
          onChange={(e) => {
            setImageUrl(e.target.value);
            setImageLoaded(false);
          }}
          className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
      </div>

      {/* Image Preview */}
      {imageUrl && (
        <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt="Preview"
            className={`w-full aspect-square object-cover ${imageLoaded ? "" : "hidden"}`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageLoaded(false)}
          />
          {!imageLoaded && (
            <div className="p-8 text-center text-sm text-gray-500">
              Could not load image preview
            </div>
          )}
        </div>
      )}

      {/* Name */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-1.5">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          placeholder="My awesome NFT"
          className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium mb-1.5"
        >
          Description
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={3}
          placeholder="Describe your NFT..."
          className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      {/* Wallet Address */}
      <div>
        <label
          htmlFor="walletAddress"
          className="block text-sm font-medium mb-1.5"
        >
          Wallet Address{" "}
          <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          id="walletAddress"
          name="walletAddress"
          type="text"
          placeholder="0x... — leave empty to use default"
          className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
        />
      </div>

      {/* Error Message */}
      {status === "error" && error && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={status === "uploading"}
        className="w-full py-3 rounded-lg bg-black text-white dark:bg-white dark:text-black font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {status === "uploading" ? (
          <span className="inline-flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Creating NFT...
          </span>
        ) : (
          "Create NFT"
        )}
      </button>
    </form>
  );
}
