import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { Lock, ShieldCheck, Loader2, Download } from 'lucide-react';
import { getTelegramLink } from '../lib/telegramUtils';

export default function SquadSection({ isAdmin }: { isAdmin: boolean }) {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [squadMembers, setSquadMembers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    telegram: '',
    personalWallet: '',
    amplifyWallet: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  const [isLocalAdmin, setIsLocalAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'demo') {
      setIsAuthenticated(true);
    } else {
      alert('Invalid Password');
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === '6213') {
      setIsLocalAdmin(true);
      setShowAdminLogin(false);
    } else {
      alert('Invalid Admin Password');
    }
  };

  const effectiveIsAdmin = isAdmin || isLocalAdmin;

  useEffect(() => {
    if (effectiveIsAdmin) {
      const fetchSquad = async () => {
        try {
          const querySnapshot = await getDocs(collection(db, 'squad_members'));
          setSquadMembers(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (error) {
          handleFirestoreError(error, OperationType.LIST, 'squad_members');
        }
      };
      fetchSquad();
    }
  }, [effectiveIsAdmin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'squad_members'), {
        ...formData,
        timestamp: serverTimestamp()
      });
      setSubmitted(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'squad_members');
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    const headers = ['Name', 'Email', 'Telegram', 'Personal Wallet', 'Amplify Wallet', 'Timestamp'];
    const rows = squadMembers.map(m => [
      m.name, 
      m.email, 
      m.telegram, 
      m.personalWallet, 
      m.amplifyWallet, 
      m.timestamp ? new Date(m.timestamp.seconds * 1000).toLocaleString() : ''
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'squad_members.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isAuthenticated && !effectiveIsAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <form onSubmit={handleLogin} className="bg-[#0E0E0E] p-8 rounded-2xl border border-white/10 w-full max-w-sm">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#39FF14]" /> Squad Access
          </h2>
          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-lg py-2 px-4 text-white mb-4 focus:outline-none focus:border-[#39FF14]/50"
          />
          <button type="submit" className="w-full bg-white text-black font-bold py-2 rounded-lg hover:bg-zinc-200 transition-colors">
            Unlock
          </button>
        </form>
        
        {!showAdminLogin ? (
          <button onClick={() => setShowAdminLogin(true)} className="mt-8 text-xs text-zinc-600 hover:text-zinc-400">
            Admin Access
          </button>
        ) : (
          <form onSubmit={handleAdminLogin} className="mt-8 flex gap-2">
            <input
              type="password"
              placeholder="Admin Password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              className="bg-[#1A1A1A] border border-white/10 rounded-lg py-1 px-3 text-white text-sm focus:outline-none focus:border-[#39FF14]/50"
            />
            <button type="submit" className="bg-zinc-800 text-white px-3 py-1 rounded-lg text-sm hover:bg-zinc-700">
              Enter
            </button>
          </form>
        )}
      </div>
    );
  }

  if (effectiveIsAdmin) {
    return (
      <div className="max-w-6xl mx-auto bg-[#0E0E0E] p-8 rounded-2xl border border-white/10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Admin Dashboard - Squad Members</h2>
          <button onClick={downloadCSV} className="bg-[#39FF14] text-black font-bold py-2 px-4 rounded-lg hover:bg-[#2ae500] transition-colors flex items-center gap-2 text-sm">
            <Download className="w-4 h-4" /> Export to CSV (Google Sheets)
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-300">
            <thead className="text-xs uppercase bg-[#1A1A1A] text-zinc-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Telegram</th>
                <th className="px-4 py-3">Personal Wallet</th>
                <th className="px-4 py-3">Amplify Wallet</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {squadMembers.map(member => (
                <tr key={member.id} className="border-b border-white/5">
                  <td className="px-4 py-3">{member.name}</td>
                  <td className="px-4 py-3">{member.email}</td>
                  <td className="px-4 py-3">{member.telegram}</td>
                  <td className="px-4 py-3 font-bold text-xs">{member.personalWallet}</td>
                  <td className="px-4 py-3 font-bold text-xs">{member.amplifyWallet}</td>
                  <td className="px-4 py-3 text-xs text-zinc-500">{member.timestamp ? new Date(member.timestamp.seconds * 1000).toLocaleDateString() : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button onClick={() => setIsLocalAdmin(false)} className="mt-8 text-sm text-zinc-500 hover:text-white">
          &larr; Back to Registration
        </button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="bg-[#0E0E0E] p-8 rounded-2xl border-[#39FF14]/30 border text-center max-w-2xl">
          <ShieldCheck className="w-16 h-16 text-[#39FF14] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-4">Registration Received</h2>
          <div className="text-zinc-300 space-y-4 text-left bg-[#1A1A1A] p-6 rounded-xl border border-white/5">
            <p>Welcome to the Squad. This will be a series of tasks and bounties overall.</p>
            <p><strong className="text-[#39FF14]">Initial Task:</strong> Use the bot, get familiar with it, and then write a multi-layer tweet explaining how it went. For example: <em>"I was given a test amount to use the Amplified Bot and this was my experience... I did this... I thought it went like this..."</em></p>
            <p>This will be followed by a lot of bounties involving social media and especially recruiting other individuals into the project.</p>
            <p><strong className="text-[#39FF14]">Gamified Recruiting:</strong> Every referral to the bot and the community you make, you earn. There is an incentive to perform better than your team to see who is the top most effective recruiter to the project. More success equals bonus bounty payouts.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="max-w-2xl mx-auto bg-[#0E0E0E] p-8 rounded-2xl border border-white/10">
        <div className="text-xs text-danger mb-4 text-center">(Not Investment Advice / Do Your Own Research)</div>
        <h2 className="text-2xl font-bold text-white mb-2">Squad Registration</h2>
        
        <div className="mb-8 p-4 bg-[#1A1A1A] rounded-xl border border-[#39FF14]/20 text-sm text-zinc-300 space-y-3">
          <p><strong>Welcome to the Squad.</strong> This program consists of a series of tasks and bounties.</p>
          <p><strong>Initial Task:</strong> Use the bot, get familiar, and write a multi-layer tweet explaining your experience (e.g., <em>"I was given a test amount to use the Amplified Bot and this was my experience... I did this... I thought it went like this..."</em>).</p>
          <p><strong>Gamified Recruiting:</strong> This will be followed by bounties involving social media and recruiting. Every referral to the bot and community earns you rewards. Compete to be the top recruiter—more success equals bonus bounty payouts.</p>
        </div>

        <p className="text-zinc-400 mb-6 text-sm">
          Please go to <a href={getTelegramLink()} target="_blank" rel="noreferrer" className="text-[#39FF14] hover:underline">@AmplifiedTradingBot</a> to get your deposit address (Amplified Bot SOL wallet address) before registering.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Name" required className="w-full bg-[#1A1A1A] border border-white/10 rounded-lg py-2 px-4 text-white" onChange={e => setFormData({...formData, name: e.target.value})} />
          <input type="email" placeholder="Email" required className="w-full bg-[#1A1A1A] border border-white/10 rounded-lg py-2 px-4 text-white" onChange={e => setFormData({...formData, email: e.target.value})} />
          <input type="text" placeholder="Telegram Username" required className="w-full bg-[#1A1A1A] border border-white/10 rounded-lg py-2 px-4 text-white" onChange={e => setFormData({...formData, telegram: e.target.value})} />
          <input type="text" placeholder="Personal SOL Wallet Address" required className="w-full bg-[#1A1A1A] border border-white/10 rounded-lg py-2 px-4 text-white" onChange={e => setFormData({...formData, personalWallet: e.target.value})} />
          <input type="text" placeholder="Amplified Bot SOL Wallet Address" required className="w-full bg-[#1A1A1A] border border-white/10 rounded-lg py-2 px-4 text-white" onChange={e => setFormData({...formData, amplifyWallet: e.target.value})} />
          <button type="submit" disabled={loading} className="w-full bg-[#39FF14] text-black font-bold py-2 rounded-lg hover:bg-[#2ae500] transition-colors flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Registration'}
          </button>
        </form>
      </div>

      <div className="flex justify-center mt-12">
        {!showAdminLogin ? (
          <button onClick={() => setShowAdminLogin(true)} className="text-xs text-zinc-700 hover:text-zinc-500 transition-colors">
            Admin Section
          </button>
        ) : (
          <form onSubmit={handleAdminLogin} className="flex gap-2 items-center">
            <input
              type="password"
              placeholder="Admin Password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              className="bg-[#1A1A1A] border border-white/10 rounded-lg py-1 px-3 text-white text-sm focus:outline-none focus:border-[#39FF14]/50"
            />
            <button type="submit" className="bg-zinc-800 text-white px-3 py-1 rounded-lg text-sm hover:bg-zinc-700">
              Enter
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
