import React, { useState, useEffect } from 'react';
import { LIMITS } from '../constants';
import { Profile } from '../types';
import { useChainBio } from '@/context/StacksContext';

interface Props {
  existingProfile: Profile | null;
}

const ProfileForm: React.FC<Props> = ({ existingProfile }) => {
  const { createProfile, updateProfile, isLoading, pendingTx } = useChainBio();

  const [name, setName] = useState(existingProfile?.name || '');
  const [bio, setBio] = useState(existingProfile?.bio || '');

  useEffect(() => {
    if (existingProfile) {
      setName(existingProfile.name);
      setBio(existingProfile.bio);
    }
  }, [existingProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (existingProfile) {
        await updateProfile(name, bio);
      } else {
        await createProfile(name, bio);
      }
    } catch (err) {
      console.error('Profile submission error:', err);
    }
  };

  const nameValid = name.length > 0 && name.length <= LIMITS.NAME_MAX_LENGTH;
  const bioValid = bio.length <= LIMITS.BIO_MAX_LENGTH;
  const hasPendingTx = pendingTx !== null;
  const isBusy = hasPendingTx || isLoading;

  // Get button text based on pending transaction type
  const getButtonText = () => {
    if (pendingTx === 'creating-profile') return 'Creating Profile... (Confirming on Chain)';
    if (pendingTx === 'updating-profile') return 'Updating Profile... (Confirming on Chain)';
    if (hasPendingTx) return 'Transaction Pending...';
    return existingProfile ? 'update-profile' : 'create-profile';
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <div className="flex justify-between items-center px-1">
          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Name</label>
          <span className="text-[10px] font-mono text-zinc-300">{name.length}/{LIMITS.NAME_MAX_LENGTH}</span>
        </div>
        <input
          type="text"
          value={name}
          maxLength={LIMITS.NAME_MAX_LENGTH}
          onChange={(e) => setName(e.target.value)}
          className="w-full soft-input px-5 py-3 text-sm font-semibold"
          placeholder="50 chars max"
          required
          disabled={isBusy}
        />
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center px-1">
          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Bio</label>
          <span className="text-[10px] font-mono text-zinc-300">{bio.length}/{LIMITS.BIO_MAX_LENGTH}</span>
        </div>
        <textarea
          value={bio}
          maxLength={LIMITS.BIO_MAX_LENGTH}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          className="w-full soft-input px-5 py-3 text-sm font-medium resize-none leading-relaxed"
          placeholder="500 chars max"
          disabled={isBusy}
        />
      </div>

      <button
        type="submit"
        disabled={isBusy || !nameValid || !bioValid}
        className="w-full h-12 bg-zinc-900 text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-all disabled:opacity-30 shadow-lg shadow-zinc-100"
      >
        {getButtonText()}
      </button>
    </form>
  );
};

export default ProfileForm;

