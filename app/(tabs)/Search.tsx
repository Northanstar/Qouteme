import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, FlatList, ActivityIndicator } from 'react-native'
import React, { useState, useEffect } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { useQuote } from '@/contexts/QuoteContext'
import { Quote } from '@/types'

const POPULAR_TAGS = ['wisdom', 'inspirational', 'life', 'love', 'philosophy', 'success', 'happiness', 'motivational']

const Search = () => {
    const { searchQuotes, saveQuote, unsaveQuote, isQuoteSaved, loading } = useQuote()
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedTags, setSelectedTags] = useState<string[]>([])
    const [searchResults, setSearchResults] = useState<Quote[]>([])
    const [isSearching, setIsSearching] = useState(false)

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery.trim() || selectedTags.length > 0) {
                handleSearch()
            } else {
                setSearchResults([])
            }
        }, 500)

        return () => clearTimeout(timer)
    }, [searchQuery, selectedTags])

    const handleSearch = async () => {
        setIsSearching(true)
        const results = await searchQuotes({
            query: searchQuery,
            tags: selectedTags,
        })
        setSearchResults(results)
        setIsSearching(false)
    }

    const toggleTag = (tag: string) => {
        if (selectedTags.includes(tag)) {
            setSelectedTags(selectedTags.filter(t => t !== tag))
        } else {
            setSelectedTags([...selectedTags, tag])
        }
    }

    const handleSaveQuote = async (quote: Quote) => {
        if (isQuoteSaved(quote._id)) {
            await unsaveQuote(quote._id)
        } else {
            await saveQuote(quote)
        }
    }

    const renderQuoteItem = ({ item }: { item: Quote }) => {
        const saved = isQuoteSaved(item._id)

        return (
            <View style={styles.quoteItem}>
                <View style={styles.quoteContent}>
                    <Text style={styles.quoteText}>{item.content}</Text>
                    <Text style={styles.authorText}>— {item.author}</Text>
                    <View style={styles.tagsContainer}>
                        {item.tags.slice(0, 3).map((tag, index) => (
                            <View key={index} style={styles.tag}>
                                <Text style={styles.tagText}>{tag}</Text>
                            </View>
                        ))}
                    </View>
                </View>
                <TouchableOpacity
                    style={[styles.saveButton, saved && styles.saveButtonActive]}
                    onPress={() => handleSaveQuote(item)}
                >
                    <Ionicons
                        name={saved ? 'heart' : 'heart-outline'}
                        size={24}
                        color={saved ? '#ff4757' : '#666'}
                    />
                </TouchableOpacity>
            </View>
        )
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Search Quotes</Text>
                <Text style={styles.subtitle}>Find inspiration by keyword or tag</Text>
            </View>

            {/* Search Input */}
            <View style={styles.searchContainer}>
                <Ionicons name="search-outline" size={20} color="#666" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search quotes, authors..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholderTextColor="#999"
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <Ionicons name="close-circle" size={20} color="#666" />
                    </TouchableOpacity>
                )}
            </View>

            {/* Popular Tags */}
            <View style={styles.tagsSection}>
                <Text style={styles.sectionTitle}>Popular Tags</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagsScroll}>
                    {POPULAR_TAGS.map((tag) => (
                        <TouchableOpacity
                            key={tag}
                            style={[styles.tagButton, selectedTags.includes(tag) && styles.tagButtonActive]}
                            onPress={() => toggleTag(tag)}
                        >
                            <Text style={[styles.tagButtonText, selectedTags.includes(tag) && styles.tagButtonTextActive]}>
                                {tag}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Search Results */}
            <View style={styles.resultsContainer}>
                {isSearching || loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#000" />
                        <Text style={styles.loadingText}>Searching...</Text>
                    </View>
                ) : searchResults.length > 0 ? (
                    <>
                        <Text style={styles.resultsCount}>{searchResults.length} quotes found</Text>
                        <FlatList
                            data={searchResults}
                            renderItem={renderQuoteItem}
                            keyExtractor={(item) => item._id}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.listContent}
                        />
                    </>
                ) : searchQuery || selectedTags.length > 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="search-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>No quotes found</Text>
                        <Text style={styles.emptySubtext}>Try different keywords or tags</Text>
                    </View>
                ) : (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="book-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>Start searching</Text>
                        <Text style={styles.emptySubtext}>Enter keywords or select tags to find quotes</Text>
                    </View>
                )}
            </View>
        </View>
    )
}

export default Search

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        marginHorizontal: 20,
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 12,
        marginBottom: 20,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#000',
    },
    tagsSection: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
        marginBottom: 12,
        paddingHorizontal: 20,
    },
    tagsScroll: {
        paddingLeft: 20,
    },
    tagButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#f5f5f5',
        marginRight: 10,
    },
    tagButtonActive: {
        backgroundColor: '#000',
    },
    tagButtonText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    tagButtonTextActive: {
        color: '#fff',
    },
    resultsContainer: {
        flex: 1,
        paddingHorizontal: 20,
    },
    resultsCount: {
        fontSize: 14,
        color: '#666',
        marginBottom: 12,
    },
    listContent: {
        paddingBottom: 100,
    },
    quoteItem: {
        flexDirection: 'row',
        backgroundColor: '#f9f9f9',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    quoteContent: {
        flex: 1,
        marginRight: 12,
    },
    quoteText: {
        fontSize: 16,
        color: '#000',
        lineHeight: 24,
        marginBottom: 8,
    },
    authorText: {
        fontSize: 14,
        color: '#666',
        fontStyle: 'italic',
        marginBottom: 8,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    tag: {
        backgroundColor: '#e8e8e8',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    tagText: {
        fontSize: 11,
        color: '#666',
    },
    saveButton: {
        padding: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    saveButtonActive: {
        backgroundColor: '#fff5f6',
        borderRadius: 8,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#666',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 100,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#666',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
    },
})