/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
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
import {
  getStoredSession,
  handleAuthCallbackFromUrl,
  type AuthCallbackResult,
  type AuthSession,
  type PlanOption,
} from './lib/supabase';

export default function App() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [postLoginFeedbackOpen, setPostLoginFeedbackOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(() =>
    getStoredSession()
  );
  const [callbackNotice, setCallbackNotice] =
    useState<AuthCallbackResult | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanOption>(
    'Standard — $9.99/month'
  );

  useEffect(() => {
    let active = true;

    handleAuthCallbackFromUrl().then((result) => {
      if (!active || !result.handled) return;
      setSession(getStoredSession());
      setCallbackNotice(result);
      setAuthModalOpen(true);
    });

    return () => {
      active = false;
    };
  }, []);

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

  const handleOpenAuth = () => {
    setSession(getStoredSession());
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = () => {
    setSession(getStoredSession());
    setAuthModalOpen(false);
    setCallbackNotice(null);
    setPostLoginFeedbackOpen(true);
  };

  return (
    <div id="top" className="relative min-h-screen w-full bg-black text-white">
      <ScrubVideo />
      <Navbar onOpenLogin={handleOpenAuth} />

      <main>
        <HeroSection
          onGetStartedFree={handleOpenAuth}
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

      <Footer onOpenLogin={handleOpenAuth} />

      <AuthModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setCallbackNotice(null);
        }}
        onAuthSuccess={handleAuthSuccess}
        session={session}
        onSessionChange={setSession}
        callbackNotice={callbackNotice}
        onClearCallbackNotice={() => setCallbackNotice(null)}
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
