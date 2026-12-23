import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MobileNav from "@/components/MobileNav";
import RevealProvider from "@/components/RevealProvider";
import ToTop from "@/components/ToTop";

/**
 * Ommaviy sahifalarning umumiy qobig'i. Admin, kirish va 3D stadion
 * (to'liq ekranli) bu guruhga kirmaydi.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <RevealProvider />
      <Header />
      {children}
      <Footer />
      <ToTop />
      <MobileNav />
    </div>
  );
}
