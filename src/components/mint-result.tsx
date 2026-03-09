"use client";

import { useState } from "react";

interface MintResultData {
  txHash: string;
  imageUrl: string;
  name: string;
  description: string;
  recipient: string;
}

interface MintResultProps {
  data: MintResultData;
  onReset: () => void;
}

function shortenAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function MintResult({ data, onReset }: MintResultProps) {
  const voyagerUrl = `https://voyager.online/tx/${data.txHash}`;
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={data.imageUrl}
          alt={data.name}
          className="w-full aspect-square object-cover"
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-2xl font-bold">{data.name}</h2>
        <p className="text-gray-600 dark:text-gray-400">{data.description}</p>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Transaction</span>
          <a
            href={voyagerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline font-mono"
          >
            {shortenAddress(data.txHash)}
          </a>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Recipient</span>
          <span className="font-mono">{shortenAddress(data.recipient)}</span>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={copyLink}
          className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium cursor-pointer"
        >
          {copied ? "Copied!" : "Copy Link"}
        </button>
        <button
          onClick={onReset}
          className="flex-1 px-4 py-2.5 rounded-lg bg-black text-white dark:bg-white dark:text-black hover:opacity-90 transition-opacity text-sm font-medium cursor-pointer"
        >
          Create Another
        </button>
      </div>
    </div>
  );
}
