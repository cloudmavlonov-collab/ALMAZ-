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

function HomePage() {
  return (
    <div className="min-h-dvh bg-obsidian text-paper">
      <Header />
      <main>
        <Hero />
        <QuickTopUp />
        <Catalog />
        <HowItWorks />
        <Reviews />
        <Faq />
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutModal />
      <TrackOrderModal />
      <ProductModal />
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
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}
