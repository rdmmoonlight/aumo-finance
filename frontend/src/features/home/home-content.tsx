'use client';

import { Link } from 'react-router';
import { Info, LayoutDashboard, Notebook } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AboutModal } from './AboutModal'; // sesuaikan path jika AboutModal berada di folder berbeda
import { MarketIndicatorsCard } from './market-indicators-card';

export default function HomeContent() {
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);

  return (
    <div className="grid w-full place-items-center py-6">
      <Card className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0F172A] p-6 text-white shadow-2xl">
        <CardContent className="p-6 md:p-8">
          <MarketIndicatorsCard />

          <div className="mt-6 text-center">
            <p className="mx-auto max-w-md text-base leading-relaxed text-white/80">
              Integrated financial & accounting intelligence core. Manage full-cycle general
              ledgers, trial balances, and operational analytics with absolute precision.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button
                asChild
                className="flex items-center gap-2 rounded-xl border border-indigo-300/20 bg-gradient-to-br from-indigo-500/80 to-violet-600/80 text-sm text-white shadow-lg hover:from-indigo-500 hover:to-violet-600"
              >
                <Link to="/dashboard">
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 text-sm text-white hover:bg-white/15"
              >
                <Link to="/journal-entry">
                  <Notebook size={16} /> Journal Entry
                </Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setAboutOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 text-sm text-white/85 hover:bg-white/10 hover:text-white"
              >
                <Info size={16} /> About
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}
