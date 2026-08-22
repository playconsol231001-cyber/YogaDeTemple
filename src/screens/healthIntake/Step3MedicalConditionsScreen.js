import React, {useState} from 'react';
import {Pressable, ScrollView, Text, TextInput, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AccordionSection, FormField, IntakeLayout} from './IntakeLayout';
import {MEDICAL_CONDITIONS} from './constants';
import {useHealthIntakeForm} from './HealthIntakeFormContext';

const C = {field: '#342653', line: '#38255E', text: '#FFFFFF', muted: '#AAA2C2', purple: '#9B4DFF', accent: '#C084FC'};

export default function Step3MedicalConditionsScreen({onBack, onNext}) {
  const {form, updateField, toggleCondition} = useHealthIntakeForm();
  const [open, setOpen] = useState(true);

  return (
    <IntakeLayout
      step={3}
      onBack={onBack}
      footer={
        <Pressable onPress={onNext} style={s.nextBtn}>
          <Text style={s.nextText}>Continue</Text>
          <Icon name="chevron-right" size={22} color={C.text} />
        </Pressable>
      }
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <AccordionSection icon="clipboard-text-outline" title="Medical Conditions" expanded={open} onToggle={() => setOpen(v => !v)}>
          <Text style={s.hint}>Do you have any of the following conditions? (Optional)</Text>
          {MEDICAL_CONDITIONS.map(item => {
            const selected = form.conditions[item.key];
            return (
              <Pressable key={item.key} onPress={() => toggleCondition(item.key)} style={s.checkRow}>
                <View style={[s.checkCircle, selected && s.checkCircleActive]}>
                  {selected ? <Icon name="check" size={16} color={C.text} /> : null}
                </View>
                <Text style={[s.checkLabel, selected && s.checkLabelActive]}>{item.label}</Text>
              </Pressable>
            );
          })}

          <FormField label="Other Conditions">
            <TextInput
              value={form.other_conditions}
              onChangeText={v => updateField('other_conditions', v)}
              placeholder="Describe other conditions"
              placeholderTextColor={C.muted}
              multiline
              style={[s.input, s.textArea]}
            />
          </FormField>

          <FormField label="Current Medications">
            <TextInput
              value={form.current_medications}
              onChangeText={v => updateField('current_medications', v)}
              placeholder="List any current medications"
              placeholderTextColor={C.muted}
              multiline
              style={[s.input, s.textArea]}
            />
          </FormField>
        </AccordionSection>
      </ScrollView>
    </IntakeLayout>
  );
}

const s = {
  hint: {color: C.muted, fontSize: 14, marginBottom: 16, lineHeight: 21},
  checkRow: {flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16},
  checkCircle: {width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.purple, alignItems: 'center', justifyContent: 'center'},
  checkCircleActive: {backgroundColor: C.purple, borderColor: C.purple},
  checkLabel: {color: C.muted, fontSize: 15, flex: 1},
  checkLabelActive: {color: C.text},
  input: {backgroundColor: C.field, borderRadius: 14, borderColor: C.line, borderWidth: 1, color: C.text, fontSize: 16, paddingHorizontal: 16, paddingVertical: 14},
  textArea: {minHeight: 88, textAlignVertical: 'top'},
  nextBtn: {backgroundColor: C.purple, borderRadius: 18, minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8},
  nextText: {color: C.text, fontSize: 17, fontWeight: '700'},
};
