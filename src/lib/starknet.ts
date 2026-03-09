import { RpcProvider, Account, byteArray, cairo } from "starknet";

export const RPC_URL = "https://rpc.starknet.lava.build";
export const COLLECTION_CONTRACT =
  "0x05e73b7be06d82beeb390a0e0d655f2c9e7cf519658e04f05d9c690ccc41da03";

let provider: RpcProvider | null = null;

export function getProvider(): RpcProvider {
  if (!provider) {
    provider = new RpcProvider({ nodeUrl: RPC_URL });
  }
  return provider;
}

export function getAccount(): Account {
  const address = process.env.STARKNET_WALLET_ADDRESS;
  const privateKey = process.env.STARKNET_PRIVATE_KEY;
  if (!address || !privateKey) {
    throw new Error("Missing STARKNET_WALLET_ADDRESS or STARKNET_PRIVATE_KEY");
  }
  return new Account({ provider: getProvider(), address, signer: privateKey });
}

export function encodeByteArray(str: string): string[] {
  const ba = byteArray.byteArrayFromString(str);
  return [
    ba.data.length.toString(),
    ...ba.data.map((d) => d.toString()),
    ba.pending_word.toString(),
    ba.pending_word_len.toString(),
  ];
}

export function decodeByteArray(felts: string[]): string {
  const dataLen = Number(felts[0]);
  const data = felts.slice(1, 1 + dataLen).map(BigInt);
  const pendingWord = BigInt(felts[1 + dataLen]);
  const pendingWordLen = Number(felts[2 + dataLen]);
  return byteArray.stringFromByteArray({
    data,
    pending_word: pendingWord,
    pending_word_len: pendingWordLen,
  });
}

export async function mintNft(
  recipient: string,
  tokenUri: string
): Promise<string> {
  const account = getAccount();
  const collectionId = process.env.COLLECTION_ID;
  if (!collectionId) {
    throw new Error("Missing COLLECTION_ID");
  }
  const u256 = cairo.uint256(collectionId);
  const result = await account.execute({
    contractAddress: COLLECTION_CONTRACT,
    entrypoint: "mint",
    calldata: [
      u256.low.toString(),
      u256.high.toString(),
      recipient,
      ...encodeByteArray(tokenUri),
    ],
  });
  return result.transaction_hash;
}
