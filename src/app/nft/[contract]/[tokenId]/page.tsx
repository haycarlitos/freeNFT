import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProvider, decodeByteArray } from "@/lib/starknet";
import { cairo } from "starknet";

interface PageProps {
  params: Promise<{ contract: string; tokenId: string }>;
}

interface NftMetadata {
  name?: string;
  description?: string;
  image?: string;
  attributes?: Array<{ trait_type: string; value: string }>;
}

async function getTokenData(contract: string, tokenId: string) {
  const provider = getProvider();
  const u256 = cairo.uint256(tokenId);
  const calldata = [u256.low.toString(), u256.high.toString()];

  try {
    const uriResult = await provider.callContract({
      contractAddress: contract,
      entrypoint: "token_uri",
      calldata,
    });
    const tokenUri = decodeByteArray(uriResult);

    let metadata: NftMetadata = {};
    if (tokenUri.startsWith("data:application/json;base64,")) {
      const base64 = tokenUri.slice("data:application/json;base64,".length);
      metadata = JSON.parse(Buffer.from(base64, "base64").toString());
    } else if (tokenUri.startsWith("http")) {
      const res = await fetch(tokenUri);
      metadata = await res.json();
    }

    let owner: string | null = null;
    try {
      const ownerResult = await provider.callContract({
        contractAddress: contract,
        entrypoint: "owner_of",
        calldata,
      });
      owner = ownerResult[0];
    } catch {
      // owner_of may not exist on all contracts
    }

    return { metadata, owner };
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { contract, tokenId } = await params;
  const data = await getTokenData(contract, tokenId);

  if (!data) {
    return { title: "NFT Not Found — freeNFT" };
  }

  const name = data.metadata.name || `Token #${tokenId}`;
  const description =
    data.metadata.description || "Created with freeNFT on Starknet";
  const image = data.metadata.image;

  return {
    title: `${name} — freeNFT`,
    description,
    openGraph: {
      title: name,
      description,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: name,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

function shortenAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default async function NftPage({ params }: PageProps) {
  const { contract, tokenId } = await params;
  const data = await getTokenData(contract, tokenId);

  if (!data) {
    notFound();
  }

  const { metadata, owner } = data;
  const name = metadata.name || `Token #${tokenId}`;
  const description = metadata.description || "";
  const image = metadata.image;
  const attributes = metadata.attributes;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        {image && (
          <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt={name}
              className="w-full aspect-square object-cover"
            />
          </div>
        )}

        <div className="space-y-3">
          <h1 className="text-2xl font-bold">{name}</h1>
          {description && (
            <p className="text-gray-600 dark:text-gray-400">{description}</p>
          )}
        </div>

        <div className="space-y-2 text-sm">
          {owner && (
            <div className="flex justify-between">
              <span className="text-gray-500">Owner</span>
              <span className="font-mono">{shortenAddress(owner)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-500">Contract</span>
            <span className="font-mono">{shortenAddress(contract)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Token ID</span>
            <span className="font-mono">{tokenId}</span>
          </div>
        </div>

        {attributes && attributes.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-medium text-gray-500">Attributes</h2>
            <div className="grid grid-cols-2 gap-2">
              {attributes.map((attr, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-lg border border-gray-200 dark:border-gray-700"
                >
                  <div className="text-xs text-gray-500">
                    {attr.trait_type}
                  </div>
                  <div className="text-sm font-medium">{attr.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <a
          href="/"
          className="block text-center w-full py-3 rounded-lg bg-black text-white dark:bg-white dark:text-black font-medium hover:opacity-90 transition-opacity"
        >
          Create your own NFT
        </a>

        <div className="text-center text-xs text-gray-400 space-y-1">
          <p>
            <a
              href="https://github.com/haycarlitos/freeNFT"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-gray-600"
            >
              GitHub
            </a>
            {" · "}
            <a
              href="https://x.com/haycarlitos"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-gray-600"
            >
              @haycarlitos
            </a>
          </p>
          <p>Built on Starknet</p>
        </div>
      </div>
    </main>
  );
}
