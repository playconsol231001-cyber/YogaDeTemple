import React, {useState} from 'react';
import {Pressable, ScrollView, Text, TextInput} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DatePickerField from './DatePickerField';
import {AccordionSection, FormField, IntakeLayout} from './IntakeLayout';
import {useHealthIntakeForm} from './HealthIntakeFormContext';

const C = {field: '#342653', line: '#38255E', text: '#FFFFFF', muted: '#AAA2C2', purple: '#9B4DFF', error: '#FF9DAB'};

export default function Step2HealthInfoScreen({onBack, onNext}) {
  const {form, updateField} = useHealthIntakeForm();
  const [error, setError] = useState('');
  const [participantOpen, setParticipantOpen] = useState(false);
  const [healthOpen, setHealthOpen] = useState(true);

  const continueNext = () => {
    if (!form.date_of_birth.trim()) return setError('Date of birth is required.');
    if (!form.emergency_contact_name.trim()) return setError('Emergency contact name is required.');
    if (!form.emergency_contact_number.trim()) return setError('Emergency contact number is required.');
    setError('');
    onNext();
  };

  return (
    <IntakeLayout
      step={2}
      onBack={onBack}
      footer={
        <Pressable onPress={continueNext} style={s.nextBtn}>
          <Text style={s.nextText}>Continue</Text>
          <Icon name="chevron-right" size={22} color={C.text} />
        </Pressable>
      }
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <AccordionSection icon="account-outline" title="Participant Information" expanded={participantOpen} onToggle={() => setParticipantOpen(v => !v)}>
          <Text style={s.readOnly}>{form.full_name}</Text>
          <Text style={s.readOnly}>{form.email}</Text>
          <Text style={s.readOnly}>{form.phone_number}</Text>
        </AccordionSection>

        <AccordionSection icon="heart-pulse" title="Health Information" expanded={healthOpen} onToggle={() => setHealthOpen(v => !v)}>
          <FormField icon="calendar-outline" label="Date of Birth" required>
            <DatePickerField
              value={form.date_of_birth}
              onChange={v => updateField('date_of_birth', v)}
              placeholder="Select date of birth"
            />
          </FormField>
          <FormField label="Emergency Contact Name" required>
            <TextInput
              value={form.emergency_contact_name}
              onChangeText={v => updateField('emergency_contact_name', v)}
              placeholder="Emergency contact name"
              placeholderTextColor={C.muted}
              style={s.input}
            />
          </FormField>
          <FormField label="Emergency Contact Number" required>
            <TextInput
              value={form.emergency_contact_number}
              onChangeText={v => updateField('emergency_contact_number', v)}
              placeholder="Emergency contact number"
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
  readOnly: {color: C.text, fontSize: 16, marginBottom: 10, paddingVertical: 12, paddingHorizontal: 14, backgroundColor: C.field, borderRadius: 14, borderColor: C.line, borderWidth: 1},
  nextBtn: {backgroundColor: C.purple, borderRadius: 18, minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8},
  nextText: {color: C.text, fontSize: 17, fontWeight: '700'},
  error: {color: C.error, marginTop: 8, marginBottom: 8, textAlign: 'center'},
};
