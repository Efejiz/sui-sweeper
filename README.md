# Sui Sweeper 🧹 (NFT Wallet Cleaner for Sui Testnet)

![Sui Sweeper Banner](https://raw.githubusercontent.com/sui-foundation/sui-move-intro-course/main/image-assets/sui-logo.png) <!-- Placeholder banner, replace with a real one! -->

Sui Sweeper is a gamified tool designed to bring order to your NFT wallets on the Sui Testnet. With this application, you can easily identify unwanted (spam/scam) NFTs and permanently "burn" them from your wallet.

## ✨ Features

*   **Sui Testnet Integration:** Connects directly to the Sui Testnet and operates with real on-chain data.
*   **Real NFT Minting (Custom Contract):** Mint new NFTs directly within the application using your own deployed Move smart contract.
*   **Smart Classification:** Automatically classifies NFTs as "Scam/Spam" or "Legit" based on keyword analysis in their names and descriptions.
*   **Permanent Burning (Burn):** Permanently deletes unwanted NFTs from the blockchain by transferring them to the 0x0 (NULL) address.
*   **Vibrant and Fun UI/UX:** Features a Neo-Brutalism and Pop-Art Cartoon aesthetic with animated backgrounds, 3D-effect buttons, and interactive elements.
*   **Custom Notifications:** Replaces browser alerts with custom-designed, colorful, and animated Toast notifications that match the app's style.

## 🚀 Getting Started

### 1. Prerequisites

*   Node.js (v18+) and npm installed.
*   Sui CLI installed (required for publishing the Move contract).
*   A Sui Wallet (browser extension) installed and connected to the **Testnet** network.

### 2. Installation

```bash
# Install dependencies
npm install

# (Optional) Build Move contract dependencies for verification
cd contract
sui move build
cd ..
```

### 3. Deploying Your Move Contract

To mint your own NFTs, you first need to publish our custom smart contract on the Sui Testnet.

```bash
sui client publish --gas-budget 100000000 contract
```

After running this command, you will see a long ID starting with `0x...` labeled as `Immutable Package ID` in the terminal output (e.g., `0xd4a7...`). This ID is the address of your contract on the blockchain. This `Package ID` is already hardcoded into the application for seamless integration.

### 4. Running the Application

```bash
npm run dev
```

The application will typically open at `http://localhost:5173`.

### 5. Usage

1.  **Connect Wallet:** Upon entering the application, connect your Sui Wallet and ensure it's set to the **Testnet** network.
2.  **Mint NFT (Optional):** If you don't have any test NFTs in your wallet, click the **"MINT NFT"** button in the header. In the window that appears, you can enter a name, description, and image URL to mint your own NFTs. This process occurs via your deployed custom contract and is a real on-chain transaction.
3.  **Clean Your Wallet:** The application will list all NFTs in your wallet. You can select unwanted ones (especially those classified as "SCAM") and click the **"BURN IT!"** button to permanently delete them. This is also a real on-chain transaction.

## 🎨 Design Philosophy

The application is designed to be a fun and engaging experience rather than a mundane crypto interface. It embraces a "Neo-Brutalism" and "Pop-Art Cartoon" aesthetic, featuring bold borders, hard shadows, vibrant colors, and fluid animations.

## 🧑‍💻 Development Stack

*   **Framework:** React (Vite) + TypeScript
*   **Styling:** Tailwind CSS (v3.4+)
*   **Icons:** lucide-react
*   **Animations:** framer-motion
*   **Blockchain SDK:** @mysten/dapp-kit
*   **State Management:** React Hooks (useState, useEffect)
*   **Smart Contract:** Move Language

---