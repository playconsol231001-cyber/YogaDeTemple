import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {ActivityIndicator, Alert, Pressable, ScrollView, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import SelectModal from '../../../components/SelectModal';
import {useAuth} from '../../../context/AuthContext';
import {api} from '../../../services/api';
import {countryLabel, findCountry, sortCountries} from '../../../utils/countryHelpers';
import {C, refineStyles as s} from './refineStyles';
import RefinePersonalTab, {RefineHealthTab, RefineLocationTab, GENDERS} from './RefineTabs';

const TABS = ['personal', 'location', 'health'];

function buildForm(profile) {
  const details = profile?.user_details || {};
  return {
    name: profile?.name || '',
    email: profile?.email || '',
    mobile: profile?.mobile || '',
    alternative_mobile: profile?.alternative_mobile || '',
    countryIso: profile?.country || '',
    countryName: '',
    timezone: profile?.timezone || '',
    city: profile?.city || '',
    age: details.age != null ? String(details.age) : '',
    gender: details.gender || '',
    height: details.height != null ? String(details.height) : '',
    weight: details.weight != null ? String(details.weight) : '',
  };
}

export default function ProfileRefineScreen({onBack}) {
  const {session, refreshProfile} = useAuth();
  const insets = useSafeAreaInsets();
  const profile = session?.profile || {};

  const [tab, setTab] = useState('personal');
  const [form, setForm] = useState(() => buildForm(profile));
  const [countries, setCountries] = useState([]);
  const [timezones, setTimezones] = useState([]);
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [countryModal, setCountryModal] = useState(false);
  const [timezoneModal, setTimezoneModal] = useState(false);
  const [genderModal, setGenderModal] = useState(false);

  const verified = Boolean(profile?.email_verified_at);

  useEffect(() => {
    api.getCountries()
      .then(res => setCountries(sortCountries(res.data || [])))
      .catch(() => null);
  }, []);

  useEffect(() => {
    setForm(buildForm(profile));
  }, [profile?.id, profile?.updated_at]);

  useEffect(() => {
    if (!countries.length || !form.countryIso) return;
    const match = findCountry(countries, form.countryIso);
    if (match) {
      setForm(current => ({...current, countryIso: match.iso, countryName: match.country}));
    }
  }, [countries, form.countryIso]);

  const loadTimezones = useCallback(async iso => {
    if (!iso) {
      setTimezones([]);
      return;
    }
    try {
      const result = await api.getTimezones(iso);
      const list = Array.isArray(result) ? result : [];
      setTimezones(list);
      if (list.length === 1) {
        setForm(current => ({...current, timezone: list[0].timezone}));
      }
    } catch (_) {
      setTimezones([]);
    }
  }, []);

  useEffect(() => {
    if (form.countryIso) loadTimezones(form.countryIso);
  }, [form.countryIso, loadTimezones]);

  const update = (key, value) => setForm(current => ({...current, [key]: value}));

  const selectedCountry = useMemo(() => findCountry(countries, form.countryIso), [countries, form.countryIso]);

  const countryOptions = useMemo(
    () => countries.map(item => ({value: item.iso, label: item.country})),
    [countries],
  );

  const timezoneOptions = useMemo(
    () => timezones.map(item => ({value: item.timezone, label: item.timezone})),
    [timezones],
  );

  const genderOptions = useMemo(() => GENDERS.map(item => ({value: item.value, label: item.label})), []);

  const handleCountrySelect = item => {
    const country = findCountry(countries, item.value);
    update('countryIso', item.value);
    update('countryName', country?.country || item.label);
    update('timezone', '');
    loadTimezones(item.value);
  };

  const handleVerifyEmail = async () => {
    if (!form.email) return;
    setVerifying(true);
    setError('');
    try {
      const result = await api.resendVerification(form.email);
      Alert.alert('Verification sent', result.message || 'Please check your email inbox.');
    } catch (e) {
      Alert.alert('Verification', e.message || 'Could not send verification email.');
    } finally {
      setVerifying(false);
    }
  };

  const applyChanges = async () => {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const payload = {};
      if (tab === 'personal') {
        if (form.name.trim()) payload.name = form.name.trim();
        if (form.alternative_mobile.trim()) payload.alternative_mobile = form.alternative_mobile.trim();
      }
      if (tab === 'location') {
        if (selectedCountry?.country) payload.country = selectedCountry.country;
        if (form.timezone) payload.timezone = form.timezone;
        if (form.city.trim()) payload.city = form.city.trim();
      }
      if (tab === 'health') {
        if (form.gender) payload.gender = form.gender;
        if (form.age.trim()) payload.age = form.age.trim();
        if (form.height.trim()) payload.height = form.height.trim();
        if (form.weight.trim()) payload.weight = form.weight.trim();
      }

      await api.updateUser(session.token, payload);
      await refreshProfile();
      setMessage('Profile updated successfully.');
    } catch (e) {
      setError(e.message || 'Could not update profile.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[s.screen, {paddingTop: insets.top + 8}]}>
      <View style={[s.topBar, {paddingHorizontal: 20}]}>
        <Pressable onPress={onBack} style={s.backBtn} accessibilityRole="button" accessibilityLabel="Go back">
          <Icon name="chevron-left" size={30} color={C.text} />
        </Pressable>
        <Text style={s.navTitle}>Refine Information</Text>
        <View style={s.backSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingHorizontal: 20, paddingBottom: insets.bottom + 24}}
      >
        <Text style={s.heroTitle}>Update Your Metrics</Text>
        <Text style={s.heroSubtitle}>Keep your profile details up-to-date for better insights.</Text>

        <View style={s.tabs}>
          {TABS.map(key => {
            const active = tab === key;
            const label = key.charAt(0).toUpperCase() + key.slice(1);
            return (
              <Pressable key={key} onPress={() => setTab(key)} style={s.tab}>
                <Text style={[s.tabText, active && s.tabTextActive]}>{label}</Text>
                {active ? <View style={s.tabIndicator} /> : <View style={{height: 3, marginTop: 8}} />}
              </Pressable>
            );
          })}
        </View>

        {tab === 'personal' ? (
          <RefinePersonalTab
            form={form}
            update={update}
            onVerifyEmail={handleVerifyEmail}
            verifying={verifying}
            verified={verified}
          />
        ) : null}

        {tab === 'location' ? (
          <RefineLocationTab
            form={form}
            update={update}
            countries={countries}
            timezones={timezones}
            onOpenCountry={() => setCountryModal(true)}
            onOpenTimezone={() => setTimezoneModal(true)}
            countryLabelText={countryLabel(selectedCountry)}
            timezoneLabelText={form.timezone}
          />
        ) : null}

        {tab === 'health' ? (
          <RefineHealthTab
            form={form}
            update={update}
            onOpenGender={() => setGenderModal(true)}
            genderLabel={GENDERS.find(item => item.value === form.gender)?.label || form.gender}
          />
        ) : null}

        <Pressable onPress={applyChanges} disabled={busy} style={[s.applyBtn, busy && {opacity: 0.65}]}>
          {busy ? (
            <ActivityIndicator color={C.text} />
          ) : (
            <>
              <Icon name="content-save-outline" size={20} color={C.text} />
              <Text style={s.applyText}>Apply Changes</Text>
            </>
          )}
        </Pressable>

        {message ? <Text style={[s.message, s.success]}>{message}</Text> : null}
        {error ? <Text style={[s.message, s.error]}>{error}</Text> : null}
      </ScrollView>

      <SelectModal
        visible={countryModal}
        title="Select Country"
        options={countryOptions}
        value={form.countryIso}
        onSelect={handleCountrySelect}
        onClose={() => setCountryModal(false)}
        searchable
      />

      <SelectModal
        visible={timezoneModal}
        title="Select Timezone"
        options={timezoneOptions}
        value={form.timezone}
        onSelect={item => update('timezone', item.value)}
        onClose={() => setTimezoneModal(false)}
      />

      <SelectModal
        visible={genderModal}
        title="Select Gender"
        options={genderOptions}
        value={form.gender}
        onSelect={item => update('gender', item.value)}
        onClose={() => setGenderModal(false)}
      />
    </View>
  );
}
