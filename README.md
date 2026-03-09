# freeNFT

Mint NFTs on Starknet from a web form. Paste an image URL, add a name and description, done. No wallet extensions, no API keys, no file hosting.

The server handles all the signing — users just fill out a form.

---

## Setup

```bash
git clone <your-repo-url> freeNFT
cd freeNFT
npm install
cp .env.example .env.local
```

Edit `.env.local` with your wallet credentials:

```env
STARKNET_WALLET_ADDRESS=0x...
STARKNET_PRIVATE_KEY=0x...
COLLECTION_ID=25
```

**Don't have a wallet yet?** The included scripts handle it:

```bash
# 1. Generate a new wallet
npx tsx scripts/create-wallet.ts generate
# → Copy the address and private key into .env.local

# 2. Fund it with ~2 STRK (~$0.10) from any exchange or wallet

# 3. Deploy the wallet on-chain
npx tsx scripts/create-wallet.ts deploy

# 4. (Optional) Deploy your own collection
npx tsx scripts/setup-collection.ts
# → Update COLLECTION_ID in .env.local with the new ID
```

Then run:

```bash
npm run dev
```

Open http://localhost:3000.

---

## What You Can Build

The pattern here is simple: a server wallet mints on behalf of users. They never touch a wallet or sign anything. You can use this for:

- **Event tickets** — scan a QR, get an NFT ticket
- **Certificates** — course completions, awards, proof of attendance
- **Art drops** — let collectors claim pieces through a form, add Stripe for payments
- **Membership cards** — customers get an NFT card, you control the supply
- **Airdrops** — community members paste their address and self-mint

Swap the form fields, change the metadata, add payment — the minting infrastructure stays the same.

---

## Use in Your Own Code

The whole minting logic is in two files. Copy them into any Next.js project.

### `src/lib/starknet.ts` — the minting engine

This file gives you `mintNft(recipient, tokenUri)`. It calls the collection contract directly using `account.execute()`. It also has helpers to encode/decode ByteArray strings for Starknet calldata.

```ts
import { mintNft } from "@/lib/starknet";

// Build your metadata however you want
const metadata = { name: "My NFT", description: "...", image: "https://..." };
const tokenUri = `data:application/json;base64,${Buffer.from(JSON.stringify(metadata)).toString("base64")}`;

// Mint — returns the transaction hash
const txHash = await mintNft(recipientAddress, tokenUri);
```

### `src/app/api/mint/route.ts` — the API endpoint

A Next.js API route that accepts JSON, builds the metadata, and calls `mintNft()`. Send a POST request with:

```json
{
  "imageUrl": "https://example.com/image.png",
  "name": "My NFT",
  "description": "A cool NFT",
  "walletAddress": "0x..."
}
```

Returns `{ txHash, imageUrl, name, description, recipient }`.

### Reading NFT data from chain

See `src/app/nft/[contract]/[tokenId]/page.tsx` for how to read token metadata back from the contract using `provider.callContract()` and `decodeByteArray()`.

---

## Project Structure

```
src/
├── lib/starknet.ts              # Provider, account, mint, encode/decode
├── app/
│   ├── api/mint/route.ts        # POST /api/mint
│   ├── page.tsx                 # Landing page
│   └── nft/[contract]/[tokenId]/page.tsx  # NFT viewer
├── components/
│   ├── mint-form.tsx            # URL input form
│   └── mint-result.tsx          # Success display
scripts/
├── create-wallet.ts             # Generate + deploy a Starknet wallet
└── setup-collection.ts          # Deploy a new NFT collection
```

---

## Deployment

Push to GitHub and import on [Vercel](https://vercel.com). Add the env vars (`STARKNET_WALLET_ADDRESS`, `STARKNET_PRIVATE_KEY`, `COLLECTION_ID`) and deploy. Works on any platform that supports Next.js.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| "Server not configured" | All three env vars must be set in `.env.local` |
| Transaction takes long | Usually 10-30 seconds, can be slower during congestion |
| NFT page shows "Not Found" | Check that the contract address and token ID are correct and the tx is confirmed |
| "insufficient funds" | Send more STRK to your wallet address |
