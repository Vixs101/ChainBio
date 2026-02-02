import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { connect, disconnect, isConnected, getLocalStorage, openContractCall } from "@stacks/connect"
import { STACKS_MAINNET, STACKS_TESTNET } from '@stacks/network';
import {
    fetchCallReadOnlyFunction,
    cvToJSON,
    cvToValue,
    uintCV,
    principalCV,
    stringUtf8CV,
    PostConditionMode,
} from '@stacks/transactions'
import { Profile, Link, ProfileWithLinks } from '@/types';

const USE_TESTNET = import.meta.env.VITE_USE_TESTNET === 'true';
const NETWORK = USE_TESTNET ? STACKS_TESTNET : STACKS_MAINNET;
const NETWORK_NAME = USE_TESTNET ? 'testnet' : 'mainnet';

const CONTRACT_ADDRESS = 'ST1BYXWD03VVWJ86SN7SEZJB584104642TKK3X034'
const CONTRACT_NAME = 'ChainBio'



export enum ContractError {
    ERR_INVALID_NAME = 200,
    ERR_INVALID_BIO = 201,
    ERR_PROFILE_NOT_FOUND = 202,
    ERR_UNAUTHORIZED = 203,
    ERR_INVALID_LINK = 204,
    ERR_LINK_NOT_FOUND = 205,
    ERR_MAX_LINKS_REACHED = 206,
    ERR_LINK_INDEX_INVALID = 207,
}

interface ChainBioContextType {
    connected: boolean;
    address: string | null;
    isLoading: boolean;
    pendingTx: string | null; // Track pending transaction type for UI feedback
    error: string | null;
    userProfile: Profile | null;
    userLinks: Link[];
    network: typeof NETWORK;
    networkName: typeof NETWORK_NAME;
    connectWallet: () => Promise<void>;
    disconnectWallet: () => void;
    formatAddress: (address: string | null) => string;
    // Read functions
    getProfile: (user: string) => Promise<Profile | null>;
    getLink: (user: string, linkId: number) => Promise<Link | null>;
    getTotalProfiles: () => Promise<number>;
    hasProfile: (user: string) => Promise<boolean>;
    getProfileWithLinks: (user: string) => Promise<ProfileWithLinks | null>;
    fetchUserProfile: () => Promise<void>;
    fetchUserLinks: () => Promise<void>;
    // Write functions
    createProfile: (name: string, bio: string) => Promise<void>;
    updateProfile: (name: string, bio: string) => Promise<void>;
    addLink: (title: string, url: string) => Promise<void>;
    updateLink: (linkId: number, title: string, url: string) => Promise<void>;
    removeLink: (linkId: number) => Promise<void>;
}

const ChainBioContext = createContext<ChainBioContextType | undefined>(undefined);

export const useChainBio = (): ChainBioContextType => {
    const context = useContext(ChainBioContext);
    if (!context) {
        throw new Error('useChainBio must be used within a ChainBioProvider');
    }
    return context;
};

interface ChainBioProviderProps {
    children: ReactNode;
}

