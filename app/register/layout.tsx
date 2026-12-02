import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Join PlacementTrack with your @sjec.ac.in email to read past placement drives and interview experiences from SJEC seniors.",
  alternates: { canonical: "/register" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
