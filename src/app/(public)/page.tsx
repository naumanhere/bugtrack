import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "BugTrack AI — Build Smarter. Test Better.",
  description:
    "Bring AI-assisted development, intelligent testing and collaborative bug tracking together in one connected workflow.",
  openGraph: {
    title: "BugTrack AI — Build Smarter. Test Better.",
    description:
      "A connected workspace for administrators, developers and testers.",
    type: "website",
  },
};

export default function PublicHomePage() {
  return <LandingPage />;
}
