import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert, Dimensions } from 'react-native'
import React, { useState, useRef } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { useQuote } from '@/contexts/QuoteContext'
import ViewShot, { captureRef } from 'react-native-view-shot'
import * as MediaLibrary from 'expo-media-library'
import * as Sharing from 'expo-sharing'

const { width } = Dimensions.get('window')
const WALLPAPER_WIDTH = width - 40

const BACKGROUND_COLORS = ['#000000', '#1a1a2e', '#16213e', '#0f3460', '#533483', '#2d4059', '#ea5455', '#f07b3f']
const TEXT_COLORS = ['#ffffff', '#f5f5f5', '#ffd93d', '#6bcf7f', '#4facfe', '#fa709a']
const FONT_SIZES = [18, 22, 26, 30, 34]

const Wallpaper = () => {
    const { currentQuote } = useQuote()
    const viewShotRef = useRef<View>(null)

    const [backgroundColor, setBackgroundColor] = useState('#000000')
    const [textColor, setTextColor] = useState('#ffffff')
    const [fontSize, setFontSize] = useState(26)
    const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center')

    const captureWallpaper = async () => {
        try {
            if (!viewShotRef.current) {
                console.log('ViewShot ref is null')
                return null
            }

            console.log('Capturing with captureRef...')
            const uri = await captureRef(viewShotRef, {
                format: 'jpg',
                quality: 1.0,
            })
            console.log('Capture successful, URI:', uri)
            return uri
        } catch (error) {
            console.error('Error capturing wallpaper:', error)
            return null
        }
    }

    const handleSaveToGallery = async () => {
        try {
            console.log('Requesting media library permissions...')
            const { status } = await MediaLibrary.requestPermissionsAsync()
            console.log('Permission status:', status)

            if (status !== 'granted') {
                Alert.alert(
                    'Permission Required',
                    'Please go to Settings and grant photo library permission to save wallpapers.',
                    [{ text: 'OK' }]
                )
                return
            }

            console.log('Capturing wallpaper...')
            const uri = await captureWallpaper()
            console.log('Captured URI:', uri)

            if (!uri) {
                Alert.alert('Error', 'Failed to create wallpaper. Please try again.')
                return
            }

            console.log('Saving to library...')
            await MediaLibrary.saveToLibraryAsync(uri)
            Alert.alert('Success!', 'Wallpaper saved to your gallery! 🎉')
        } catch (error: any) {
            console.error('Error saving to gallery:', error)
            Alert.alert('Error', `Failed to save wallpaper: ${error.message || 'Unknown error'}`)
        }
    }

    const handleShare = async () => {
        try {
            console.log('Capturing wallpaper for sharing...')
            const uri = await captureWallpaper()
            console.log('Captured URI for sharing:', uri)

            if (!uri) {
                Alert.alert('Error', 'Failed to create wallpaper. Please try again.')
                return
            }

            const canShare = await Sharing.isAvailableAsync()
            console.log('Can share:', canShare)

            if (canShare) {
                await Sharing.shareAsync(uri)
            } else {
                Alert.alert('Error', 'Sharing is not available on this device')
            }
        } catch (error: any) {
            console.error('Error sharing:', error)
            Alert.alert('Error', `Failed to share wallpaper: ${error.message || 'Unknown error'}`)
        }
    }

    if (!currentQuote) {
        return (
            <View style={styles.container}>
                <View style={styles.emptyContainer}>
                    <Ionicons name="image-outline" size={64} color="#ccc" />
                    <Text style={styles.emptyText}>No quote selected</Text>
                    <Text style={styles.emptySubtext}>Generate a quote from the home screen</Text>
                </View>
            </View>
        )
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Create Wallpaper</Text>
                <Text style={styles.subtitle}>Customize your quote wallpaper</Text>
            </View>

            {/* Wallpaper Preview */}
            <View style={styles.previewContainer}>
                <View ref={viewShotRef} collapsable={false}>
                    <View style={[styles.wallpaperPreview, { backgroundColor }]}>
                        <Text
                            style={[
                                styles.wallpaperQuote,
                                { color: textColor, fontSize, textAlign }
                            ]}
                        >
                            {currentQuote.content}
                        </Text>
                        <Text style={[styles.wallpaperAuthor, { color: textColor, textAlign }]}>
                            — {currentQuote.author}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Customization Options */}
            <View style={styles.customizationSection}>
                {/* Background Color */}
                <View style={styles.optionGroup}>
                    <Text style={styles.optionLabel}>Background Color</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorScroll}>
                        {BACKGROUND_COLORS.map((color) => (
                            <TouchableOpacity
                                key={color}
                                style={[
                                    styles.colorOption,
                                    { backgroundColor: color },
                                    backgroundColor === color && styles.colorOptionSelected
                                ]}
                                onPress={() => setBackgroundColor(color)}
                            >
                                {backgroundColor === color && (
                                    <Ionicons name="checkmark" size={20} color="#fff" />
                                )}
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Text Color */}
                <View style={styles.optionGroup}>
                    <Text style={styles.optionLabel}>Text Color</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorScroll}>
                        {TEXT_COLORS.map((color) => (
                            <TouchableOpacity
                                key={color}
                                style={[
                                    styles.colorOption,
                                    { backgroundColor: color },
                                    textColor === color && styles.colorOptionSelected
                                ]}
                                onPress={() => setTextColor(color)}
                            >
                                {textColor === color && (
                                    <Ionicons name="checkmark" size={20} color="#000" />
                                )}
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Font Size */}
                <View style={styles.optionGroup}>
                    <Text style={styles.optionLabel}>Font Size</Text>
                    <View style={styles.sizeOptions}>
                        {FONT_SIZES.map((size) => (
                            <TouchableOpacity
                                key={size}
                                style={[
                                    styles.sizeOption,
                                    fontSize === size && styles.sizeOptionSelected
                                ]}
                                onPress={() => setFontSize(size)}
                            >
                                <Text style={[
                                    styles.sizeOptionText,
                                    fontSize === size && styles.sizeOptionTextSelected
                                ]}>
                                    {size}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Text Alignment */}
                <View style={styles.optionGroup}>
                    <Text style={styles.optionLabel}>Text Alignment</Text>
                    <View style={styles.alignmentOptions}>
                        <TouchableOpacity
                            style={[styles.alignmentOption, textAlign === 'left' && styles.alignmentOptionSelected]}
                            onPress={() => setTextAlign('left')}
                        >
                            <Ionicons name="text-outline" size={24} color={textAlign === 'left' ? '#fff' : '#000'} />
                            <Text style={[styles.alignmentText, textAlign === 'left' && styles.alignmentTextSelected]}>Left</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.alignmentOption, textAlign === 'center' && styles.alignmentOptionSelected]}
                            onPress={() => setTextAlign('center')}
                        >
                            <Ionicons name="text-outline" size={24} color={textAlign === 'center' ? '#fff' : '#000'} />
                            <Text style={[styles.alignmentText, textAlign === 'center' && styles.alignmentTextSelected]}>Center</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.alignmentOption, textAlign === 'right' && styles.alignmentOptionSelected]}
                            onPress={() => setTextAlign('right')}
                        >
                            <Ionicons name="text-outline" size={24} color={textAlign === 'right' ? '#fff' : '#000'} />
                            <Text style={[styles.alignmentText, textAlign === 'right' && styles.alignmentTextSelected]}>Right</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.saveButton} onPress={handleSaveToGallery}>
                    <Ionicons name="download-outline" size={24} color="#fff" />
                    <Text style={styles.saveButtonText}>Save to Gallery</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                    <Ionicons name="share-outline" size={24} color="#000" />
                    <Text style={styles.shareButtonText}>Share</Text>
                </TouchableOpacity>
            </View>

            <View style={{ height: 100 }} />
        </ScrollView>
    )
}

