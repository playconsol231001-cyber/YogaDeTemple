import React, {useState} from 'react';
import {Pressable, Text, TextInput} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAuth} from '../../context/AuthContext';
import OnboardingLayout from './OnboardingLayout';

const C = {text: '#FFFFFF', muted: '#AAA2C2', purple: '#9B4DFF', line: '#38255E', field: '#342653', error: '#FF9DAB'};

export default function AgeScreen() {
  const {saveOnboarding, busy, error} = useAuth();
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState('');

  const submit = () => {
    const age = Number(value);
    if (!value.trim() || Number.isNaN(age) || age < 1 || age > 120) {
      setLocalError('Please enter a valid age between 1 and 120.');
      return;
    }
    setLocalError('');
    saveOnboarding('age', String(age), 'height');
  };

  return (
    <OnboardingLayout
      stepNumber={2}
      icon="heart-pulse"
      title="How old are you?"
      subtitle="This helps us tailor sessions for your body"
      footer={
        <Pressable onPress={submit} disabled={busy} style={[s.btn, busy && s.btnDisabled]}>
          <Text style={s.btnText}>{busy ? 'Saving...' : 'Continue'}</Text>
          <Icon name="chevron-right" size={22} color={C.text} />
        </Pressable>
      }
    >
      <Text style={s.label}>Age (Years) *</Text>
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder="Enter your age"
        placeholderTextColor={C.muted}
        keyboardType="number-pad"
        style={s.input}
        maxLength={3}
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
