import React, {useState} from 'react';
import {ActivityIndicator, Pressable, ScrollView, Text, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAuth} from '../../context/AuthContext';
import {IntakeLayout} from './IntakeLayout';
import {formToPayload, MEDICAL_CONDITIONS} from './constants';
import {useHealthIntakeForm} from './HealthIntakeFormContext';

const C = {text: '#FFFFFF', muted: '#AAA2C2', purple: '#9B4DFF', line: '#38255E', error: '#FF9DAB', gold: '#FFB900'};

export default function Step5SubmitScreen({onBack, onCancel, onComplete, editMode}) {
  const {form} = useHealthIntakeForm();
  const {saveHealthIntake, refreshProfile, busy, error} = useAuth();
  const [localError, setLocalError] = useState('');
  const [success, setSuccess] = useState('');

  const selectedConditions = MEDICAL_CONDITIONS.filter(item => form.conditions[item.key]).map(item => item.label);

  const submit = async () => {
    setLocalError('');
    setSuccess('');
    try {
      await saveHealthIntake(formToPayload(form), {skipOnboardingRedirect: editMode});
      if (editMode) await refreshProfile();
      setSuccess(editMode ? 'Health intake form updated successfully.' : 'Health intake form submitted successfully.');
      setTimeout(() => onComplete?.(), 700);
    } catch (e) {
      setLocalError(e.message || 'Could not submit form.');
    }
  };

  return (
    <IntakeLayout step={5} onBack={onBack}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
        <View style={s.summaryCard}>
          <Text style={s.summaryTitle}>Review & Submit</Text>
          <Text style={s.summaryLine}>{form.full_name} · {form.email}</Text>
          <Text style={s.summaryLine}>DOB: {form.date_of_birth || '—'}</Text>
          <Text style={s.summaryLine}>Emergency: {form.emergency_contact_name} ({form.emergency_contact_number})</Text>
          {selectedConditions.length ? (
            <Text style={s.summaryLine}>Conditions: {selectedConditions.join(', ')}</Text>
          ) : (
            <Text style={s.summaryLine}>No medical conditions selected</Text>
          )}
          <Text style={s.summaryLine}>Signature: {form.signature_name}</Text>
        </View>

        {(localError || error) ? <Text style={s.error}>{localError || error}</Text> : null}
        {success ? <Text style={s.success}>{success}</Text> : null}

        <Pressable onPress={submit} disabled={busy} style={[s.submitBtn, busy && s.disabled]}>
          {busy ? (
            <ActivityIndicator color={C.text} />
          ) : (
            <>
              <Icon name="heart-outline" size={22} color={C.text} />
              <Text style={s.submitText}>{editMode ? 'Save Changes' : 'Submit Form'}</Text>
            </>
          )}
        </Pressable>

        <Pressable onPress={onCancel} style={s.cancelBtn}>
          <Text style={s.cancelText}>Cancel</Text>
        </Pressable>

        <View style={s.tipBox}>
          <View style={s.tipBar} />
          <Icon name="information-outline" size={20} color={C.gold} />
          <Text style={s.tipText}>You can update this form anytime from your profile</Text>
        </View>
      </ScrollView>
    </IntakeLayout>
  );
}

const s = {
  scroll: {paddingBottom: 24},
  summaryCard: {backgroundColor: '#211542', borderRadius: 20, borderColor: C.line, borderWidth: 1, padding: 18, marginBottom: 20},
  summaryTitle: {color: C.text, fontSize: 18, fontWeight: '700', marginBottom: 12},
  summaryLine: {color: C.muted, fontSize: 14, lineHeight: 22, marginBottom: 4},
  submitBtn: {backgroundColor: C.purple, borderRadius: 22, minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12},
  submitText: {color: C.text, fontSize: 18, fontWeight: '700'},
  disabled: {opacity: 0.6},
  cancelBtn: {borderRadius: 22, minHeight: 52, borderColor: C.purple, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginBottom: 18},
  cancelText: {color: C.purple, fontSize: 17, fontWeight: '600'},
  tipBox: {flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#2A2248', borderRadius: 14, padding: 14, overflow: 'hidden'},
  tipBar: {position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: C.gold},
  tipText: {color: C.gold, fontSize: 13, flex: 1, lineHeight: 19},
  error: {color: C.error, textAlign: 'center', marginBottom: 12},
  success: {color: '#48BB78', textAlign: 'center', marginBottom: 12},
};