export default Wallpaper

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
    previewContainer: {
        paddingHorizontal: 20,
        marginBottom: 30,
    },
    wallpaperPreview: {
        width: WALLPAPER_WIDTH,
        height: WALLPAPER_WIDTH * 1.5,
        borderRadius: 20,
        padding: 30,
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 5,
    },
    wallpaperQuote: {
        fontWeight: 'bold',
        lineHeight: 38,
        marginBottom: 20,
    },
    wallpaperAuthor: {
        fontSize: 16,
        opacity: 0.8,
        fontStyle: 'italic',
    },
    customizationSection: {
        paddingHorizontal: 20,
    },
    optionGroup: {
        marginBottom: 25,
    },
    optionLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
        marginBottom: 12,
    },
    colorScroll: {
        flexDirection: 'row',
    },
    colorOption: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    colorOptionSelected: {
        borderColor: '#000',
        borderWidth: 3,
    },
    sizeOptions: {
        flexDirection: 'row',
        gap: 10,
    },
    sizeOption: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: '#f5f5f5',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    sizeOptionSelected: {
        backgroundColor: '#000',
        borderColor: '#000',
    },
    sizeOptionText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },
    sizeOptionTextSelected: {
        color: '#fff',
    },
    alignmentOptions: {
        flexDirection: 'row',
        gap: 10,
    },
    alignmentOption: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 10,
        backgroundColor: '#f5f5f5',
        gap: 8,
    },
    alignmentOptionSelected: {
        backgroundColor: '#000',
    },
    alignmentText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000',
    },
    alignmentTextSelected: {
        color: '#fff',
    },
    actionButtons: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
        marginTop: 20,
    },
    saveButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#000',
        paddingVertical: 16,
        borderRadius: 12,
        gap: 8,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    shareButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f5f5',
        paddingVertical: 16,
        borderRadius: 12,
        gap: 8,
        borderWidth: 1.5,
        borderColor: '#e0e0e0',
    },
    shareButtonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: '600',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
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