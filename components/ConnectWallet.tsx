
import React from 'react';
import { useChainBio } from '@/context/StacksContext';

const ConnectWallet: React.FC = () => {
  const { isLoading, connectWallet } = useChainBio();
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="dashboard-container w-full max-w-lg p-20 flex flex-col items-center justify-center text-center">
        <button
          onClick={connectWallet}
          disabled={isLoading}
          className="px-12 h-16 bg-[#1a1a1a] text-white rounded-[1.5rem] font-bold text-sm tracking-widest uppercase shadow-xl hover:bg-black transition-transform active:scale-95 disabled:bg-zinc-300 disabled:scale-100"
        >
          {isLoading ? 'Connecting...' : 'Connect Stacks Wallet'}
        </button>
      </div>
    </div>
  );
};

export default ConnectWallet;
