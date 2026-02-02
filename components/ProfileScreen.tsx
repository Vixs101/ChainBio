import React from 'react';
import { useChainBio } from '@/context/StacksContext';
import ProfileForm from './ProfileForm';
import LinksManager from './LinksManager';
import ShareButton from './ShareButton';

interface Props {
  userAddress: string | null;
}

const ProfileScreen: React.FC<Props> = ({ userAddress }) => {
  const {
    userProfile,
    userLinks,
    isLoading,
    error,
  } = useChainBio();

  // Note: Profile fetching is handled in the ChainBioProvider when address changes

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <section className="card-white p-12 text-center">
          <div className="animate-pulse">
            <div className="w-16 h-16 bg-zinc-200 rounded-full mx-auto mb-4"></div>
            <div className="h-4 bg-zinc-200 rounded w-48 mx-auto mb-2"></div>
            <div className="h-3 bg-zinc-100 rounded w-32 mx-auto"></div>
          </div>
          <p className="text-xs text-zinc-400 font-bold tracking-widest uppercase mt-6">Loading Profile...</p>
        </section>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <section className="card-white p-12 text-center">
          <p className="text-xs text-red-500 font-bold tracking-widest uppercase">{error}</p>
        </section>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <section className="card-white p-12">
          <header className="mb-10 text-center">
            <h2 className="text-2xl font-black text-zinc-900 tracking-tight mb-2 uppercase">Create Profile</h2>
            <p className="text-xs text-zinc-400 font-bold tracking-widest uppercase">Protocol Registration Required</p>
          </header>
          <ProfileForm existingProfile={null} />
        </section>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-12 gap-8 pb-10">
      {/* 1. Profile Overview (Main Large Card) */}
      <div className="col-span-12 lg:col-span-7 card-white p-10 flex flex-col relative overflow-hidden">
        <div className="flex justify-between items-start mb-10">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 bg-zinc-100 rounded-[1.25rem] flex items-center justify-center text-zinc-400 shadow-inner">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            </div>
            <div>
              <h2 className="text-3xl font-black text-zinc-900 tracking-tighter uppercase">{userProfile.name}</h2>
              <p className="text-[11px] text-zinc-400 font-bold uppercase tracking-widest mt-1">Identity Assets Managed</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {userAddress && <ShareButton address={userAddress} />}
            <div className="bg-zinc-50 px-4 py-2 rounded-2xl border border-zinc-100">
              <span className="text-[10px] font-bold text-zinc-500 uppercase">Status: </span>
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Active</span>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <p className="text-sm text-zinc-500 leading-relaxed font-medium mb-10 max-w-xl">
            {userProfile.bio}
          </p>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">Link Capacity</h3>
              <span className="text-[10px] font-bold text-zinc-900">{userLinks.length} / 10 Slots</span>
            </div>
            <div className="flex gap-2 h-12 items-end">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-xl transition-all duration-500 ${i < userLinks.length ? 'h-full bg-zinc-900 shadow-lg shadow-zinc-200' : 'h-1/3 bg-zinc-100'}`}
                ></div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-tighter">Registered Block</span>
            <span className="text-xl font-black text-zinc-900 font-mono">#{userProfile['created-at']}</span>
          </div>
          <div className="w-px h-8 bg-zinc-100"></div>
          <div className="flex flex-col">
            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-tighter">Revision Height</span>
            <span className="text-xl font-black text-zinc-900 font-mono">#{userProfile['updated-at']}</span>
          </div>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-5 flex flex-col gap-8">
        <section className="flex-1 card-white p-8 flex flex-col overflow-hidden">
          <header className="mb-6 flex justify-between items-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">Your Registry</h2>
            <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
          </header>
          <div className="flex-1 overflow-y-auto custom-scroll pr-1">
            <LinksManager />
          </div>
        </section>
      </div>

      {/* 3. Forms (Bottom Section) */}
      <div className="col-span-12 lg:col-span-6 card-white p-8">
        <header className="mb-8 px-2 border-b border-zinc-50 pb-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">Update Profile Narrative</h2>
        </header>
        <ProfileForm existingProfile={userProfile} />
      </div>

      <div className="col-span-12 lg:col-span-6 flex flex-col gap-6">
        <section className="card-white p-8 bg-zinc-900 text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-125 transition-transform duration-700"></div>
          <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Protocol Security</h3>
          <p className="text-[11px] text-zinc-400 leading-relaxed font-medium mb-8">
            Every action you perform on ChainBio is a verifiable transaction on the Stacks blockchain, anchored directly to Bitcoin's block history.
          </p>
          <div className="flex items-center gap-4 text-[10px] font-bold uppercase">
            <span className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Decentralized
            </span>
            <span className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Immutable
            </span>
          </div>
        </section>

        <div className="card-white p-8 flex-1 border-2 border-dashed border-zinc-100 flex flex-col items-center justify-center text-center opacity-40">
          <div className="w-10 h-10 rounded-full bg-zinc-50 mb-3 flex items-center justify-center">
            <svg className="w-5 h-5 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Advanced features coming soon</p>
        </div>
      </div>
    </div>
  );
};

export default ProfileScreen;
