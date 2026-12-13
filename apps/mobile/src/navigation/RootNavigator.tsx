import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoadingIndicator, ScreenContainer } from '../components';
import { useAuth } from '../contexts/AuthContext';
import { BlogsScreen } from '../screens/BlogsScreen';
import { DocumentToolsScreen } from '../screens/DocumentToolsScreen';
import { EmailVerificationScreen } from '../screens/EmailVerificationScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { HelpSupportScreen } from '../screens/HelpSupportScreen';
import { HomeDashboardScreen } from '../screens/HomeDashboardScreen';
import { LanguageSelectionScreen } from '../screens/LanguageSelectionScreen';
import { LanguageSettingsScreen } from '../screens/LanguageSettingsScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { OtpVerificationScreen } from '../screens/OtpVerificationScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { ResetPasswordScreen } from '../screens/ResetPasswordScreen';
import { SavedSchemesScreen } from '../screens/SavedSchemesScreen';
import { SchemeDetailScreen } from '../screens/SchemeDetailScreen';
import { SchemeDiscoveryScreen } from '../screens/SchemeDiscoveryScreen';
import { WelcomeIntroScreen } from '../screens/WelcomeIntroScreen';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { status, profile } = useAuth();

  if (status === 'initializing') {
    return (
      <ScreenContainer scrollable={false}>
        <LoadingIndicator />
      </ScreenContainer>
    );
  }

  const isAuthenticated = status === 'authenticated';
  const isRecovery = status === 'recovery_in_progress';
  const needsOnboarding = isAuthenticated && !profile?.onboarding_completed;

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {isRecovery ? (
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        ) : needsOnboarding ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : isAuthenticated ? (
          <>
            <Stack.Screen name="HomeDashboard" component={HomeDashboardScreen} />
            <Stack.Screen name="SchemeDiscovery" component={SchemeDiscoveryScreen} />
            <Stack.Screen name="SchemeDetail" component={SchemeDetailScreen} />
            <Stack.Screen name="SavedSchemes" component={SavedSchemesScreen} />
            <Stack.Screen name="DocumentTools" component={DocumentToolsScreen} />
            <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="Blogs" component={BlogsScreen} />
            <Stack.Screen name="LanguageSettings" component={LanguageSettingsScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="LanguageSelection" component={LanguageSelectionScreen} />
            <Stack.Screen name="WelcomeIntro" component={WelcomeIntroScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="OtpVerification" component={OtpVerificationScreen} />
            <Stack.Screen name="EmailVerification" component={EmailVerificationScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="LanguageSettings" component={LanguageSettingsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
