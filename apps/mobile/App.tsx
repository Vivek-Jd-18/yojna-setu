import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingIndicator, ScreenContainer } from './src/components';
import { AuthProvider } from './src/contexts/AuthContext';
import { initI18n, resolveInitialLanguage } from './src/localization';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function bootstrap() {
      const initialLang = await resolveInitialLanguage();
      initI18n(initialLang);
      if (mounted) {
        setReady(true);
      }
    }
    void bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  if (!ready) {
    return (
      <SafeAreaProvider>
        <ScreenContainer scrollable={false}>
          <LoadingIndicator />
        </ScreenContainer>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
