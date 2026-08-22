import React from 'react';
import {AuthProvider, useAuth} from './src/context/AuthContext';
import AuthScreen from './src/screens/AuthScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import HealthIntakeScreen from './src/screens/HealthIntakeScreen';
import AppNavigator from './src/navigation/AppNavigator';
import {SafeAreaProvider} from 'react-native-safe-area-context';

function AppFlow() {
  const {session, onboardingStep} = useAuth();
  if (!session) return <AuthScreen />;
  if (!session.healthIntakeCompleted) return <HealthIntakeScreen />;
  if (onboardingStep) return <OnboardingScreen step={onboardingStep} />;
  return <AppNavigator />;
}

export default function App() {
  return <SafeAreaProvider><AuthProvider><AppFlow /></AuthProvider></SafeAreaProvider>;
}