import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pasindu & Anjali | Our Homecoming",
  description: "Together with our families, we invite you to celebrate our homecoming.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
