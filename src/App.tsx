/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import RaidPage from './components/RaidPage';
import PayoutCalculator from './components/PayoutCalculator';
import SquadSection from './components/SquadSection';

import { getTelegramLink } from './lib/telegramUtils';
import { auth, db } from './firebase';
import { onAuthStateChanged, User, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';

import { ShieldCheck, Zap, Twitter, Trophy, Users, FileText, BarChart3 } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'report' | 'raid' | 'dashboard' | 'squad'>('report');
  const [telegramLink, setTelegramLink] = useState(getTelegramLink());
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
      
      if (currentUser) {
        // Listen to user document for role
        const unsubscribeUser = onSnapshot(doc(db, 'users', currentUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            setUserRole(docSnap.data().role || 'user');
          } else {
            // Default role for jasonbitg@gmail.com if doc doesn't exist
            if (currentUser.email === 'jasonbitg@gmail.com') {
              setUserRole('admin');
            } else {
              setUserRole('user');
            }
          }
        });
        return () => unsubscribeUser();
      } else {
        setUserRole(null);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const handleTelegramClick = () => {
    setTelegramLink(getTelegramLink());
  };

  const isAdmin = userRole === 'admin' || (user?.email === 'jasonbitg@gmail.com' && user?.emailVerified);

  return (
    <div className="bg-[#0E0E0E] text-[#E5E2E1] font-sans min-h-screen flex flex-col overflow-x-hidden w-full max-w-[100vw]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#0E0E0E]/90 backdrop-blur-md border-b border-white/10 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between py-4 lg:h-20 gap-4 lg:gap-0">
            <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-8 w-full lg:w-auto">
              <div className="flex items-center gap-3 w-full lg:w-auto justify-center lg:justify-start">
                <div className="w-10 h-10 bg-[#39FF14] rounded-lg flex items-center justify-center shrink-0">
                  <Zap className="w-6 h-6 text-black fill-current" />
                </div>
                <span className="text-2xl font-black tracking-tighter text-white uppercase">AMPLIFIED</span>
              </div>
              
              <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 w-full lg:w-auto overflow-x-auto no-scrollbar">
                {[
                  { id: 'report', label: 'REPORT', icon: FileText },
                  { id: 'raid', label: 'RAID PAGE', icon: Twitter },
                  { id: 'dashboard', label: 'PAYOUT CALCULATOR', icon: Trophy },
                  { id: 'squad', label: 'SQUAD PAGE', icon: Users },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-[10px] sm:text-xs font-bold tracking-tight transition-all whitespace-nowrap flex-1 lg:flex-none ${
                      activeTab === tab.id
                        ? 'bg-[#39FF14] text-black'
                        : 'text-zinc-500 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <tab.icon className="w-3.5 h-3.5 hidden sm:block" />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-4">
              {user && isAdmin && (
                <div className="flex items-center gap-2 px-3 py-1 bg-[#39FF14]/10 border border-[#39FF14]/20 rounded-full">
                  <ShieldCheck className="w-3 h-3 text-[#39FF14]" />
                  <span className="text-[10px] font-bold tracking-tight text-[#39FF14] uppercase">ADMIN ACCESS</span>
                </div>
              )}
              <a 
                href={telegramLink}
                target="_blank"
                rel="noreferrer"
                onClick={handleTelegramClick}
                className="flex items-center gap-2 bg-white hover:bg-zinc-200 text-black px-6 py-2.5 rounded-xl font-bold text-xs tracking-tight transition-all shrink-0"
              >
                TRADE NOW
              </a>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-[1440px] mx-auto py-12 flex-grow w-full">
        {!isAuthReady ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-8 h-8 border-4 border-[#39FF14] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {activeTab === 'report' && (
              <div className="flex flex-col gap-12 px-6 md:px-12">
                <div className="w-full h-[800px] bg-[#131313] rounded-2xl border border-white/5 overflow-hidden">
                  <iframe 
                    src="/report.html" 
                    className="w-full h-full"
                    title="Investor Report"
                  />
                </div>
                
                <div className="w-full h-[600px] bg-[#131313] rounded-2xl border border-white/5 overflow-hidden">
                  <iframe 
                    src="https://dexscreener.com/solana/6kQaRQrWmmjivADDTxarmYivfjnehJDRJ6bQZEik9ds4?embed=1&theme=dark" 
                    className="w-full h-full"
                    title="DexScreener Chart"
                  />
                </div>
              </div>
            )}

            {activeTab === 'raid' && (
              <RaidPage isAdmin={isAdmin} />
            )}

            {activeTab === 'dashboard' && (
              <div className="px-6 md:px-12">
                <PayoutCalculator />
              </div>
            )}

            {activeTab === 'squad' && (
              <div className="px-6 md:px-12">
                <SquadSection isAdmin={isAdmin} />
              </div>
            )}
          </>
        )}
      </main>

      <footer className="bg-[#0E0E0E] mt-auto py-12 border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-12 text-center">
          <div className="text-lg font-black text-[#39FF14] tracking-tight uppercase">AMPLIFIED BOT — THE FUTURE OF TRADING</div>
          <div className="text-xs text-zinc-600 mt-4">(Not Investment Advice / Do Your Own Research)</div>
        </div>
      </footer>
    </div>
  );
}
