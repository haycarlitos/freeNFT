import { NextRequest, NextResponse } from "next/server";
import { mintNft } from "@/lib/starknet";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageUrl, name, description, walletAddress } = body;

    if (!imageUrl || !name || !description) {
      return NextResponse.json(
        { error: "imageUrl, name, and description are required." },
        { status: 400 }
      );
    }

    try {
      new URL(imageUrl);
    } catch {
      return NextResponse.json(
        { error: "imageUrl must be a valid URL." },
        { status: 400 }
      );
    }

    const recipient = walletAddress || process.env.STARKNET_WALLET_ADDRESS;
    if (!recipient) {
      return NextResponse.json(
        { error: "Server not configured. Missing wallet env vars." },
        { status: 500 }
      );
    }

    const metadata = {
      name,
      description,
      image: imageUrl,
      attributes: [{ trait_type: "Created With", value: "freeNFT" }],
    };

    const tokenUri = `data:application/json;base64,${Buffer.from(JSON.stringify(metadata)).toString("base64")}`;

    const txHash = await mintNft(recipient, tokenUri);

    return NextResponse.json({
      txHash,
      imageUrl,
      name,
      description,
      recipient,
    });
  } catch (err: unknown) {
    console.error("Mint error:", err);
    const message =
      err instanceof Error ? err.message : "Unexpected error during minting.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
