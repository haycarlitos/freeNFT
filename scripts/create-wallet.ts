import { config } from "dotenv";
config({ path: ".env.local" });
import { Account, RpcProvider, CallData, hash, ec, stark } from "starknet";

// OpenZeppelin Account class hash on Starknet mainnet
// https://github.com/OpenZeppelin/cairo-contracts
const OZ_ACCOUNT_CLASS_HASH =
  "0x061dac032f228abef9c6626f995015233097ae253a7f72d68552db02f2971b8f";

const RPC_URL = "https://rpc.starknet.lava.build";

async function main() {
  const step = process.argv[2];

  if (!step || step === "generate") {
    return generate();
  } else if (step === "deploy") {
    return deploy();
  } else {
    console.error('Usage: npx tsx scripts/create-wallet.ts [generate|deploy]');
    process.exit(1);
  }
}

function generate() {
  // 1. Generate a random private key
  const privateKey = stark.randomAddress();

  // 2. Derive the public key
  const fullPublicKey = ec.starkCurve.getStarkKey(privateKey);

  // 3. Compute the future account address
  const constructorCalldata = CallData.compile({ publicKey: fullPublicKey });
  const accountAddress = hash.calculateContractAddressFromHash(
    fullPublicKey, // salt
    OZ_ACCOUNT_CLASS_HASH,
    constructorCalldata,
    0 // deployer address = 0 for account deployments
  );

  console.log("=== New Starknet Wallet (OpenZeppelin Account) ===\n");
  console.log("Private Key:    ", privateKey);
  console.log("Public Key:     ", fullPublicKey);
  console.log("Wallet Address: ", accountAddress);
  console.log("\n=== Next Steps ===\n");
  console.log("1. Add these to your .env.local:");
  console.log(`   STARKNET_WALLET_ADDRESS=${accountAddress}`);
  console.log(`   STARKNET_PRIVATE_KEY=${privateKey}`);
  console.log("");
  console.log("2. Fund the wallet address with at least 2 STRK for gas fees.");
  console.log("   You can send STRK from an exchange (Binance, OKX, etc.) or");
  console.log("   from another Starknet wallet (Argent X, Braavos).");
  console.log("");
  console.log("   Send to:", accountAddress);
  console.log("");
  console.log("3. Once funded, deploy the account on-chain:");
  console.log("   npx tsx scripts/create-wallet.ts deploy");
}

async function deploy() {
  const privateKey = process.env.STARKNET_PRIVATE_KEY;
  const walletAddress = process.env.STARKNET_WALLET_ADDRESS;

  if (!privateKey || !walletAddress) {
    console.error(
      "Missing STARKNET_PRIVATE_KEY or STARKNET_WALLET_ADDRESS in .env.local.\n" +
      "Run 'npx tsx scripts/create-wallet.ts generate' first and add the values."
    );
    process.exit(1);
  }

  const provider = new RpcProvider({ nodeUrl: RPC_URL });

  // Check if the account already has code deployed
  try {
    const classHash = await provider.getClassHashAt(walletAddress);
    if (classHash) {
      console.log("Account is already deployed at", walletAddress);
      console.log("Class hash:", classHash);
      console.log("\nYou can proceed to deploy your collection:");
      console.log("  npx tsx scripts/setup-collection.ts");
      return;
    }
  } catch {
    // Not deployed yet — expected, continue
  }

  // Check balance before deploying
  const fullPublicKey = ec.starkCurve.getStarkKey(privateKey);
  const constructorCalldata = CallData.compile({ publicKey: fullPublicKey });

  // Create an Account instance pointing at the pre-computed address
  const account = new Account({ provider, address: walletAddress, signer: privateKey });

  console.log("Deploying account on-chain...");
  console.log("Address:", walletAddress);

  try {
    const deployResponse = await account.deployAccount({
      classHash: OZ_ACCOUNT_CLASS_HASH,
      constructorCalldata,
      addressSalt: fullPublicKey,
    });

    console.log("\nAccount deployed successfully!");
    console.log("Tx hash:", deployResponse.transaction_hash);
    console.log("Contract:", deployResponse.contract_address);
    console.log(
      `View on Voyager: https://voyager.online/tx/${deployResponse.transaction_hash}`
    );
    console.log("\nYou can now deploy your collection:");
    console.log("  npx tsx scripts/setup-collection.ts");
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes("balance") || message.includes("insufficient")) {
      console.error("\nInsufficient funds! Send at least 2 STRK to:", walletAddress);
      console.error("Then re-run: npx tsx scripts/create-wallet.ts deploy");
    } else {
      console.error("\nDeployment failed:", message);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
