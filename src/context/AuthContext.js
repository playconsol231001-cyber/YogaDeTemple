import React, {createContext, useContext, useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {api} from '../services/api';

const AuthContext = createContext(null);
const TOKEN_KEY = 'yoga_de_temple_access_token';

export function AuthProvider({children}) {
  const [session, setSession] = useState(null);
  const [onboardingStep, setOnboardingStep] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [restoring, setRestoring] = useState(true);

  const finishLogin = async token => {
    const profileResponse = await api.getUser(token);
    const profile = profileResponse.data || {};
    setSession({token, profile, healthIntakeCompleted: Boolean(profile.health_intake_form?.is_completed)});
    await AsyncStorage.setItem(TOKEN_KEY, token);
  };

  useEffect(() => {
    AsyncStorage.getItem(TOKEN_KEY).then(token => token ? finishLogin(token) : null).catch(() => null).finally(() => setRestoring(false));
  }, []);

  const login = async (email, password) => {
    setBusy(true); setError('');
    try { const result = await api.login({email, password}); await finishLogin(result.access_token); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const signup = async values => {
    setBusy(true); setError('');
    try { const result = await api.signup({...values, password_confirmation: values.password}); await finishLogin(result.access_token); setOnboardingStep('gender'); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const saveOnboarding = async (field, value, nextStep) => {
    setBusy(true); setError('');
    try {
      const response = await api.updateUser(session.token, {[field]: value});
      const profile = response.data || {...session.profile, [field]: value};
      setSession(current => ({...current, profile})); setOnboardingStep(nextStep || null);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const saveHealthIntake = async body => {
    setBusy(true); setError('');
    try {
      await api.saveHealthIntake(session.token, body);
      const profileResponse = await api.getUser(session.token);
      let profile = profileResponse.data || session.profile;
      try {
        const healthResponse = await api.getHealthIntake(session.token);
        if (healthResponse.data) {
          profile = {...profile, health_intake_form: {...(profile.health_intake_form || {}), ...healthResponse.data}};
        }
      } catch (_) {}
      setSession(current => ({...current, profile, healthIntakeCompleted: true}));
      return profile;
    } catch (e) { setError(e.message); throw e; } finally { setBusy(false); }
  };

  const refreshProfile = async () => {
    if (!session?.token) return null;
    const profileResponse = await api.getUser(session.token);
    let profile = profileResponse.data || {};
    try {
      const healthResponse = await api.getHealthIntake(session.token);
      if (healthResponse.data) {
        profile = {
          ...profile,
          health_intake_form: {...(profile.health_intake_form || {}), ...healthResponse.data},
        };
      }
    } catch (_) {
      // Health intake may not exist yet for new users.
    }
    setSession(current => ({
      ...current,
      profile,
      healthIntakeCompleted: Boolean(profile.health_intake_form?.is_completed),
    }));
    return profile;
  };

  const logout = async () => {
    if (session?.token) await api.logout(session.token).catch(() => null);
    await AsyncStorage.removeItem(TOKEN_KEY);
    setSession(null); setOnboardingStep(null);
  };
  const value = {session, onboardingStep, busy, error, restoring, login, signup, saveOnboarding, saveHealthIntake, refreshProfile, logout, skipHealthIntake: () => setSession(current => ({...current, healthIntakeCompleted: true}))};
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);