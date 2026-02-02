import React, { useEffect, useState } from 'react';
import { useChainBio } from '@/context/StacksContext';
import { ProfileWithLinks } from '../types';

interface PublicProfileProps {
    profileAddress: string;
}

const PublicProfile: React.FC<PublicProfileProps> = ({ profileAddress }) => {
    const { getProfileWithLinks, formatAddress } = useChainBio();
    const [profile, setProfile] = useState<ProfileWithLinks | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const data = await getProfileWithLinks(profileAddress);
                if (data) {
                    setProfile(data);
                } else {
                    setError('Profile not found');
                }
            } catch (err) {
                console.error('Error fetching public profile:', err);
                setError('Failed to load profile');
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, [profileAddress, getProfileWithLinks]);

    const handleGoHome = () => {
        window.location.href = window.location.origin + window.location.pathname;
    };

    if (isLoading) {
        return (
            <div className="dashboard-container w-full min-h-[85vh] p-8 flex flex-col items-center justify-center">
                <div className="animate-pulse text-center">
                    <div className="w-20 h-20 bg-zinc-200 rounded-full mx-auto mb-4"></div>
                    <div className="h-6 bg-zinc-200 rounded w-48 mx-auto mb-2"></div>
                    <div className="h-4 bg-zinc-100 rounded w-32 mx-auto"></div>
                </div>
                <p className="text-xs text-zinc-400 font-bold tracking-widest uppercase mt-6">Loading Profile...</p>
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="dashboard-container w-full min-h-[85vh] p-8 flex flex-col items-center justify-center">
                <div className="text-center">
                    <div className="w-20 h-20 bg-zinc-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <svg className="w-10 h-10 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-black text-zinc-900 mb-2 uppercase">Profile Not Found</h2>
                    <p className="text-xs text-zinc-400 font-medium mb-6">
                        This profile doesn't exist or hasn't been created yet.
                    </p>
                    <button
                        onClick={handleGoHome}
                        className="px-6 py-3 bg-zinc-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-black transition-colors"
                    >
                        Create Your Own
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-container w-full min-h-[85vh] p-8 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="flex items-center justify-between mb-8 px-4">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-[#FF5C00] rounded-xl flex items-center justify-center shadow-lg shadow-orange-100">
                        <div className="w-3 h-4 border-l-4 border-b-4 border-white rounded-bl-sm rotate-45 mb-0.5 ml-0.5"></div>
                    </div>
                    <span className="font-extrabold text-lg tracking-tight uppercase">ChainBio</span>
                </div>

                <button
                    onClick={handleGoHome}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-colors"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Create Your Own
                </button>
            </header>

            {/* Profile Content */}
            <main className="flex-1 overflow-y-auto custom-scroll">
                <div className="max-w-3xl mx-auto">
                    {/* Profile Card */}
                    <div className="card-white p-10 mb-8">
                        <div className="flex items-start gap-6 mb-8">
                            <div className="w-20 h-20 bg-gradient-to-br from-[#FF5C00] to-orange-400 rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-orange-100">
                                {profile.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1">
                                <h1 className="text-3xl font-black text-zinc-900 tracking-tight mb-2">{profile.name}</h1>
                                <p className="text-xs font-mono text-zinc-400 bg-zinc-50 px-3 py-1 rounded-lg inline-block">
                                    {formatAddress(profileAddress)}
                                </p>
                            </div>
                        </div>

                        <p className="text-sm text-zinc-600 leading-relaxed font-medium mb-6">
                            {profile.bio || 'No bio provided.'}
                        </p>

                        <div className="flex items-center gap-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                            <span>Created: Block #{profile['created-at']}</span>
                            <span className="w-1 h-1 rounded-full bg-zinc-300"></span>
                            <span>{profile.links.length} Links</span>
                        </div>
                    </div>

                    {/* Links */}
                    {profile.links.length > 0 && (
                        <div className="card-white p-8">
                            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 mb-6">Links</h2>
                            <div className="space-y-3">
                                {profile.links.map((link, idx) => (
                                    <a
                                        key={link['link-id']}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-4 p-4 bg-zinc-50 rounded-2xl hover:bg-zinc-100 transition-colors group"
                                    >
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-sm ${idx % 2 === 0 ? 'bg-[#FF5C00]' : 'bg-zinc-800'}`}>
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                            </svg>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-sm font-bold text-zinc-900 truncate">{link.title}</h3>
                                            <p className="text-xs text-zinc-400 truncate">{link.url}</p>
                                        </div>
                                        <svg className="w-5 h-5 text-zinc-300 group-hover:text-zinc-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                        </svg>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {profile.links.length === 0 && (
                        <div className="card-white p-10 text-center">
                            <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">No links added yet</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default PublicProfile;
