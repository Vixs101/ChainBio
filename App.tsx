import React, { useEffect, useState } from 'react';
import ConnectWallet from './components/ConnectWallet';
import ProfileScreen from './components/ProfileScreen';
import PublicProfile from './components/PublicProfile';
import { useChainBio } from '@/context/StacksContext';

const App: React.FC = () => {
  const { connected, address, disconnectWallet, formatAddress } = useChainBio();
  const [sharedProfileAddress, setSharedProfileAddress] = useState<string | null>(null);

  // Check for shared profile URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const profileParam = params.get('profile');
    if (profileParam) {
      setSharedProfileAddress(profileParam);
    }
  }, []);

  // If viewing a shared profile, show PublicProfile component
  if (sharedProfileAddress) {
    return <PublicProfile profileAddress={sharedProfileAddress} />;
  }

  if (!connected) {
    return <ConnectWallet />;
  }

  return (
    <div className="dashboard-container w-full min-h-[85vh] p-8 flex flex-col overflow-hidden">
      <header className="flex items-center justify-between mb-8 px-4">
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#FF5C00] rounded-xl flex items-center justify-center shadow-lg shadow-orange-100">
              <div className="w-3 h-4 border-l-4 border-b-4 border-white rounded-bl-sm rotate-45 mb-0.5 ml-0.5"></div>
            </div>
            <span className="font-extrabold text-lg tracking-tight uppercase">ChainBio</span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-widest text-zinc-400">
            <span className="text-zinc-900 border-b-2 border-zinc-900 pb-1">Registry</span>
            <span className="cursor-not-allowed opacity-30">Explorer</span>
            <span className="cursor-not-allowed opacity-30">Analytics</span>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">Connected Wallet</span>
            <span className="text-[11px] font-mono font-bold text-zinc-800">{formatAddress(address)}</span>
          </div>
          <button
            onClick={disconnectWallet}
            className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-zinc-400 hover:text-red-500 transition-colors shadow-sm border border-zinc-100"
            title="Disconnect"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto custom-scroll pr-2">
        <ProfileScreen userAddress={address} />
      </main>
    </div>
  );
};

export default App;
