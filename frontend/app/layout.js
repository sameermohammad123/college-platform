import "./globals.css";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import FloatingActions from "../components/FloatingActions";
import AdmissionsLiveChat from "../components/AdmissionsLiveChat";

export const metadata = {
  title: "JITS | Jayamukhi Institute of Technological Sciences",
  description: "Explore academics, campus life, faculty, placements, admissions and opportunities at Jayamukhi Institute of Technological Sciences (JITS).",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        {children}
        <FloatingActions />
        <AdmissionsLiveChat />
        <SiteFooter />
      </body>
    </html>
  );
}
