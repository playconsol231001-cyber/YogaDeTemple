import React, {useState} from 'react';
import {ActivityIndicator, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAuth} from '../../context/AuthContext';

const C = {
  bg: '#0B0624',
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  card: '#211542',
  line: '#38255E',
  field: '#342653',
  error: '#FF9DAB',
  accent: '#C084FC',
};

const CONDITIONS = [
  ['joint_muscle_bone_injuries', 'Joint/Muscle/Bone Injuries'],
  ['glaucoma_eye_issues', 'Glaucoma/Eye Issues'],
  ['recent_surgery', 'Recent Surgery'],
  ['dizziness_or_fainting', 'Dizziness/Fainting'],
  ['high_low_blood_pressure', 'High/Low Blood Pressure'],
  ['heart_conditions', 'Heart Conditions'],
  ['pregnancy_post_natal', 'Pregnancy/Post-natal'],
  ['back_neck_pain', 'Back/Neck Pain'],
];

function isTruthy(value) {
  return value === true || value === 1 || value === '1' || value === 'true';
}

export default function ProfileHealthIntakeEditScreen({onBack}) {
  const {session, saveHealthIntake, refreshProfile, busy, error} = useAuth();
  const {width} = useWindowDimensions();
  const pad = Math.max(20, Math.min(32, Math.round(width * 0.06)));

  const health = session?.profile?.health_intake_form || {};
  const contact = session?.profile?.emergency_contacts?.[0];

  const [values, setValues] = useState({
    date_of_birth: health.date_of_birth?.slice(0, 10) || '',
    emergency_contact_name: health.emergency_contact_name || contact?.name || '',
    emergency_contact_number: health.emergency_contact_number || contact?.phone_number || '',
    other_conditions: health.other_conditions || health.other_condition || '',
    signature_name: health.signature_name || session?.profile?.name || '',
    waiver_agreed: isTruthy(health.waiver_agreed),
  });
  const [checks, setChecks] = useState(
    Object.fromEntries(CONDITIONS.map(([key]) => [key, isTruthy(health[key])])),
  );
  const [message, setMessage] = useState('');

  const update = (key, value) => setValues(current => ({...current, [key]: value}));

  const submit = async () => {
    setMessage('');
    try {
      await saveHealthIntake({
        ...values,
        ...checks,
        has_medical_conditions: Object.values(checks).some(Boolean),
      });
      await refreshProfile();
      setMessage('Health intake form updated successfully.');
      setTimeout(() => onBack?.(), 800);
    } catch (_) {
      // Error surfaced via context.
    }
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={[s.content, {paddingHorizontal: pad}]}>
      <View style={s.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={onBack} style={s.backBtn}>
          <Icon name="arrow-left" size={26} color={C.text} />
        </Pressable>
        <Text style={s.title}>Edit Health Form</Text>
        <View style={{width: 46}} />
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>Personal Health Information</Text>
        <Text style={s.fieldLabel}>DATE OF BIRTH</Text>
        <TextInput
          value={values.date_of_birth}
          onChangeText={v => update('date_of_birth', v)}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={C.muted}
          style={s.input}
        />

        <Text style={s.sectionTitle}>Emergency Contact</Text>
        <Text style={s.fieldLabel}>CONTACT NAME</Text>
        <TextInput
          value={values.emergency_contact_name}
          onChangeText={v => update('emergency_contact_name', v)}
          placeholder="Emergency contact name"
          placeholderTextColor={C.muted}
          style={s.input}
        />
        <Text style={s.fieldLabel}>CONTACT NUMBER</Text>
        <TextInput
          value={values.emergency_contact_number}
          onChangeText={v => update('emergency_contact_number', v)}
          placeholder="Emergency contact number"
          placeholderTextColor={C.muted}
          keyboardType="phone-pad"
          style={s.input}
        />

        <Text style={s.sectionTitle}>Medical Conditions</Text>
        <View style={s.chipGrid}>
          {CONDITIONS.map(([key, label]) => {
            const selected = checks[key];
            return (
              <Pressable
                key={key}
                onPress={() => setChecks(current => ({...current, [key]: !current[key]}))}
                style={[s.chip, selected && s.chipActive]}
              >
                <Icon name={selected ? 'checkbox-marked' : 'checkbox-blank-outline'} size={20} color={selected ? '#48BB78' : C.muted} />
                <Text style={[s.chipText, selected && s.chipTextActive]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={s.fieldLabel}>OTHER CONDITIONS</Text>
        <TextInput
          value={values.other_conditions}
          onChangeText={v => update('other_conditions', v)}
          placeholder="Any other conditions"
          placeholderTextColor={C.muted}
          multiline
          style={[s.input, s.textArea]}
        />

        <Text style={s.fieldLabel}>SIGNATURE NAME</Text>
        <TextInput
          value={values.signature_name}
          onChangeText={v => update('signature_name', v)}
          placeholder="Your signature name"
          placeholderTextColor={C.muted}
          style={s.input}
        />

        <Pressable onPress={() => update('waiver_agreed', !values.waiver_agreed)} style={s.waiverRow}>
          <Icon
            name={values.waiver_agreed ? 'checkbox-marked' : 'checkbox-blank-outline'}
            size={24}
            color={values.waiver_agreed ? C.purple : C.muted}
          />
          <Text style={s.waiverText}>I agree to the waiver and release of liability</Text>
        </Pressable>

        {error ? <Text style={s.error}>{error}</Text> : null}
        {message ? <Text style={s.success}>{message}</Text> : null}

        <Pressable onPress={submit} disabled={busy || !values.waiver_agreed} style={[s.submitBtn, (busy || !values.waiver_agreed) && s.submitDisabled]}>
          {busy ? <ActivityIndicator color={C.text} /> : <Text style={s.submitText}>Save Changes</Text>}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const s = {
  screen: {flex: 1, backgroundColor: C.bg},
  content: {paddingTop: 58, paddingBottom: 40},
  topBar: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24},
  backBtn: {width: 46, height: 46, borderRadius: 23, backgroundColor: '#171035', alignItems: 'center', justifyContent: 'center'},
  title: {color: C.text, fontSize: 22, fontWeight: '700'},
  card: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, padding: 20},
  sectionTitle: {color: C.accent, fontSize: 16, fontWeight: '600', marginTop: 8, marginBottom: 14},
  fieldLabel: {color: C.muted, fontSize: 11, fontWeight: '600', letterSpacing: 0.8, marginBottom: 8, marginTop: 4},
  input: {backgroundColor: C.field, borderRadius: 14, borderColor: C.line, borderWidth: 1, color: C.text, fontSize: 16, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 12},
  textArea: {minHeight: 90, textAlignVertical: 'top'},
  chipGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12},
  chip: {flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#2A1F4A', borderColor: '#4A3570', borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 12, minWidth: '46%', flexGrow: 1},
  chipActive: {backgroundColor: '#1F4D35', borderColor: '#48BB78'},
  chipText: {color: C.muted, fontSize: 13, flex: 1, flexShrink: 1},
  chipTextActive: {color: C.text},
  waiverRow: {flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8, marginBottom: 16},
  waiverText: {color: C.text, fontSize: 14, flex: 1},
  submitBtn: {backgroundColor: C.purple, borderRadius: 18, paddingVertical: 16, alignItems: 'center', marginTop: 8},
  submitDisabled: {opacity: 0.5},
  submitText: {color: C.text, fontSize: 17, fontWeight: '700'},
  error: {color: C.error, marginBottom: 10, fontSize: 14},
  success: {color: '#48BB78', marginBottom: 10, fontSize: 14},
};
