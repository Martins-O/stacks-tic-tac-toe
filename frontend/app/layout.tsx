import type { Metadata } from "next";
import "./globals.css";
import { StacksNavbar } from "@/components/stacks-wrapper";
import { NotificationProvider } from "@/components/notification-provider";
import { NotificationToast } from "@/components/notification-toast";

export const metadata: Metadata = {
  title: "Tic Tac Toe",
  description: "Play Tic Tac Toe on Stacks",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <NotificationProvider>
          <StacksNavbar />
          {children}
          <NotificationToast />
        </NotificationProvider>
      </body>
    </html>
  );
}
