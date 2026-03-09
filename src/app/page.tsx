import MintForm from "@/components/mint-form";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">freeNFT</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Create NFTs on Starknet in seconds
          </p>
        </div>

        <MintForm />

        <p className="text-center text-xs text-gray-400">
          Built on{" "}
          <a
            href="https://starknet.io"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-gray-600"
          >
            Starknet
          </a>
        </p>
      </div>
    </main>
  );
}
