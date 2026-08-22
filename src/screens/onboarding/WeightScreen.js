import React, {useState} from 'react';
import {Pressable, Text, TextInput, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAuth} from '../../context/AuthContext';
import OnboardingLayout from './OnboardingLayout';

const C = {text: '#FFFFFF', muted: '#AAA2C2', purple: '#9B4DFF', line: '#38255E', field: '#342653', error: '#FF9DAB', gold: '#FFB900'};

export default function WeightScreen() {
  const {saveOnboarding, busy, error} = useAuth();
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState('');

  const submit = () => {
    const weight = Number(value);
    if (!value.trim() || Number.isNaN(weight) || weight < 20 || weight > 300) {
      setLocalError('Please enter a valid weight in kg (20–300).');
      return;
    }
    setLocalError('');
    saveOnboarding('weight', String(weight), null);
  };

  return (
    <OnboardingLayout
      stepNumber={4}
      icon="weight-kilogram"
      title="What is your weight?"
      subtitle="Final step — then you're ready to begin"
      footer={
        <Pressable onPress={submit} disabled={busy} style={[s.btn, busy && s.btnDisabled]}>
          <Icon name="check-circle-outline" size={22} color={C.text} />
          <Text style={s.btnText}>{busy ? 'Submitting...' : 'Complete Setup'}</Text>
        </Pressable>
      }
    >
      <Text style={s.label}>Weight (kg) *</Text>
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder="e.g. 70"
        placeholderTextColor={C.muted}
        keyboardType="decimal-pad"
        style={s.input}
        maxLength={5}
      />
      {(localError || error) ? <Text style={s.error}>{localError || error}</Text> : null}

      <View style={s.tipBox}>
        <View style={s.tipBar} />
        <Icon name="information-outline" size={20} color={C.gold} />
        <Text style={s.tipText}>After this step you will enter your home dashboard</Text>
      </View>
    </OnboardingLayout>
  );
}

const s = {
  label: {color: C.muted, fontSize: 14, marginBottom: 10, fontWeight: '500'},
  input: {backgroundColor: C.field, borderRadius: 14, borderColor: C.line, borderWidth: 1, color: C.text, fontSize: 18, paddingHorizontal: 16, paddingVertical: 16, marginBottom: 20},
  btn: {backgroundColor: C.purple, borderRadius: 18, minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8},
  btnDisabled: {opacity: 0.6},
  btnText: {color: C.text, fontSize: 17, fontWeight: '700'},
  error: {color: C.error, marginTop: 4, marginBottom: 12, textAlign: 'center'},
  tipBox: {flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#2A2248', borderRadius: 14, padding: 14, overflow: 'hidden', marginTop: 8},
  tipBar: {position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: C.gold},
  tipText: {color: C.gold, fontSize: 13, flex: 1, lineHeight: 19},
};
