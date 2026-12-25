import { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';

import ErrorBoundary from './components/ErrorBoundary';
import Intro from './components/Intro';
import PageTransition from './components/PageTransition';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollProgress from './components/ScrollProgress';
import ScrollToTop from './components/ScrollToTop';
import BackToTop from './components/BackToTop';
import FloatingButtons from './components/FloatingButtons';
import EnquiryPopup from './components/EnquiryPopup';

// Pages are imported eagerly — the whole site is small, so this makes
// navigation instant (no loading screen between pages).
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Gallery from './pages/Gallery';
import Booking from './pages/Booking';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Cancellation from './pages/Cancellation';
import Faq from './pages/Faq';
import NotFound from './pages/NotFound';

import { site } from './data/siteData';
import { cleanPath } from './seo/pages';
import { updateHead } from './seo/head';

export default function App() {
  const { pathname } = useLocation();
  const page = cleanPath(pathname);
  const [arrivedHome] = useState(page === '/');
  useEffect(() => {
    updateHead(page);
  }, [page]);

  return (
    <MotionConfig reducedMotion="user">
      {arrivedHome && <Intro />}
      <PageTransition page={page} />
      <ScrollProgress />
      <Navbar />
      <ScrollToTop />

      <ErrorBoundary key={page} message={`Please load it again, or call us on ${site.phone}.`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/privacy-policy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/cancellation-policy" element={<Cancellation />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>

      <Footer />
      <BackToTop />
      <FloatingButtons />
      <EnquiryPopup />
    </MotionConfig>
  );
}
