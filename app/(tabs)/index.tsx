import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Share, ActivityIndicator, Alert } from 'react-native'
import React from 'react'
import { Ionicons } from '@expo/vector-icons'
import * as MediaLibrary from 'expo-media-library'
import { useQuote } from '@/contexts/QuoteContext'
import { useRouter } from 'expo-router'

const Homescreen = () => {
  const {
    currentQuote,
    savedQuotes,
    loading,
    error,
    generateNewQuote,
    saveQuote,
    unsaveQuote,
    isQuoteSaved
  } = useQuote()

  const router = useRouter()
  const saved = currentQuote ? isQuoteSaved(currentQuote._id) : false

  const handleSave = async () => {
    if (!currentQuote) return

    try {
      if (saved) {
        await unsaveQuote(currentQuote._id)
        Alert.alert('Success', 'Quote removed from saved')
      } else {
        await saveQuote(currentQuote)
        Alert.alert('Success', 'Quote saved successfully!')
      }
    } catch (error) {
      console.error('Error saving:', error)
      Alert.alert('Error', 'Failed to save quote. Please try again.')
    }
  }

  const handleShare = async () => {
    if (!currentQuote) return

    try {
      const result = await Share.share({
        message: `"${currentQuote.content}"\n\n- ${currentQuote.author}`,
      })

      if (result.action === Share.sharedAction) {
        console.log('Quote shared successfully')
      }
    } catch (error: any) {
      console.error('Error sharing:', error)
      Alert.alert('Error', error.message || 'Failed to share quote. Please try again.')
    }
  }

  const handleGenerate = async () => {
    await generateNewQuote()
  }

  const navigateToSearch = () => {
    router.push('/(tabs)/Search')
  }

  const navigateToSaved = () => {
    router.push('/(tabs)/Setting')
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.quoteIcon}>
          <Text style={styles.quoteIconText}>❝❞</Text>
        </View>
        <Text style={styles.title}>Quote Wallpaper</Text>
        <Text style={styles.subtitle}>Daily Inspirations with Beautiful wallpapers</Text>
      </View>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Quotes</Text>
          <Text style={styles.statValue}>30+</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Saved</Text>
          <Text style={styles.statValue}>{savedQuotes.length}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Themes</Text>
          <Text style={styles.statValue}>12</Text>
        </View>
      </View>

      {/* Get Started Section */}
      <View style={styles.getStartedSection}>
        <Text style={styles.sectionTitle}>Get Started</Text>
        <Text style={styles.sectionSubtitle}>Create your personalized quote wallpapers</Text>

        {/* Generate Button */}
        <TouchableOpacity
          style={styles.generateButton}
          onPress={handleGenerate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.generateButtonText}>Generate New Quote</Text>
          )}
        </TouchableOpacity>

        {/* Browse and Saved Buttons */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity style={styles.actionButton} onPress={navigateToSearch}>
            <Ionicons name="search-outline" size={20} color="#000" />
            <Text style={styles.actionButtonText}>Browse</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={navigateToSaved}>
            <Ionicons name="heart-outline" size={20} color="#000" />
            <Text style={styles.actionButtonText}>Saved</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Error Message */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Quote Card */}
      {currentQuote && (
        <View style={styles.quoteCardContainer}>
          <View style={styles.quoteCard}>
            <Text style={styles.quoteText}>{currentQuote.content}</Text>
            <Text style={styles.authorText}>— {currentQuote.author}</Text>
          </View>

          {/* Save and Share Buttons */}
          <View style={styles.cardActions}>
            <TouchableOpacity
              style={[styles.cardActionButton, saved && styles.cardActionButtonActive]}
              onPress={handleSave}
            >
              <Ionicons
                name={saved ? "heart" : "heart-outline"}
                size={24}
                color={saved ? "#ff4757" : "#000"}
              />
              <Text style={[styles.cardActionText, saved && styles.cardActionTextActive]}>
                {saved ? 'Saved' : 'Save'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cardActionButton}
              onPress={handleShare}
            >
              <Ionicons name="share-outline" size={24} color="#000" />
              <Text style={styles.cardActionText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Bottom Padding for Tab Bar */}
      <View style={{ height: 100 }} />
    </ScrollView>
  )
}

export default Homescreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 20,
  },
  quoteIcon: {
    marginBottom: 10,
  },
  quoteIconText: {
    fontSize: 60,
    fontWeight: 'bold',
    color: '#000',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 20,
    marginHorizontal: 20,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e0e0e0',
  },
  getStartedSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  generateButton: {
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    gap: 8,
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#000',
  },
  errorContainer: {
    marginHorizontal: 20,
    padding: 12,
    backgroundColor: '#fee',
    borderRadius: 8,
    marginBottom: 12,
  },
  errorText: {
    color: '#c00',
    textAlign: 'center',
  },
  quoteCardContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  quoteCard: {
    backgroundColor: '#000',
    borderRadius: 20,
    padding: 40,
    minHeight: 300,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  quoteText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 20,
  },
  authorText: {
    fontSize: 16,
    color: '#ccc',
    fontStyle: 'italic',
  },
  cardActions: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  cardActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    backgroundColor: '#fff',
    gap: 8,
  },
  cardActionButtonActive: {
    borderColor: '#ff4757',
    backgroundColor: '#fff5f6',
  },
  cardActionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  cardActionTextActive: {
    color: '#ff4757',
  },
})