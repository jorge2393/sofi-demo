"use client";

import { useAuth } from "@crossmint/client-sdk-react-ui";
import Image from "next/image";

export function AuthLogout() {
  const { logout } = useAuth();

  return (
    <button
      className="flex items-center gap-2 py-2 px-3 rounded-full text-sm font-medium text-white bg-[#17bbfa] hover:bg-[#15a8e6] transition-colors"
      onClick={logout}
    >
      Log out
      <Image src="/log-out.svg" alt="Logout" width={16} height={16} style={{ filter: 'brightness(0) invert(1)' }} />
    </button>
  );
}
