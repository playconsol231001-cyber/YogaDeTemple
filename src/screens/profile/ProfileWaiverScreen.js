import React from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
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
  red: '#FF5F5F',
};

function formatDate(value) {
  if (!value) return null;
  const raw = String(value).slice(0, 10);
  const date = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', {month: 'numeric', day: 'numeric', year: 'numeric'});
}

export default function ProfileWaiverScreen({profile, onEditForm, onExitSession}) {
  const {width} = useWindowDimensions();
  const pad = Math.max(20, Math.min(32, Math.round(width * 0.06)));
  const health = profile?.health_intake_form || {};

  const waiverAgreed = health.waiver_agreed === true || health.waiver_agreed === 1 || health.waiver_agreed === '1';
  const agreedDate = formatDate(health.waiver_agreed_at || health.submitted_at || health.updated_at);
  const signatureName = health.signature_name || profile?.name;

  return (
    <View style={[s.wrap, {paddingHorizontal: pad}]}>
      <View style={s.sectionHead}>
        <Icon name="draw" size={16} color={C.accent} />
        <Text style={s.sectionLabel}>WAIVER & CONSENT</Text>
      </View>

      <View style={s.card}>
        <View style={[s.consentBox, waiverAgreed ? s.consentDone : s.consentPending]}>
          <View style={[s.consentIcon, waiverAgreed && s.consentIconDone]}>
            <Icon name={waiverAgreed ? 'check' : 'alert-outline'} size={22} color={C.text} />
          </View>
          <View style={s.consentCopy}>
            <Text style={[s.consentTitle, waiverAgreed && s.consentTitleDone]}>
              {waiverAgreed ? 'Waiver & Consent Agreed' : 'Waiver & Consent Pending'}
            </Text>
            {agreedDate ? <Text style={s.consentDate}>Agreed on {agreedDate}</Text> : null}
          </View>
        </View>

        <View style={s.signatureBlock}>
          <Text style={s.fieldLabel}>SIGNATURE NAME</Text>
          <View style={s.signatureField}>
            <Text style={s.signatureValue}>{signatureName || 'Not provided'}</Text>
          </View>
        </View>

        {health.parent_guardian_signature ? (
          <View style={s.signatureBlock}>
            <Text style={s.fieldLabel}>PARENT / GUARDIAN SIGNATURE</Text>
            <View style={s.signatureField}>
              <Text style={s.signatureValue}>{health.parent_guardian_signature}</Text>
            </View>
          </View>
        ) : null}

        <Pressable accessibilityRole="button" accessibilityLabel="Edit health intake form" onPress={onEditForm} style={s.editFormBtn}>
          <Icon name="pencil-outline" size={18} color={C.purple} />
          <Text style={s.editFormText}>Edit Form</Text>
        </Pressable>
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel="Exit session" onPress={onExitSession} style={s.exitBtn}>
        <Icon name="logout" size={22} color={C.text} />
        <Text style={s.exitText}>Exit Session</Text>
      </Pressable>

      <View style={{height: 32}} />
    </View>
  );
}

const s = {
  wrap: {paddingBottom: 24},
  sectionHead: {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12},
  sectionLabel: {color: C.accent, fontSize: 12, fontWeight: '700', letterSpacing: 1.2},
  card: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, padding: 20, marginBottom: 24},
  consentBox: {flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 16, padding: 16, marginBottom: 20},
  consentDone: {backgroundColor: '#1A2E22', borderColor: C.green, borderWidth: 1},
  consentPending: {backgroundColor: '#2E241A', borderColor: '#8B6914', borderWidth: 1},
  consentIcon: {width: 44, height: 44, borderRadius: 22, backgroundColor: '#4A3520', alignItems: 'center', justifyContent: 'center'},
  consentIconDone: {backgroundColor: C.green},
  consentCopy: {flex: 1, minWidth: 0},
  consentTitle: {color: '#D4A843', fontSize: 16, fontWeight: '700'},
  consentTitleDone: {color: C.green},
  consentDate: {color: C.muted, fontSize: 13, marginTop: 4},
  signatureBlock: {marginBottom: 18},
  fieldLabel: {color: C.label, fontSize: 11, fontWeight: '600', letterSpacing: 0.8, marginBottom: 8},
  signatureField: {backgroundColor: '#1A1235', borderRadius: 14, borderColor: C.line, borderWidth: 1, padding: 16},
  signatureValue: {color: C.text, fontSize: 16, fontWeight: '600'},
  editFormBtn: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, borderColor: C.purple, borderWidth: 1.5, paddingVertical: 14},
  editFormText: {color: C.purple, fontSize: 16, fontWeight: '600'},
  exitBtn: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 22, backgroundColor: C.red, paddingVertical: 18, marginBottom: 8},
  exitText: {color: C.text, fontSize: 18, fontWeight: '700'},
};
