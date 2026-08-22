import React from 'react';
import {Pressable, Text, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAuth} from '../../context/AuthContext';
import OnboardingLayout from './OnboardingLayout';

const C = {text: '#FFFFFF', muted: '#AAA2C2', purple: '#9B4DFF', line: '#38255E', field: '#342653', error: '#FF9DAB'};

const OPTIONS = [
  {value: 'male', label: 'Male', icon: 'gender-male'},
  {value: 'female', label: 'Female', icon: 'gender-female'},
  {value: 'other', label: 'Other', icon: 'gender-male-female'},
];

export default function GenderScreen() {
  const {saveOnboarding, busy, error} = useAuth();

  const select = value => saveOnboarding('gender', value, 'age');

  return (
    <OnboardingLayout
      stepNumber={1}
      icon="account-outline"
      title="Tell us about yourself"
      subtitle="Choose your gender to personalize your practice"
    >
      <View style={s.card}>
        {OPTIONS.map((option, index) => (
          <Pressable
            key={option.value}
            onPress={() => select(option.value)}
            disabled={busy}
            style={[s.option, index === OPTIONS.length - 1 && s.optionLast]}
          >
            <View style={s.optionIcon}>
              <Icon name={option.icon} size={22} color={C.text} />
            </View>
            <Text style={s.optionText}>{option.label}</Text>
            <Icon name="chevron-right" size={22} color={C.muted} />
          </Pressable>
        ))}
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
    </OnboardingLayout>
  );
}

const s = {
  card: {backgroundColor: '#211542', borderRadius: 20, borderColor: C.line, borderWidth: 1, overflow: 'hidden'},
  option: {flexDirection: 'row', alignItems: 'center', padding: 18, gap: 14, borderBottomColor: C.line, borderBottomWidth: 1},
  optionLast: {borderBottomWidth: 0},
  optionIcon: {width: 44, height: 44, borderRadius: 14, backgroundColor: C.field, alignItems: 'center', justifyContent: 'center'},
  optionText: {color: C.text, fontSize: 17, fontWeight: '600', flex: 1, textTransform: 'capitalize'},
  error: {color: C.error, textAlign: 'center', marginTop: 16},
};
