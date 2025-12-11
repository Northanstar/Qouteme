// Type definitions for Quote Wallpaper App

export interface Quote {
    _id: string;
    content: string;
    author: string;
    tags: string[];
    authorSlug: string;
    length: number;
    dateAdded: string;
    dateModified: string;
}

export interface UserProfile {
    id: string;
    username: string;
    email?: string;
    profilePicture?: string;
    createdAt: string;
}

export interface SavedQuote extends Quote {
    savedAt: string;
    wallpaperSettings?: WallpaperSettings;
}

export interface WallpaperSettings {
    backgroundColor: string;
    backgroundType: 'solid' | 'gradient' | 'image';
    gradientColors?: string[];
    textColor: string;
    fontSize: number;
    fontFamily: string;
    textAlign: 'left' | 'center' | 'right';
    backgroundImage?: string;
}

export interface SearchFilters {
    query?: string;
    author?: string;
    tags?: string[];
    minLength?: number;
    maxLength?: number;
}
