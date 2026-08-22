import React from 'react';
import {AuthProvider, useAuth} from './src/context/AuthContext';
import AuthScreen from './src/screens/AuthScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import HealthIntakeScreen from './src/screens/HealthIntakeScreen';
import AppShell from './src/screens/AppShell';
import {SafeAreaProvider} from 'react-native-safe-area-context';

function AppFlow() {
  const {session, onboardingStep} = useAuth();
  if (!session) return <AuthScreen />;
  if (onboardingStep) return <OnboardingScreen step={onboardingStep} />;
  if (!session.healthIntakeCompleted) return <HealthIntakeScreen />;
  return <AppShell />;
}

export default function App() {
  return <SafeAreaProvider><AuthProvider><AppFlow /></AuthProvider></SafeAreaProvider>;
}