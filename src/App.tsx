/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Session } from '@supabase/supabase-js';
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
  initializeAuthSession,
  mapSupabaseUser,
  signOutUser,
  subscribeToAuthState,
  type AuthCallbackResult,
  type PlanOption,
} from './lib/supabase';

export default function App() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [postLoginFeedbackOpen, setPostLoginFeedbackOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [callbackNotice, setCallbackNotice] =
    useState<AuthCallbackResult | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanOption>(
    'Standard — $9.99/month'
  );

  const user = mapSupabaseUser(session?.user) ?? null;

  useEffect(() => {
    let active = true;

    const unsubscribe = subscribeToAuthState((event, nextSession) => {
      if (!active) return;
      setSession(nextSession);

      if (event === 'SIGNED_OUT') {
        setPostLoginFeedbackOpen(false);
      }
    });

    initializeAuthSession()
      .then(({ session: initialSession, callbackResult }) => {
        if (!active) return;
        setSession(initialSession);
        setAuthLoading(false);

        if (callbackResult?.handled) {
          if (callbackResult.ok && initialSession?.user) {
            setAuthModalOpen(false);
            setCallbackNotice(null);
            setPostLoginFeedbackOpen(true);
          } else {
            setCallbackNotice(callbackResult);
            setAuthModalOpen(true);
          }
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthLoading(false);
      });

    return () => {
      active = false;
      unsubscribe();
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
    if (authLoading) return;
    if (user) {
      setAuthModalOpen(false);
      setPostLoginFeedbackOpen(true);
      return;
    }
    setAuthModalOpen(true);
  };

  const handleGetStartedFree = () => {
    if (authLoading) return;
    if (user) {
      setAuthModalOpen(false);
      setPostLoginFeedbackOpen(true);
      return;
    }
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (nextSession?: Session | null) => {
    if (nextSession) {
      setSession(nextSession);
    }
    setAuthModalOpen(false);
    setCallbackNotice(null);
    setPostLoginFeedbackOpen(true);
  };

  const handleLogout = async () => {
    await signOutUser();
    setSession(null);
    setAuthModalOpen(false);
    setPostLoginFeedbackOpen(false);
    setCallbackNotice(null);
  };

  return (
    <div id="top" className="relative min-h-screen w-full bg-black text-white">
      <ScrubVideo />
      <Navbar
        user={user}
        authLoading={authLoading}
        onOpenLogin={handleOpenAuth}
        onOpenFeedback={() => setPostLoginFeedbackOpen(true)}
        onLogout={handleLogout}
      />

      <main>
        <HeroSection
          authLoading={authLoading}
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

      <Footer
        user={user}
        authLoading={authLoading}
        onOpenLogin={handleOpenAuth}
        onOpenFeedback={() => setPostLoginFeedbackOpen(true)}
        onLogout={handleLogout}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setCallbackNotice(null);
        }}
        onAuthSuccess={handleAuthSuccess}
        user={user}
        onLogout={handleLogout}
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