export const ChainBioProvider: React.FC<ChainBioProviderProps> = ({ children }) => {
    const [connected, setConnected] = useState(false);
    const [address, setAddress] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [pendingTx, setPendingTx] = useState<string | null>(null); // null, 'creating-profile', 'updating-profile', 'adding-link', 'updating-link', 'removing-link'
    const [error, setError] = useState<string | null>(null);
    const [userProfile, setUserProfile] = useState<Profile | null>(null);
    const [userLinks, setUserLinks] = useState<Link[]>([]);

    // Check if wallet is already connected on mount
    useEffect(() => {
        checkConnection();
    }, []);

    // Fetch user profile when address changes
    useEffect(() => {
        if (address) {
            fetchUserProfile();
        }
    }, [address]);

    // Fetch user links when profile is available
    useEffect(() => {
        if (address && userProfile) {
            fetchUserLinks();
        }
    }, [address, userProfile]);

    const checkConnection = () => {
        if (isConnected()) {
            setConnected(true);
            const data = getLocalStorage();
            if (data?.addresses?.stx?.[0]?.address) {
                setAddress(data.addresses.stx[0].address);
            }
        }
    };

    const connectWallet = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await connect();
            if (response) {
                setConnected(true);
                const data = getLocalStorage();
                if (data?.addresses?.stx?.[0]?.address) {
                    setAddress(data.addresses.stx[0].address);
                }
            }
        } catch (err) {
            console.error('Error connecting wallet:', err);
            setError('Failed to connect wallet');
        } finally {
            setIsLoading(false);
        }
    };

    const disconnectWallet = useCallback(() => {
        disconnect();
        try {
            localStorage.removeItem('stacks-session');
            localStorage.removeItem('blockstack-session');
        } catch (e) {
            console.error('Error clearing localStorage:', e);
        }
        setConnected(false);
        setAddress(null);
        setError(null);
        setUserProfile(null);
        setUserLinks([]);
    }, []);

    const formatAddress = (addr: string | null): string => {
        if (!addr) return '';
        return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
    };

    // ============ READ-ONLY CONTRACT FUNCTIONS ============

    const getProfile = useCallback(async (user: string): Promise<Profile | null> => {
        try {
            const result = await fetchCallReadOnlyFunction({
                contractAddress: CONTRACT_ADDRESS,
                contractName: CONTRACT_NAME,
                functionName: 'get-profile',
                functionArgs: [principalCV(user)],
                network: NETWORK,
                senderAddress: CONTRACT_ADDRESS,
            });

            const json = cvToJSON(result);

            if (!json || !json.value || !json.value.value) return null;

            const profileData = json.value.value;
            const parsed: Profile = {
                name: profileData.name?.value || '',
                bio: profileData.bio?.value || '',
                'created-at': parseInt(profileData['created-at']?.value || '0'),
                'updated-at': parseInt(profileData['updated-at']?.value || '0'),
                'link-count': parseInt(profileData['link-count']?.value || '0'),
            };

            return parsed;
        } catch (err) {
            console.error('Error getting profile:', err);
            return null;
        }
    }, []);

    const getLink = useCallback(async (user: string, linkId: number): Promise<Link | null> => {
        try {
            const result = await fetchCallReadOnlyFunction({
                contractAddress: CONTRACT_ADDRESS,
                contractName: CONTRACT_NAME,
                functionName: 'get-link',
                functionArgs: [principalCV(user), uintCV(linkId)],
                network: NETWORK,
                senderAddress: CONTRACT_ADDRESS,
            });

            const json = cvToJSON(result);

            if (!json || !json.value || !json.value.value) return null;

            const linkData = json.value.value;
            const parsed: Link = {
                'link-id': linkId,
                title: linkData.title?.value || '',
                url: linkData.url?.value || '',
                'added-at': parseInt(linkData['added-at']?.value || '0'),
            };

            return parsed;
        } catch (err) {
            console.error('Error getting link:', err);
            return null;
        }
    }, []);

    const getTotalProfiles = useCallback(async (): Promise<number> => {
        try {
            const result = await fetchCallReadOnlyFunction({
                contractAddress: CONTRACT_ADDRESS,
                contractName: CONTRACT_NAME,
                functionName: 'get-total-profiles',
                functionArgs: [],
                network: NETWORK,
                senderAddress: CONTRACT_ADDRESS,
            });
            const json = cvToJSON(result);
            return parseInt(json.value) || 0;
        } catch (err) {
            console.error('Error getting total profiles:', err);
            return 0;
        }
    }, []);

    const hasProfile = useCallback(async (user: string): Promise<boolean> => {
        try {
            const result = await fetchCallReadOnlyFunction({
                contractAddress: CONTRACT_ADDRESS,
                contractName: CONTRACT_NAME,
                functionName: 'has-profile',
                functionArgs: [principalCV(user)],
                network: NETWORK,
                senderAddress: CONTRACT_ADDRESS,
            });
            const json = cvToJSON(result);
            return json.value === true;
        } catch (err) {
            console.error('Error checking profile existence:', err);
            return false;
        }
    }, []);

    const getProfileWithLinks = useCallback(async (user: string): Promise<ProfileWithLinks | null> => {
        try {
            const profile = await getProfile(user);
            if (!profile) return null;

            const links: Link[] = [];
            const linkCount = profile['link-count'];

            for (let i = 1; i <= linkCount; i++) {
                const link = await getLink(user, i);
                if (link) {
                    links.push(link);
                }
            }

            return {
                ...profile,
                user,
                links,
            };
        } catch (err) {
            console.error('Error getting profile with links:', err);
            return null;
        }
    }, [getProfile, getLink]);

    const fetchUserProfile = useCallback(async () => {
        if (!address) return;

        try {
            setIsLoading(true);
            const profile = await getProfile(address);
            setUserProfile(profile);
            setError(null);
        } catch (err) {
            console.error('Error fetching user profile:', err);
            setError('Failed to fetch profile');
        } finally {
            setIsLoading(false);
        }
    }, [address, getProfile]);

    const fetchUserLinks = useCallback(async () => {
        if (!address || !userProfile) return;

        try {
            const links: Link[] = [];
            const linkCount = userProfile['link-count'];

            for (let i = 1; i <= linkCount; i++) {
                const link = await getLink(address, i);
                if (link) {
                    links.push(link);
                }
            }

            setUserLinks(links);
        } catch (err) {
            console.error('Error fetching user links:', err);
        }
    }, [address, userProfile, getLink]);

    // ============ WRITE CONTRACT FUNCTIONS ============

    const createProfile = useCallback(async (name: string, bio: string): Promise<void> => {
        if (!address) {
            throw new Error('Wallet not connected');
        }

        const safeName = name.slice(0, 50);
        const safeBio = bio.slice(0, 500);

        console.log('Creating profile with:', {
            contractAddress: CONTRACT_ADDRESS,
            contractName: CONTRACT_NAME,
            name: safeName,
            bio: safeBio,
            network: NETWORK_NAME
        });

        setPendingTx('creating-profile');

        return new Promise((resolve, reject) => {
            openContractCall({
                contractAddress: CONTRACT_ADDRESS,
                contractName: CONTRACT_NAME,
                functionName: 'create-profile',
                functionArgs: [
                    stringUtf8CV(safeName),
                    stringUtf8CV(safeBio)
                ],
                network: NETWORK,
                postConditionMode: PostConditionMode.Allow,
                postConditions: [],
                onFinish: async (data) => {
                    console.log('Profile creation finished:', data);
                    // Wait longer for the transaction to be confirmed on-chain
                    // The profile fetch will automatically trigger links fetch via the useEffect
                    setTimeout(() => {
                        fetchUserProfile();
                        setPendingTx(null);
                    }, 15000); // 15 seconds to allow transaction confirmation
                    resolve();
                },
                onCancel: () => {
                    console.log('Profile creation cancelled');
                    setPendingTx(null);
                    reject(new Error('Transaction cancelled by user'));
                },
            });
        });
    }, [address, fetchUserProfile]);

    const updateProfile = useCallback(async (name: string, bio: string): Promise<void> => {
        if (!address) {
            throw new Error('Wallet not connected');
        }

        const safeName = name.slice(0, 50);
        const safeBio = bio.slice(0, 500);

        console.log('Updating profile with:', {
            name: safeName,
            bio: safeBio
        });

        setPendingTx('updating-profile');

        return new Promise((resolve, reject) => {
            openContractCall({
                contractAddress: CONTRACT_ADDRESS,
                contractName: CONTRACT_NAME,
                functionName: 'update-profile',
                functionArgs: [
                    stringUtf8CV(safeName),
                    stringUtf8CV(safeBio)
                ],
                network: NETWORK,
                postConditionMode: PostConditionMode.Allow,
                postConditions: [],
                onFinish: async (data) => {
                    console.log('Profile update finished:', data);
                    setTimeout(() => {
                        fetchUserProfile();
                        setPendingTx(null);
                    }, 15000); // 15 seconds to allow transaction confirmation
                    resolve();
                },
                onCancel: () => {
                    console.log('Profile update cancelled');
                    setPendingTx(null);
                    reject(new Error('Transaction cancelled by user'));
                },
            });
        });
    }, [address, fetchUserProfile]);

    const addLink = useCallback(async (title: string, url: string): Promise<void> => {
        if (!address) {
            throw new Error('Wallet not connected');
        }

        const safeTitle = title.slice(0, 50);
        const safeUrl = url.slice(0, 200);

        console.log('Adding link:', {
            title: safeTitle,
            url: safeUrl
        });

        setPendingTx('adding-link');

        return new Promise((resolve, reject) => {
            openContractCall({
                contractAddress: CONTRACT_ADDRESS,
                contractName: CONTRACT_NAME,
                functionName: 'add-link',
                functionArgs: [
                    stringUtf8CV(safeTitle),
                    stringUtf8CV(safeUrl)
                ],
                network: NETWORK,
                postConditionMode: PostConditionMode.Allow,
                postConditions: [],
                onFinish: async (data) => {
                    console.log('Link addition finished:', data);
                    setTimeout(() => {
                        fetchUserProfile();
                        setPendingTx(null);
                    }, 15000); // 15 seconds to allow transaction confirmation
                    resolve();
                },
                onCancel: () => {
                    console.log('Link addition cancelled');
                    setPendingTx(null);
                    reject(new Error('Transaction cancelled by user'));
                },
            });
        });
    }, [address, fetchUserProfile]);

    const updateLink = useCallback(async (linkId: number, title: string, url: string): Promise<void> => {
        if (!address) {
            throw new Error('Wallet not connected');
        }

        const safeTitle = title.slice(0, 50);
        const safeUrl = url.slice(0, 200);

        console.log('Updating link:', {
            linkId,
            title: safeTitle,
            url: safeUrl
        });

        setPendingTx('updating-link');

        return new Promise((resolve, reject) => {
            openContractCall({
                contractAddress: CONTRACT_ADDRESS,
                contractName: CONTRACT_NAME,
                functionName: 'update-link',
                functionArgs: [
                    uintCV(linkId),
                    stringUtf8CV(safeTitle),
                    stringUtf8CV(safeUrl)
                ],
                network: NETWORK,
                postConditionMode: PostConditionMode.Allow,
                postConditions: [],
                onFinish: async (data) => {
                    console.log('Link update finished:', data);
                    setTimeout(() => {
                        fetchUserProfile();
                        setPendingTx(null);
                    }, 15000); // 15 seconds to allow transaction confirmation
                    resolve();
                },
                onCancel: () => {
                    console.log('Link update cancelled');
                    setPendingTx(null);
                    reject(new Error('Transaction cancelled by user'));
                },
            });
        });
    }, [address, fetchUserProfile]);

    const removeLink = useCallback(async (linkId: number): Promise<void> => {
        if (!address) {
            throw new Error('Wallet not connected');
        }

        console.log('Removing link:', linkId);

        setPendingTx('removing-link');

        return new Promise((resolve, reject) => {
            openContractCall({
                contractAddress: CONTRACT_ADDRESS,
                contractName: CONTRACT_NAME,
                functionName: 'remove-link',
                functionArgs: [uintCV(linkId)],
                network: NETWORK,
                postConditionMode: PostConditionMode.Allow,
                postConditions: [],
                onFinish: async (data) => {
                    console.log('Link removal finished:', data);
                    setTimeout(() => {
                        fetchUserProfile();
                        setPendingTx(null);
                    }, 15000); // 15 seconds to allow transaction confirmation
                    resolve();
                },
                onCancel: () => {
                    console.log('Link removal cancelled');
                    setPendingTx(null);
                    reject(new Error('Transaction cancelled by user'));
                },
            });
        });
    }, [address, fetchUserProfile]);

    const value: ChainBioContextType = {
        connected,
        address,
        isLoading,
        pendingTx,
        error,
        userProfile,
        userLinks,
        network: NETWORK,
        networkName: NETWORK_NAME,
        connectWallet,
        disconnectWallet,
        formatAddress,
        getProfile,
        getLink,
        getTotalProfiles,
        hasProfile,
        getProfileWithLinks,
        fetchUserProfile,
        fetchUserLinks,
        createProfile,
        updateProfile,
        addLink,
        updateLink,
        removeLink,
    };

    return (
        <ChainBioContext.Provider value={value}>
            {children}
        </ChainBioContext.Provider>
    );
};

export default ChainBioContext;