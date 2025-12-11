import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, TextInput, Alert, FlatList } from 'react-native'
import React, { useState } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { useQuote } from '@/contexts/QuoteContext'
import * as ImagePicker from 'expo-image-picker'
import { SavedQuote } from '@/types'

const Setting = () => {
    const { userProfile, savedQuotes, updateUserProfile, unsaveQuote } = useQuote()
    const [isEditingProfile, setIsEditingProfile] = useState(false)
    const [username, setUsername] = useState(userProfile?.username || '')
    const [email, setEmail] = useState(userProfile?.email || '')
    const [searchQuery, setSearchQuery] = useState('')

    const pickImage = async () => {
        try {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
            if (status !== 'granted') {
                Alert.alert('Permission Required', 'Please grant media library permission to change profile picture')
                return
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            })

            if (!result.canceled && result.assets[0]) {
                await updateUserProfile({ profilePicture: result.assets[0].uri })
            }
        } catch (error) {
            console.error('Error picking image:', error)
            Alert.alert('Error', 'Failed to update profile picture')
        }
    }

    const handleSaveProfile = async () => {
        await updateUserProfile({ username, email })
        setIsEditingProfile(false)
        Alert.alert('Success', 'Profile updated successfully!')
    }

    const handleDeleteQuote = (quoteId: string) => {
        Alert.alert(
            'Delete Quote',
            'Are you sure you want to remove this quote from saved?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => unsaveQuote(quoteId)
                }
            ]
        )
    }

    const filteredQuotes = savedQuotes.filter(quote =>
        quote.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quote.author.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const renderSavedQuote = ({ item }: { item: SavedQuote }) => (
        <View style={styles.savedQuoteCard}>
            <View style={styles.quoteCardContent}>
                <Text style={styles.savedQuoteText} numberOfLines={4}>
                    {item.content}
                </Text>
                <Text style={styles.savedQuoteAuthor}>— {item.author}</Text>
            </View>
            <View style={styles.quoteCardActions}>
                <TouchableOpacity
                    style={styles.quoteActionButton}
                    onPress={() => handleDeleteQuote(item._id)}
                >
                    <Ionicons name="trash-outline" size={20} color="#ff4757" />
                </TouchableOpacity>
            </View>
        </View>
    )

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Settings</Text>
                <Text style={styles.subtitle}>Manage your profile and preferences</Text>
            </View>

            {/* Profile Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Profile</Text>
                <View style={styles.profileContainer}>
                    <TouchableOpacity style={styles.profileImageContainer} onPress={pickImage}>
                        {userProfile?.profilePicture ? (
                            <Image source={{ uri: userProfile.profilePicture }} style={styles.profileImage} />
                        ) : (
                            <View style={styles.profileImagePlaceholder}>
                                <Ionicons name="person" size={40} color="#666" />
                            </View>
                        )}
                        <View style={styles.editImageBadge}>
                            <Ionicons name="camera" size={16} color="#fff" />
                        </View>
                    </TouchableOpacity>

                    <View style={styles.profileInfo}>
                        {isEditingProfile ? (
                            <>
                                <TextInput
                                    style={styles.input}
                                    value={username}
                                    onChangeText={setUsername}
                                    placeholder="Username"
                                    placeholderTextColor="#999"
                                />
                                <TextInput
                                    style={styles.input}
                                    value={email}
                                    onChangeText={setEmail}
                                    placeholder="Email (optional)"
                                    placeholderTextColor="#999"
                                    keyboardType="email-address"
                                />
                                <View style={styles.profileActions}>
                                    <TouchableOpacity
                                        style={styles.cancelButton}
                                        onPress={() => {
                                            setIsEditingProfile(false)
                                            setUsername(userProfile?.username || '')
                                            setEmail(userProfile?.email || '')
                                        }}
                                    >
                                        <Text style={styles.cancelButtonText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.saveProfileButton} onPress={handleSaveProfile}>
                                        <Text style={styles.saveProfileButtonText}>Save</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        ) : (
                            <>
                                <Text style={styles.profileName}>{userProfile?.username}</Text>
                                {userProfile?.email && (
                                    <Text style={styles.profileEmail}>{userProfile.email}</Text>
                                )}
                                <TouchableOpacity
                                    style={styles.editProfileButton}
                                    onPress={() => setIsEditingProfile(true)}
                                >
                                    <Ionicons name="create-outline" size={16} color="#000" />
                                    <Text style={styles.editProfileButtonText}>Edit Profile</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
            </View>

            {/* Saved Quotes Section */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Saved Quotes</Text>
                    <View style={styles.savedCountBadge}>
                        <Text style={styles.savedCountText}>{savedQuotes.length}</Text>
                    </View>
                </View>

                {savedQuotes.length > 0 && (
                    <View style={styles.searchContainer}>
                        <Ionicons name="search-outline" size={20} color="#666" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search saved quotes..."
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
                )}

                {filteredQuotes.length > 0 ? (
                    <FlatList
                        data={filteredQuotes}
                        renderItem={renderSavedQuote}
                        keyExtractor={(item) => item._id}
                        scrollEnabled={false}
                        contentContainerStyle={styles.savedQuotesList}
                    />
                ) : savedQuotes.length > 0 ? (
                    <View style={styles.emptySearch}>
                        <Ionicons name="search-outline" size={48} color="#ccc" />
                        <Text style={styles.emptySearchText}>No quotes found</Text>
                    </View>
                ) : (
                    <View style={styles.emptyState}>
                        <Ionicons name="heart-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyStateText}>No saved quotes yet</Text>
                        <Text style={styles.emptyStateSubtext}>Save quotes from the home or search screen</Text>
                    </View>
                )}
            </View>

            {/* App Settings */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>App Settings</Text>
                <TouchableOpacity style={styles.settingItem}>
                    <View style={styles.settingItemLeft}>
                        <Ionicons name="notifications-outline" size={24} color="#000" />
                        <Text style={styles.settingItemText}>Notifications</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color="#999" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.settingItem}>
                    <View style={styles.settingItemLeft}>
                        <Ionicons name="moon-outline" size={24} color="#000" />
                        <Text style={styles.settingItemText}>Dark Mode</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color="#999" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.settingItem}>
                    <View style={styles.settingItemLeft}>
                        <Ionicons name="information-circle-outline" size={24} color="#000" />
                        <Text style={styles.settingItemText}>About</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color="#999" />
                </TouchableOpacity>
            </View>

            <View style={{ height: 100 }} />
        </ScrollView>
    )
}

