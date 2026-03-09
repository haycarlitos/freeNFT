import { config } from "dotenv";
config({ path: ".env.local" });
import { Account, RpcProvider, byteArray } from "starknet";

const RPC_URL = "https://rpc.starknet.lava.build";
const COLLECTION_CONTRACT =
  "0x05e73b7be06d82beeb390a0e0d655f2c9e7cf519658e04f05d9c690ccc41da03";

function encodeByteArray(str: string): string[] {
  const ba = byteArray.byteArrayFromString(str);
  return [
    ba.data.length.toString(),
    ...ba.data.map((d) => d.toString()),
    ba.pending_word.toString(),
    ba.pending_word_len.toString(),
  ];
}

async function main() {
  const walletAddress = process.env.STARKNET_WALLET_ADDRESS;
  const privateKey = process.env.STARKNET_PRIVATE_KEY;

  if (!walletAddress || !privateKey) {
    console.error(
      "Missing STARKNET_WALLET_ADDRESS or STARKNET_PRIVATE_KEY in .env.local"
    );
    process.exit(1);
  }

  const provider = new RpcProvider({ nodeUrl: RPC_URL });
  const account = new Account({
    provider,
    address: walletAddress,
    signer: privateKey,
  });

  const name = "freeNFT"; // Change to your collection name
  const symbol = "FNFT"; // Change to your token symbol
  const baseUri = "";

  console.log("Creating collection...");

  const result = await account.execute({
    contractAddress: COLLECTION_CONTRACT,
    entrypoint: "create_collection",
    calldata: [
      ...encodeByteArray(name),
      ...encodeByteArray(symbol),
      ...encodeByteArray(baseUri),
    ],
  });

  console.log("Collection created!");
  console.log("Tx hash:", result.transaction_hash);
  console.log(
    `View on Voyager: https://voyager.online/tx/${result.transaction_hash}`
  );
  console.log(
    "\nLook up the collection ID from the transaction events on Voyager,"
  );
  console.log("then add COLLECTION_ID to your .env.local file.");
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
