/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { DemoModal } from './components/DemoModal';
import { EarlyAccessSection } from './components/EarlyAccessSection';
import { FeaturesSection } from './components/FeaturesSection';
import { FeedbackSection } from './components/FeedbackSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { Navbar } from './components/Navbar';
import { PostLoginFeedbackModal } from './components/PostLoginFeedbackModal';
import { PricingSection } from './components/PricingSection';
import { ScrubVideo } from './components/ScrubVideo';
import type { PlanOption } from './lib/supabase';

export default function App() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [openFeedbackAfterAuth, setOpenFeedbackAfterAuth] = useState(false);
  const [postLoginFeedbackOpen, setPostLoginFeedbackOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanOption>(
    'Standard — $9.99/month'
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectPlan = (plan: PlanOption) => {
    setSelectedPlan(plan);
    scrollToSection('early-access');
  };

  const handleGetStartedFree = () => {
    setOpenFeedbackAfterAuth(true);
    setAuthModalOpen(true);
  };

  const handleOpenNormalLogin = () => {
    setOpenFeedbackAfterAuth(false);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = () => {
    if (openFeedbackAfterAuth) {
      setOpenFeedbackAfterAuth(false);
      setAuthModalOpen(false);
      setPostLoginFeedbackOpen(true);
    }
  };

  return (
    <div id="top" className="relative min-h-screen w-full bg-black text-white">
      <ScrubVideo />
      <Navbar onOpenLogin={handleOpenNormalLogin} />

      <main>
        <HeroSection
          onGetStartedFree={handleGetStartedFree}
          onWatchDemo={() => setDemoModalOpen(true)}
        />
        <HowItWorksSection
          onJumpToEarlyAccess={() => scrollToSection('early-access')}
        />
        <FeaturesSection />
        <PricingSection onSelectPlan={handleSelectPlan} />
        <EarlyAccessSection
          selectedPlan={selectedPlan}
          onSelectPlan={setSelectedPlan}
        />
        <FeedbackSection />
      </main>

      <Footer onOpenLogin={handleOpenNormalLogin} />

      <AuthModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setOpenFeedbackAfterAuth(false);
        }}
        onAuthSuccess={handleAuthSuccess}
      />

      <DemoModal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
      />

      <PostLoginFeedbackModal
        open={postLoginFeedbackOpen}
        onClose={() => setPostLoginFeedbackOpen(false)}
      />
    </div>
  );
}
