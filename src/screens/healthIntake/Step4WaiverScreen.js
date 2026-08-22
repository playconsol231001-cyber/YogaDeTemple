import React, {useState} from 'react';
import {Pressable, ScrollView, Switch, Text, TextInput, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AccordionSection, FormField, IntakeLayout} from './IntakeLayout';
import {WAIVER_TEXT} from './constants';
import {useHealthIntakeForm} from './HealthIntakeFormContext';

const C = {field: '#342653', line: '#38255E', text: '#FFFFFF', muted: '#AAA2C2', purple: '#9B4DFF', error: '#FF9DAB'};

export default function Step4WaiverScreen({onBack, onNext}) {
  const {form, updateField} = useHealthIntakeForm();
  const [open, setOpen] = useState(true);
  const [error, setError] = useState('');

  const continueNext = () => {
    if (!form.waiver_agreed) return setError('You must agree to the waiver to continue.');
    if (!form.signature_name.trim()) return setError('Your signature (full name) is required.');
    setError('');
    onNext();
  };

  return (
    <IntakeLayout
      step={4}
      onBack={onBack}
      footer={
        <Pressable onPress={continueNext} style={s.nextBtn}>
          <Text style={s.nextText}>Continue</Text>
          <Icon name="chevron-right" size={22} color={C.text} />
        </Pressable>
      }
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <AccordionSection icon="shield-check-outline" title="Waiver & Liability Release" expanded={open} onToggle={() => setOpen(v => !v)}>
          <View style={s.legalBox}>
            <Text style={s.legalTitle}>{WAIVER_TEXT.title}</Text>
            {WAIVER_TEXT.paragraphs.map((paragraph, index) => (
              <Text key={index} style={s.legalText}>{paragraph}</Text>
            ))}
          </View>

          <View style={s.switchRow}>
            <Switch
              value={form.waiver_agreed}
              onValueChange={v => updateField('waiver_agreed', v)}
              trackColor={{false: '#3A2F55', true: '#9B4DFF'}}
              thumbColor={C.text}
            />
            <Text style={s.switchLabel}>I agree to the waiver and release of liability *</Text>
          </View>

          <FormField label="Your Signature (Full Name)" required>
            <TextInput
              value={form.signature_name}
              onChangeText={v => updateField('signature_name', v)}
              placeholder="Type your full name"
              placeholderTextColor={C.muted}
              style={s.input}
            />
          </FormField>

          <FormField label="Parent/Guardian Signature">
            <Text style={s.subHint}>Required if you are under 18 years old</Text>
            <TextInput
              value={form.parent_guardian_signature}
              onChangeText={v => updateField('parent_guardian_signature', v)}
              placeholder="Type parent/guardian full name (if applicable)"
              placeholderTextColor={C.muted}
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
  legalBox: {backgroundColor: '#1A1235', borderRadius: 14, borderColor: C.line, borderWidth: 1, padding: 16, marginBottom: 18},
  legalTitle: {color: '#C084FC', fontSize: 15, fontWeight: '600', marginBottom: 10},
  legalText: {color: C.muted, fontSize: 14, lineHeight: 22, marginBottom: 10},
  switchRow: {flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18},
  switchLabel: {color: C.text, fontSize: 14, flex: 1},
  subHint: {color: C.muted, fontSize: 12, marginBottom: 8},
  input: {backgroundColor: C.field, borderRadius: 14, borderColor: C.line, borderWidth: 1, color: C.text, fontSize: 16, paddingHorizontal: 16, paddingVertical: 14},
  nextBtn: {backgroundColor: C.purple, borderRadius: 18, minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8},
  nextText: {color: C.text, fontSize: 17, fontWeight: '700'},
  error: {color: C.error, marginTop: 8, textAlign: 'center'},
};
