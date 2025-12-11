import { Stack } from 'expo-router';
import { QuoteProvider } from '@/contexts/QuoteContext';

export default function RootLayout() {
    return (
        <QuoteProvider>
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
            </Stack>
        </QuoteProvider>
    );
}