export default Setting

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
    section: {
        marginBottom: 30,
        paddingHorizontal: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000',
        marginBottom: 16,
    },
    savedCountBadge: {
        backgroundColor: '#000',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginLeft: 10,
    },
    savedCountText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    profileContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f9f9f9',
        padding: 20,
        borderRadius: 16,
    },
    profileImageContainer: {
        position: 'relative',
        marginRight: 20,
    },
    profileImage: {
        width: 80,
        height: 80,
        borderRadius: 40,
    },
    profileImagePlaceholder: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#e0e0e0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    editImageBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#000',
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000',
        marginBottom: 4,
    },
    profileEmail: {
        fontSize: 14,
        color: '#666',
        marginBottom: 12,
    },
    editProfileButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    editProfileButtonText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#000',
    },
    input: {
        backgroundColor: '#fff',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        marginBottom: 10,
        fontSize: 16,
        color: '#000',
    },
    profileActions: {
        flexDirection: 'row',
        gap: 10,
    },
    cancelButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#f5f5f5',
        alignItems: 'center',
    },
    cancelButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
    },
    saveProfileButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#000',
        alignItems: 'center',
    },
    saveProfileButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 12,
        marginBottom: 16,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#000',
    },
    savedQuotesList: {
        gap: 12,
    },
    savedQuoteCard: {
        backgroundColor: '#f9f9f9',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    quoteCardContent: {
        marginBottom: 12,
    },
    savedQuoteText: {
        fontSize: 16,
        color: '#000',
        lineHeight: 24,
        marginBottom: 8,
    },
    savedQuoteAuthor: {
        fontSize: 14,
        color: '#666',
        fontStyle: 'italic',
    },
    quoteCardActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    quoteActionButton: {
        padding: 8,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyStateText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#666',
        marginTop: 16,
    },
    emptyStateSubtext: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
        textAlign: 'center',
    },
    emptySearch: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptySearchText: {
        fontSize: 16,
        color: '#666',
        marginTop: 12,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    settingItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    settingItemText: {
        fontSize: 16,
        color: '#000',
    },
})