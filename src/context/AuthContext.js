import React, {createContext, useContext, useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {api} from '../services/api';
import {getNextOnboardingStep} from '../screens/onboarding/onboardingUtils';
import {isHealthIntakeDone, mergeProfile} from '../utils/profileHelpers';

const AuthContext = createContext(null);
const TOKEN_KEY = 'yoga_de_temple_access_token';

async function loadFullProfile(token) {
  const profileResponse = await api.getUser(token);
  let profile = profileResponse.data || {};
  try {
    const healthResponse = await api.getHealthIntake(token);
    if (healthResponse.data) {
      profile = {...profile, health_intake_form: healthResponse.data};
    }
  } catch (_) {}
  return profile;
}

export function AuthProvider({children}) {
  const [session, setSession] = useState(null);
  const [onboardingStep, setOnboardingStep] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [restoring, setRestoring] = useState(true);

  const applyProfile = (token, profile) => {
    const healthIntakeCompleted = isHealthIntakeDone(profile);
    setSession({token, profile, healthIntakeCompleted});
    if (healthIntakeCompleted) {
      setOnboardingStep(getNextOnboardingStep(profile));
    } else {
      setOnboardingStep(null);
    }
  };

  const finishLogin = async token => {
    const profile = await loadFullProfile(token);
    applyProfile(token, profile);
    await AsyncStorage.setItem(TOKEN_KEY, token);
  };

  useEffect(() => {
    AsyncStorage.getItem(TOKEN_KEY)
      .then(token => (token ? finishLogin(token) : null))
      .catch(() => null)
      .finally(() => setRestoring(false));
  }, []);

  const login = async (email, password) => {
    setBusy(true);
    setError('');
    try {
      const result = await api.login({email, password});
      await finishLogin(result.access_token);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const signup = async values => {
    setBusy(true);
    setError('');
    try {
      const result = await api.signup({...values, password_confirmation: values.password});
      await finishLogin(result.access_token);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const saveOnboarding = async (field, value, nextStep) => {
    setBusy(true);
    setError('');
    try {
      await api.updateUser(session.token, {[field]: value});
      let profile = await loadFullProfile(session.token);
      profile = mergeProfile(session.profile, profile);
      profile.user_details = {...(profile.user_details || {}), [field]: String(value)};
      setSession(current => ({...current, profile}));
      setOnboardingStep(nextStep || null);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const saveHealthIntake = async (body, options = {}) => {
    setBusy(true);
    setError('');
    try {
      const saveResponse = await api.saveHealthIntake(session.token, body);
      let profile = await loadFullProfile(session.token);
      if (saveResponse?.data) {
        profile = {...profile, health_intake_form: saveResponse.data};
      }
      profile = mergeProfile(session.profile, profile);
      const healthIntakeCompleted = options.markComplete ?? isHealthIntakeDone(profile);
      setSession(current => ({...current, profile, healthIntakeCompleted: true}));
      if (!options.skipOnboardingRedirect) {
        setOnboardingStep(getNextOnboardingStep(profile) ?? 'gender');
      }
      return profile;
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setBusy(false);
    }
  };

  const refreshProfile = async () => {
    if (!session?.token) return null;
    const profile = mergeProfile(session.profile, await loadFullProfile(session.token));
    setSession(current => ({
      ...current,
      profile,
      healthIntakeCompleted: isHealthIntakeDone(profile) || current.healthIntakeCompleted,
    }));
    return profile;
  };

  const skipHealthIntake = () => {
    setSession(current => {
      setOnboardingStep(getNextOnboardingStep(current?.profile) ?? 'gender');
      return {...current, healthIntakeCompleted: true};
    });
  };

  const logout = async () => {
    if (session?.token) await api.logout(session.token).catch(() => null);
    await AsyncStorage.removeItem(TOKEN_KEY);
    setSession(null);
    setOnboardingStep(null);
  };

  const value = {
    session,
    onboardingStep,
    busy,
    error,
    restoring,
    login,
    signup,
    saveOnboarding,
    saveHealthIntake,
    refreshProfile,
    logout,
    skipHealthIntake,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
