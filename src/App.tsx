import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { CheckoutModal } from "@/components/CheckoutModal";
import { ProductModal } from "@/components/ProductModal";
import { TrackOrderModal } from "@/components/TrackOrderModal";
import { Hero } from "@/sections/Hero";
import { QuickTopUp } from "@/sections/QuickTopUp";
import { Catalog } from "@/sections/Catalog";
import { HowItWorks } from "@/sections/HowItWorks";
import { Reviews } from "@/sections/Reviews";
import { Faq } from "@/sections/Faq";
import { AdminPage } from "@/pages/AdminPage";
import { SupportButtons } from "@/components/SupportButtons";
import { NewYear } from "@/components/NewYear";
import { AuthGate } from "@/components/AuthGate";
import { PrivacyPage } from "@/pages/PrivacyPage";

function ReviewsPage() {
  return (
    <div className="min-h-dvh bg-obsidian text-paper">
      <Header />
      <main className="pt-20">
        <Reviews />
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutModal />
      <TrackOrderModal />
      <SupportButtons />
    </div>
  );
}

function HomePage() {
  return (
    <div className="min-h-dvh bg-obsidian text-paper">
      <Header />
      <main>
        <Hero />
        <QuickTopUp />
        <Catalog />
        <HowItWorks />
        <Faq />
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutModal />
      <TrackOrderModal />
      <ProductModal />
      <SupportButtons />
    </div>
  );
}

export default function App() {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== "/" && !location.hash) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return (
    <>
      <NewYear />
      <Routes>
      <Route path="/" element={<AuthGate><HomePage /></AuthGate>} />
      <Route path="/reviews" element={<AuthGate><ReviewsPage /></AuthGate>} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="*" element={<AuthGate><HomePage /></AuthGate>} />
      </Routes>
    </>
  );
}
