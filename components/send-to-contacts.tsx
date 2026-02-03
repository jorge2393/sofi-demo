"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@crossmint/client-sdk-react-ui";
import { cn } from "@/lib/utils";

const USDXM_TOKEN = "usdxm";
const MOCK_UP_ADDRESS = process.env.NEXT_PUBLIC_MOCK_UP_ADDRESS || "";

type TransferStatus = "idle" | "processing" | "success" | "error";

interface Contact {
  id: string;
  name: string;
  address: string;
  avatar?: string;
}

interface SendRequest {
  id: string;
  contact: Contact;
  amount: number;
  transactionHash: string;
  timestamp: number;
}

const MOCK_CONTACTS: Contact[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    address: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  },
  {
    id: "2",
    name: "Michael Chen",
    address: "0x8ba1f109551bD432803012645Hac136c22C9e8",
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    address: "0x1234567890123456789012345678901234567890",
  },
  {
    id: "4",
    name: "David Kim",
    address: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
  },
  {
    id: "5",
    name: "Jessica Martinez",
    address: "0x9876543210987654321098765432109876543210",
  },
];

export function SendToContacts() {
  const { wallet } = useWallet();
  const [amount, setAmount] = useState<number | null>(null);
  const [amountInput, setAmountInput] = useState<string>("");
  const [transferStatus, setTransferStatus] = useState<TransferStatus>("idle");
  const [transactionHash, setTransactionHash] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [completedRequests, setCompletedRequests] = useState<SendRequest[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('sendToContactsRequests');
      if (stored) {
        setCompletedRequests(JSON.parse(stored));
      }
    } catch (e) {
      // Failed to load stored requests
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('sendToContactsRequests', JSON.stringify(completedRequests));
    } catch (e) {
      // Failed to save requests
    }
  }, [completedRequests]);

  useEffect(() => {
    if (transferStatus !== "processing" || !transactionId || !wallet) return;

    let cancelled = false;
    const intervalMs = 1000;
    const timeoutMs = 60000;

    const poll = async () => {
      try {
        if (typeof wallet.experimental_transaction !== 'function') {
          return;
        }
        const txStatus = await wallet.experimental_transaction(transactionId);
        
        if (!cancelled && txStatus?.status === "success") {
          setTransferStatus("success");
        } else if (!cancelled && txStatus?.status === "failed") {
          setTransferStatus("error");
          setTimeout(() => {
            if (!cancelled) {
              setTransferStatus("idle");
            }
          }, 3000);
        }
      } catch (err) {
        // Non-fatal: keep polling
      }
    };

    const intervalId = setInterval(poll, intervalMs);
    poll();

    const timeoutId = setTimeout(() => {
      if (!cancelled) {
        setTransferStatus("success");
      }
    }, timeoutMs);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, [transferStatus, transactionId, wallet]);

  useEffect(() => {
    if (transferStatus === "success" && selectedContact && transactionHash && amount) {
      const newRequest: SendRequest = {
        id: transactionHash,
        contact: selectedContact,
        amount,
        transactionHash,
        timestamp: Date.now(),
      };

      setCompletedRequests((prev) => [newRequest, ...prev]);

      const resetTimeout = setTimeout(() => {
        setAmount(null);
        setAmountInput("");
        setTransferStatus("idle");
        setTransactionHash(null);
        setTransactionId(null);
        setSelectedContact(null);
      }, 3000);
      
      return () => clearTimeout(resetTimeout);
    }
  }, [transferStatus, selectedContact, transactionHash, amount]);

  async function handleSend() {
    if (wallet == null || !amount || amount <= 0 || !selectedContact) {
      setTransferStatus("error");
      setTimeout(() => setTransferStatus("idle"), 3000);
      return;
    }

    if (!MOCK_UP_ADDRESS) {
      setTransferStatus("error");
      setTimeout(() => setTransferStatus("idle"), 3000);
      return;
    }

    try {
      setTransferStatus("processing");
      setTransactionHash(null);
      setTransactionId(null);

      const txn = await wallet.send(
        MOCK_UP_ADDRESS,
        USDXM_TOKEN,
        amount.toString()
      );

      setTransactionHash(txn.hash || "");
      setTransactionId(txn.transactionId || "");
    } catch (err) {
      setTransferStatus("error");
      setTimeout(() => {
        setTransferStatus("idle");
      }, 3000);
    }
  }

  const isLoading = transferStatus === "processing";
  const hasCompletedRequests = completedRequests.length > 0;

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  // Show contact selection if no contact is selected
  if (!selectedContact) {
    return (
      <div className="bg-white rounded-2xl border shadow-sm p-6 flex flex-col h-full">
        <div className="flex flex-col gap-4 flex-1">
          <div className="flex items-center gap-3 min-h-[28px]">
            <h3 className="text-lg font-semibold">Send to Contacts</h3>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto -mx-1 px-1">
            {MOCK_CONTACTS.map((contact) => (
              <div
                key={contact.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 hover:shadow-sm transition-all bg-white cursor-pointer"
                onClick={() => setSelectedContact(contact)}
              >
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full bg-[#05aacf] flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-semibold text-lg">
                      {contact.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  
                  {/* Contact Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 text-base mb-1">
                      {contact.name}
                    </h4>
                    <p className="text-xs text-gray-500 font-mono truncate">
                      {contact.address.slice(0, 6)}...{contact.address.slice(-4)}
                    </p>
                  </div>
                  
                  {/* Arrow */}
                  <svg
                    className="w-5 h-5 text-gray-400 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Show send interface when contact is selected
  return (
    <div className="bg-white rounded-2xl border shadow-sm p-6 flex flex-col h-full">
      <div className="flex flex-col gap-4 flex-1">
        {/* Header */}
        <div className="flex items-center gap-3 min-h-[28px]">
          <h3 className="text-lg font-semibold">Send to Contacts</h3>
        </div>

        {/* Main Form */}
        <div className={cn("transition-all", hasCompletedRequests ? "opacity-75 scale-95" : "")}>
          {transferStatus === "success" ? (
            <div className="flex flex-col gap-6 items-center py-6">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div className="text-center">
                <h4 className="font-semibold text-gray-900 mb-2 text-lg">
                  Payment Sent Successfully
                </h4>
                <p className="text-sm text-gray-600 max-w-sm mb-4">
                  Your payment has been sent to {selectedContact.name}
                </p>
              </div>
            </div>
          ) : transferStatus === "processing" ? (
            <div className="flex flex-col gap-4 items-center py-6">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center animate-spin">
                <svg
                  className="w-8 h-8 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </div>
              <div className="text-center">
                <h4 className="font-semibold text-gray-900 mb-1">
                  Processing Payment
                </h4>
                <p className="text-sm text-gray-500">
                  Please wait while we process your payment...
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Selected Contact Info */}
              <div className="bg-gray-50 rounded-lg p-4 border">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-[#05aacf] flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-semibold">
                        {selectedContact.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900 text-sm">
                        {selectedContact.name}
                      </h4>
                      <p className="text-xs text-gray-500 font-mono truncate mt-1">
                        {selectedContact.address.slice(0, 6)}...{selectedContact.address.slice(-4)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedContact(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Amount Input */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Enter amount to send
                </label>
                <div className="relative">
                  <span
                    className={cn(
                      "absolute left-0 top-0 text-4xl font-bold pointer-events-none",
                      amount && amount > 0 ? "text-gray-900" : "text-gray-400"
                    )}
                  >
                    $
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={amountInput}
                    className={cn(
                      "text-4xl font-bold bg-transparent border-none outline-none w-full pl-8 placeholder-gray-400 placeholder-opacity-100 focus:placeholder-gray-400 focus:placeholder-opacity-100",
                      amount && amount > 0 ? "text-gray-900" : "text-gray-400 focus:text-gray-400"
                    )}
                    placeholder="0.00"
                    onChange={(e) => {
                      const value = e.target.value;
                      setAmountInput(value);

                      if (value === "") {
                        setAmount(null);
                      } else {
                        const numValue = parseFloat(value);
                        if (!isNaN(numValue)) {
                          setAmount(numValue);
                        }
                      }
                    }}
                    style={{
                      fontFamily: "inherit",
                    }}
                  />
                </div>
              </div>

              {/* Send Button */}
              <button
                className={cn(
                  "w-full py-3 px-4 rounded-full text-sm font-medium transition-colors mt-6",
                  isLoading || !amount
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-[#05aacf] text-white hover:bg-[#049ab8]"
                )}
                onClick={handleSend}
                disabled={isLoading || !amount}
              >
                {isLoading ? "Processing..." : "Send Payment"}
              </button>
            </>
          )}
        </div>

        {/* Completed Requests List */}
        {hasCompletedRequests && (
          <div className="mt-6 border-t pt-6">
            <h4 className="text-base font-semibold text-gray-900 mb-4">
              Recent Payments
            </h4>
            <div className="space-y-3">
              {completedRequests.map((request) => (
                <div
                  key={request.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#05aacf] flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-semibold text-xs">
                        {request.contact.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h5 className="font-semibold text-gray-900 text-sm">
                          {request.contact.name}
                        </h5>
                        <span className="text-sm font-semibold text-gray-900">
                          ${request.amount.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {formatDate(request.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

