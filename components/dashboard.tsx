"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@crossmint/client-sdk-react-ui";
import Image from "next/image";
import { CashPickup } from "./cash-pickup";
import { VirtualCard } from "./virtual-card";
import { TransactionHistory } from "./transaction-history";
import { AuthLogout } from "./auth-logout";
import { ReceiveTransfer } from "./receive-transfer";
import { Footer } from "./footer";
import { SendToContacts } from "./send-to-contacts";

type TabType = "home" | "cash-pickup" | "virtual-card" | "send-to-contacts";

export function Dashboard() {
  const { wallet } = useWallet();
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedDepositAddress, setCopiedDepositAddress] = useState(false);
  const [depositAddress, setDepositAddress] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("home");

  const walletAddress = wallet?.address;

  // Detect mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024); // lg breakpoint
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleCopyAddress = async () => {
    if (!walletAddress) return;
    try {
      await navigator.clipboard.writeText(walletAddress);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch (err) {
      // Failed to copy address
    }
  };

  const handleCopyDepositAddress = async () => {
    if (!depositAddress) return;
    try {
      await navigator.clipboard.writeText(depositAddress);
      setCopiedDepositAddress(true);
      setTimeout(() => setCopiedDepositAddress(false), 2000);
    } catch (err) {
      // Failed to copy deposit address
    }
  };

  useEffect(() => {
    setDepositAddress(null);
    const onContract = (e: Event) => {
      const ce = e as CustomEvent<string>;
      if (typeof ce.detail === 'string') setDepositAddress(ce.detail);
    };
    window.addEventListener('rain:depositAddress', onContract as EventListener);
    return () => window.removeEventListener('rain:depositAddress', onContract as EventListener);
  }, [wallet?.address]);

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col pb-20">
        {/* Header with Logo */}
        <div className="sticky top-0 z-10 border-b" style={{ backgroundColor: '#000000' }}>
          <div className="flex items-center justify-between px-4 py-3">
            <Image
              src="/onepaywhite.png"
              alt="OnePay logo"
              priority
              width={126}
              height={42}
            />
            <AuthLogout />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === "home" && (
            <div className="px-4 py-4 space-y-4">
              {/* Account Balance Card */}
              <div className="bg-white rounded-2xl border shadow-sm p-6">
                <ReceiveTransfer />
              </div>

              {/* Wallet Details */}
              <div className="bg-white rounded-2xl border shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Wallet details</h3>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 justify-between">
                    <span className="text-sm font-medium text-gray-500">
                      Address
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm text-gray-900">
                        {walletAddress
                          ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-6)}`
                          : ""}
                      </span>
                      <button
                        onClick={handleCopyAddress}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        {copiedAddress ? (
                          <Image
                            src="/circle-check-big.svg"
                            alt="Copied"
                            width={16}
                            height={16}
                          />
                        ) : (
                          <Image
                            src="/copy.svg"
                            alt="Copy"
                            width={16}
                            height={16}
                          />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 justify-between">
                    <span className="text-sm font-medium text-gray-500">
                      Owner
                    </span>
                    <span className="text-sm text-gray-900 text-right">
                      {wallet?.owner?.replace(/^[^:]*:/, "") || "Current User"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-500">
                        Chain
                      </span>
                      <div className="relative group">
                        <div className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center cursor-help">
                          <span className="text-gray-500 text-xs font-medium">i</span>
                        </div>
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-4 py-3 bg-gray-900 text-white text-xs rounded-md whitespace-normal w-[155px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                          This demo runs on Base Sepolia while Rain finalizes Solana support.<br /><br />Switching to Solana later will just be a simple chain toggle.
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                        </div>
                      </div>
                    </div>
                    <span className="text-sm text-gray-900 capitalize">
                      {wallet?.chain}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 justify-between">
                    <span className="text-sm font-medium text-gray-500">
                      Card Contract
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm text-gray-900">
                        {depositAddress
                          ? `${depositAddress.slice(0, 6)}...${depositAddress.slice(-6)}`
                          : "N/A"}
                      </span>
                      {depositAddress && (
                        <button
                          onClick={handleCopyDepositAddress}
                          className="text-gray-500 hover:text-gray-700 transition-colors"
                        >
                          {copiedDepositAddress ? (
                            <Image
                              src="/circle-check-big.svg"
                              alt="Copied"
                              width={16}
                              height={16}
                            />
                          ) : (
                            <Image
                              src="/copy.svg"
                              alt="Copy"
                              width={16}
                              height={16}
                            />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity */}
              <div className="bg-white rounded-2xl border shadow-sm p-6">
                <TransactionHistory />
              </div>
            </div>
          )}

          {activeTab === "cash-pickup" && (
            <div className="px-4 py-4">
              <CashPickup />
            </div>
          )}

          {activeTab === "virtual-card" && (
            <div className="px-4 py-4">
              <VirtualCard />
            </div>
          )}

          {activeTab === "send-to-contacts" && (
            <div className="px-4 py-4">
              <SendToContacts />
            </div>
          )}
        </div>

        {/* Bottom Tab Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t z-20 safe-area-inset-bottom">
          <div className="flex items-center justify-around h-16">
            <button
              onClick={() => setActiveTab("home")}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                activeTab === "home"
                  ? "text-[#000000]"
                  : "text-gray-500"
              }`}
            >
              <svg
                className="w-6 h-6 mb-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              <span className="text-xs font-medium">Home</span>
            </button>
            <button
              onClick={() => setActiveTab("cash-pickup")}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                activeTab === "cash-pickup"
                  ? "text-[#000000]"
                  : "text-gray-500"
              }`}
            >
              <svg
                className="w-6 h-6 mb-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span className="text-xs font-medium">Cash Pickup</span>
            </button>
            <button
              onClick={() => setActiveTab("send-to-contacts")}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                activeTab === "send-to-contacts"
                  ? "text-[#000000]"
                  : "text-gray-500"
              }`}
            >
              <svg
                className="w-6 h-6 mb-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span className="text-xs font-medium">Send</span>
            </button>
            <button
              onClick={() => setActiveTab("virtual-card")}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                activeTab === "virtual-card"
                  ? "text-[#000000]"
                  : "text-gray-500"
              }`}
            >
              <svg
                className="w-6 h-6 mb-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                />
              </svg>
              <span className="text-xs font-medium">Card</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Desktop Layout (original)
  return (
    <div className="min-h-screen bg-gray-50 content-center">
      <div className="w-full max-w-[1600px] mx-auto px-4 pt-3 pb-6 sm:pt-5">
        <div className="flex flex-col items-center mb-6">
          <Image
            src="/onepaywhite.png"
            alt="OnePay logo"
            priority
            width={260}
            height={85}
            className="mb-4"
          />
        </div>

        {/* Dashboard Header */}
        <div className="flex flex-col gap-4 bg-white rounded-2xl border shadow-sm p-6 pb-9">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">User Wallet</h2>
            <AuthLogout />
          </div>

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* USDXM Balance & Wallet Details Column */}
            <div className="flex flex-col gap-6">
              {/* USDXM Balance Section */}
              <div className="bg-white rounded-2xl border shadow-sm p-6">
                <ReceiveTransfer />
              </div>

              {/* Wallet Details Section */}
              <div className="bg-white rounded-2xl border shadow-sm p-6 flex-1 min-h-[260px]">
                <h3 className="text-lg font-semibold mb-7">Wallet details</h3>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 justify-between">
                    <span className="text-sm font-medium text-gray-500">
                      Address
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm text-gray-900 overflow-auto">
                        {walletAddress
                          ? `${walletAddress.slice(
                              0,
                              6
                            )}...${walletAddress.slice(-6)}`
                          : ""}
                      </span>
                      <button
                        onClick={handleCopyAddress}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        {copiedAddress ? (
                          <Image
                            src="/circle-check-big.svg"
                            alt="Copied"
                            width={16}
                            height={16}
                          />
                        ) : (
                          <Image
                            src="/copy.svg"
                            alt="Copy"
                            width={16}
                            height={16}
                          />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 justify-between">
                    <span className="text-sm font-medium text-gray-500">
                      Owner
                    </span>
                    <span className="text-sm text-gray-900 overflow-auto">
                      {wallet?.owner?.replace(/^[^:]*:/, "") || "Current User"}
                    </span>
                  </div>
                   <div className="flex items-center gap-2 justify-between">
                     <div className="flex items-center gap-2">
                       <span className="text-sm font-medium text-gray-500">
                         Chain
                       </span>
                       <div className="relative group">
                         <div className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center cursor-help">
                           <span className="text-gray-500 text-xs font-medium">i</span>
                         </div>
                         <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-md whitespace-normal max-w-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                           Heads up: This demo is currently built on Base Sepolia while Rain finalizes Solana support. Switching to Solana later will just be a simple chain toggle.
                           <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                         </div>
                       </div>
                     </div>
                     <span className="text-sm text-gray-900 capitalize text-nowrap overflow-auto">
                       {wallet?.chain}
                     </span>
                   </div>

                   <div className="flex items-center gap-2 justify-between">
                     <span className="text-sm font-medium text-gray-500">
                       Card Contract
                     </span>
                     <div className="flex items-center gap-2">
                       <span className="font-mono text-sm text-gray-900 overflow-auto">
                         {depositAddress
                           ? `${depositAddress.slice(0, 6)}...${depositAddress.slice(-6)}`
                           : "N/A"}
                       </span>
                       {depositAddress && (
                         <button
                           onClick={handleCopyDepositAddress}
                           className="text-gray-500 hover:text-gray-700 transition-colors"
                         >
                           {copiedDepositAddress ? (
                             <Image
                               src="/circle-check-big.svg"
                               alt="Copied"
                               width={16}
                               height={16}
                             />
                           ) : (
                             <Image
                               src="/copy.svg"
                               alt="Copy"
                               width={16}
                               height={16}
                             />
                           )}
                         </button>
                       )}
                     </div>
                   </div>
                </div>
              </div>
            </div>
            <div className="flex-1">
              <CashPickup />
            </div>
            <div className="flex-1">
              <VirtualCard />
            </div>
            <div className="flex-1">
              <TransactionHistory />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4">
        <Footer />
      </div>
    </div>
  );
}
