import React, {useState} from 'react';
import {Pressable, Text, TextInput} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAuth} from '../../context/AuthContext';
import OnboardingLayout from './OnboardingLayout';

const C = {text: '#FFFFFF', muted: '#AAA2C2', purple: '#9B4DFF', line: '#38255E', field: '#342653', error: '#FF9DAB'};

export default function HeightScreen() {
  const {saveOnboarding, busy, error} = useAuth();
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState('');

  const submit = () => {
    const height = Number(value);
    if (!value.trim() || Number.isNaN(height) || height < 50 || height > 280) {
      setLocalError('Please enter a valid height in cm (50–280).');
      return;
    }
    setLocalError('');
    saveOnboarding('height', String(height), 'weight');
  };

  return (
    <OnboardingLayout
      stepNumber={3}
      icon="ruler"
      title="What is your height?"
      subtitle="Used for BMI and pose recommendations"
      footer={
        <Pressable onPress={submit} disabled={busy} style={[s.btn, busy && s.btnDisabled]}>
          <Text style={s.btnText}>{busy ? 'Saving...' : 'Continue'}</Text>
          <Icon name="chevron-right" size={22} color={C.text} />
        </Pressable>
      }
    >
      <Text style={s.label}>Height (cm) *</Text>
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder="e.g. 170"
        placeholderTextColor={C.muted}
        keyboardType="decimal-pad"
        style={s.input}
        maxLength={5}
      />
      {(localError || error) ? <Text style={s.error}>{localError || error}</Text> : null}
    </OnboardingLayout>
  );
}

const s = {
  label: {color: C.muted, fontSize: 14, marginBottom: 10, fontWeight: '500'},
  input: {backgroundColor: C.field, borderRadius: 14, borderColor: C.line, borderWidth: 1, color: C.text, fontSize: 18, paddingHorizontal: 16, paddingVertical: 16},
  btn: {backgroundColor: C.purple, borderRadius: 18, minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8},
  btnDisabled: {opacity: 0.6},
  btnText: {color: C.text, fontSize: 17, fontWeight: '700'},
  error: {color: C.error, marginTop: 14, textAlign: 'center'},
};
