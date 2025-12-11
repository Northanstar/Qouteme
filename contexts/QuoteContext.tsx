import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Quote, SavedQuote, UserProfile, SearchFilters } from '@/types';

interface QuoteContextType {
    currentQuote: Quote | null;
    savedQuotes: SavedQuote[];
    userProfile: UserProfile | null;
    loading: boolean;
    error: string | null;
    generateNewQuote: () => Promise<void>;
    saveQuote: (quote: Quote) => Promise<void>;
    unsaveQuote: (quoteId: string) => Promise<void>;
    searchQuotes: (filters: SearchFilters) => Promise<Quote[]>;
    updateUserProfile: (profile: Partial<UserProfile>) => Promise<void>;
    isQuoteSaved: (quoteId: string) => boolean;
}

const QuoteContext = createContext<QuoteContextType | undefined>(undefined);

const STORAGE_KEYS = {
    SAVED_QUOTES: '@saved_quotes',
    USER_PROFILE: '@user_profile',
    CURRENT_QUOTE: '@current_quote',
};

// Using DummyJSON API - free, reliable, no auth required
const QUOTES_API = 'https://dummyjson.com/quotes';

export const QuoteProvider = ({ children }: { children: ReactNode }) => {
    const [currentQuote, setCurrentQuote] = useState<Quote | null>(null);
    const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>([]);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Load saved data on mount
    useEffect(() => {
        loadSavedData();
    }, []);

    const loadSavedData = async () => {
        try {
            const [savedQuotesData, profileData, currentQuoteData] = await Promise.all([
                AsyncStorage.getItem(STORAGE_KEYS.SAVED_QUOTES),
                AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE),
                AsyncStorage.getItem(STORAGE_KEYS.CURRENT_QUOTE),
            ]);

            if (savedQuotesData) {
                setSavedQuotes(JSON.parse(savedQuotesData));
            }

            if (profileData) {
                setUserProfile(JSON.parse(profileData));
            } else {
                // Create default profile
                const defaultProfile: UserProfile = {
                    id: Date.now().toString(),
                    username: 'Quote Lover',
                    createdAt: new Date().toISOString(),
                };
                setUserProfile(defaultProfile);
                await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(defaultProfile));
            }

            if (currentQuoteData) {
                setCurrentQuote(JSON.parse(currentQuoteData));
            } else {
                // Generate initial quote
                await generateNewQuote();
            }
        } catch (err) {
            console.error('Error loading saved data:', err);
            setError('Failed to load saved data');
        }
    };

    const generateNewQuote = async () => {
        setLoading(true);
        setError(null);
        try {
            // Get random quote ID (DummyJSON has quotes 1-1454)
            const randomId = Math.floor(Math.random() * 1454) + 1;
            const response = await fetch(`${QUOTES_API}/${randomId}`);
            if (!response.ok) throw new Error('Failed to fetch quote');

            const data = await response.json();

            // Convert to our Quote format
            const quote: Quote = {
                _id: data.id.toString(),
                content: data.quote,
                author: data.author,
                tags: ['inspirational'],
                authorSlug: data.author.toLowerCase().replace(/\s+/g, '-'),
                length: data.quote.length,
                dateAdded: new Date().toISOString(),
                dateModified: new Date().toISOString(),
            };

            setCurrentQuote(quote);
            await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_QUOTE, JSON.stringify(quote));
        } catch (err) {
            console.error('Error generating quote:', err);
            setError('Failed to generate new quote. Please check your internet connection.');
        } finally {
            setLoading(false);
        }
    };

    const saveQuote = async (quote: Quote) => {
        try {
            const savedQuote: SavedQuote = {
                ...quote,
                savedAt: new Date().toISOString(),
            };

            const updatedSavedQuotes = [...savedQuotes, savedQuote];
            setSavedQuotes(updatedSavedQuotes);
            await AsyncStorage.setItem(STORAGE_KEYS.SAVED_QUOTES, JSON.stringify(updatedSavedQuotes));
        } catch (err) {
            console.error('Error saving quote:', err);
            setError('Failed to save quote');
        }
    };

    const unsaveQuote = async (quoteId: string) => {
        try {
            const updatedSavedQuotes = savedQuotes.filter(q => q._id !== quoteId);
            setSavedQuotes(updatedSavedQuotes);
            await AsyncStorage.setItem(STORAGE_KEYS.SAVED_QUOTES, JSON.stringify(updatedSavedQuotes));
        } catch (err) {
            console.error('Error unsaving quote:', err);
            setError('Failed to remove saved quote');
        }
    };

    const searchQuotes = async (filters: SearchFilters): Promise<Quote[]> => {
        setLoading(true);
        setError(null);
        try {
            // Fetch quotes with search query
            const url = filters.query
                ? `${QUOTES_API}/search?q=${encodeURIComponent(filters.query)}`
                : `${QUOTES_API}?limit=30`;

            const response = await fetch(url);

            if (!response.ok) throw new Error('Failed to search quotes');

            const data = await response.json();

            // Convert DummyJSON format to our Quote format
            const quotes: Quote[] = data.quotes.map((item: any) => ({
                _id: item.id.toString(),
                content: item.quote,
                author: item.author,
                tags: ['inspirational'],
                authorSlug: item.author.toLowerCase().replace(/\s+/g, '-'),
                length: item.quote.length,
                dateAdded: new Date().toISOString(),
                dateModified: new Date().toISOString(),
            }));

            return quotes;
        } catch (err) {
            console.error('Error searching quotes:', err);
            setError('Failed to search quotes. Please check your internet connection.');
            return [];
        } finally {
            setLoading(false);
        }
    };

    const updateUserProfile = async (profileUpdate: Partial<UserProfile>) => {
        try {
            if (!userProfile) return;

            const updatedProfile = { ...userProfile, ...profileUpdate };
            setUserProfile(updatedProfile);
            await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(updatedProfile));
        } catch (err) {
            console.error('Error updating profile:', err);
            setError('Failed to update profile');
        }
    };

    const isQuoteSaved = (quoteId: string): boolean => {
        return savedQuotes.some(q => q._id === quoteId);
    };

    return (
        <QuoteContext.Provider
            value={{
                currentQuote,
                savedQuotes,
                userProfile,
                loading,
                error,
                generateNewQuote,
                saveQuote,
                unsaveQuote,
                searchQuotes,
                updateUserProfile,
                isQuoteSaved,
            }}
        >
            {children}
        </QuoteContext.Provider>
    );
};

export const useQuote = () => {
    const context = useContext(QuoteContext);
    if (context === undefined) {
        throw new Error('useQuote must be used within a QuoteProvider');
    }
    return context;
};
