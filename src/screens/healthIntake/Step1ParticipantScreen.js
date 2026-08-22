import React, {useState} from 'react';
import {Pressable, ScrollView, Text, TextInput} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AccordionSection, FormField, IntakeLayout} from './IntakeLayout';
import {useHealthIntakeForm} from './HealthIntakeFormContext';

const C = {field: '#342653', line: '#38255E', text: '#FFFFFF', muted: '#AAA2C2', purple: '#9B4DFF', error: '#FF9DAB'};

export default function Step1ParticipantScreen({onBack, onNext}) {
  const {form, updateField} = useHealthIntakeForm();
  const [error, setError] = useState('');

  const continueNext = () => {
    if (!form.full_name.trim()) return setError('Full name is required.');
    if (!form.email.trim()) return setError('Email address is required.');
    if (!form.phone_number.trim()) return setError('Phone number is required.');
    setError('');
    onNext();
  };

  return (
    <IntakeLayout
      step={1}
      onBack={onBack}
      showHero
      footer={
        <Pressable onPress={continueNext} style={s.nextBtn}>
          <Text style={s.nextText}>Continue</Text>
          <Icon name="chevron-right" size={22} color={C.text} />
        </Pressable>
      }
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <AccordionSection icon="account-outline" title="Participant Information" expanded onToggle={() => {}}>
          <FormField icon="account-outline" label="Full Name" required>
            <TextInput
              value={form.full_name}
              onChangeText={v => updateField('full_name', v)}
              placeholder="Your full name"
              placeholderTextColor={C.muted}
              style={s.input}
            />
          </FormField>
          <FormField icon="email-outline" label="Email Address" required>
            <TextInput
              value={form.email}
              onChangeText={v => updateField('email', v)}
              placeholder="your@email.com"
              placeholderTextColor={C.muted}
              keyboardType="email-address"
              autoCapitalize="none"
              style={s.input}
            />
          </FormField>
          <FormField icon="phone-outline" label="Phone Number" required>
            <TextInput
              value={form.phone_number}
              onChangeText={v => updateField('phone_number', v)}
              placeholder="Phone number"
              placeholderTextColor={C.muted}
              keyboardType="phone-pad"
              style={s.input}
            />
          </FormField>
        </AccordionSection>
        {error ? <Text style={s.error}>{error}</Text> : null}
      </ScrollView>
    </IntakeLayout>
  );
}

const s = {
  input: {backgroundColor: C.field, borderRadius: 14, borderColor: C.line, borderWidth: 1, color: C.text, fontSize: 16, paddingHorizontal: 16, paddingVertical: 14},
  nextBtn: {backgroundColor: C.purple, borderRadius: 18, minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8},
  nextText: {color: C.text, fontSize: 17, fontWeight: '700'},
  error: {color: C.error, marginTop: 8, textAlign: 'center'},
};
