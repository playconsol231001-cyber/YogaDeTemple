import React from 'react';
import {Text, View, useWindowDimensions} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const C = {
  text: '#FFFFFF',
  muted: '#AAA2C2',
  label: '#8B7FA8',
  purple: '#9B4DFF',
  card: '#211542',
  line: '#38255E',
  accent: '#C084FC',
  green: '#48BB78',
  chipBg: '#2A1F4A',
  chipActive: '#1F4D35',
  chipBorder: '#4A3570',
};

const MEDICAL_CONDITIONS = [
  {key: 'joint_muscle_bone_injuries', label: 'Joint/Muscle/Bone Injuries'},
  {key: 'glaucoma_eye_issues', label: 'Glaucoma/Eye Issues'},
  {key: 'recent_surgery', label: 'Recent Surgery'},
  {key: 'dizziness_or_fainting', label: 'Dizziness/Fainting'},
  {key: 'high_low_blood_pressure', label: 'High/Low Blood Pressure'},
  {key: 'heart_conditions', label: 'Heart Conditions'},
  {key: 'pregnancy_post_natal', label: 'Pregnancy/Post-natal'},
  {key: 'back_neck_pain', label: 'Back/Neck Pain'},
];

function formatDate(value) {
  if (!value) return 'Not provided';
  const raw = String(value).slice(0, 10);
  const date = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', {month: 'numeric', day: 'numeric', year: 'numeric'});
}

function FieldBlock({label, value}) {
  return (
    <View style={s.fieldBlock}>
      <Text style={s.fieldLabel}>{label}</Text>
      <Text style={s.fieldValue}>{value || 'Not provided'}</Text>
    </View>
  );
}

function ConditionChip({label, selected}) {
  return (
    <View style={[s.chip, selected ? s.chipSelected : s.chipDefault]}>
      <Icon
        name={selected ? 'checkbox-marked' : 'checkbox-blank-outline'}
        size={20}
        color={selected ? C.green : C.muted}
      />
      <Text style={[s.chipText, selected && s.chipTextActive]}>{label}</Text>
    </View>
  );
}

function isTruthy(value) {
  return value === true || value === 1 || value === '1' || value === 'true';
}

export default function ProfileIntakeDetailScreen({profile}) {
  const {width} = useWindowDimensions();
  const pad = Math.max(20, Math.min(32, Math.round(width * 0.06)));
  const health = profile?.health_intake_form || {};

  const contactName = health.emergency_contact_name || profile?.emergency_contacts?.[0]?.name;
  const contactNumber = health.emergency_contact_number || profile?.emergency_contacts?.[0]?.phone_number;
  const otherConditions = health.other_conditions || health.other_condition || health.other_medical_conditions;

  return (
    <View style={[s.wrap, {paddingHorizontal: pad}]}>
      <View style={s.card}>
        <View style={s.subSection}>
          <View style={s.subHead}>
            <Icon name="clipboard-text-outline" size={18} color={C.accent} />
            <Text style={s.subTitle}>Personal Health Information</Text>
          </View>
          <FieldBlock label="DATE OF BIRTH" value={formatDate(health.date_of_birth)} />
        </View>

        <View style={s.divider} />

        <View style={s.subSection}>
          <View style={s.subHead}>
            <Icon name="phone-alert-outline" size={18} color={C.accent} />
            <Text style={s.subTitle}>Emergency Contact</Text>
          </View>
          <FieldBlock label="CONTACT NAME" value={contactName} />
          <FieldBlock label="CONTACT NUMBER" value={contactNumber} />
        </View>

        <View style={s.divider} />

        <View style={s.subSection}>
          <View style={s.subHead}>
            <Icon name="medical-bag" size={18} color={C.accent} />
            <Text style={s.subTitle}>Medical Conditions</Text>
          </View>
          <View style={s.chipGrid}>
            {MEDICAL_CONDITIONS.map(item => (
              <ConditionChip
                key={item.key}
                label={item.label}
                selected={isTruthy(health[item.key])}
              />
            ))}
          </View>
          {otherConditions ? (
            <View style={s.otherBlock}>
              <Text style={s.fieldLabel}>OTHER CONDITIONS</Text>
              <Text style={s.fieldValue}>{otherConditions}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const s = {
  wrap: {paddingBottom: 8},
  card: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, overflow: 'hidden', marginBottom: 24},
  subSection: {padding: 20},
  subHead: {flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16},
  subTitle: {color: C.accent, fontSize: 15, fontWeight: '600'},
  divider: {height: 1, backgroundColor: C.line, marginHorizontal: 20},
  fieldBlock: {marginBottom: 16},
  fieldLabel: {color: C.label, fontSize: 11, fontWeight: '600', letterSpacing: 0.8, marginBottom: 6},
  fieldValue: {color: C.text, fontSize: 16, fontWeight: '600'},
  chipGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 10},
  chip: {flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, minWidth: '46%', flexGrow: 1, maxWidth: '100%'},
  chipDefault: {backgroundColor: C.chipBg, borderColor: C.chipBorder, borderWidth: 1},
  chipSelected: {backgroundColor: C.chipActive, borderColor: C.green, borderWidth: 1},
  chipText: {color: C.muted, fontSize: 13, flex: 1, flexShrink: 1},
  chipTextActive: {color: C.text},
  otherBlock: {marginTop: 18, paddingTop: 16, borderTopColor: C.line, borderTopWidth: 1},
};
