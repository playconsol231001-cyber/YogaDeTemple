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
  red: '#FF6B6B',
  blue: '#4A9EFF',
  orange: '#FF9F43',
};

function InfoRow({icon, label, value, iconColor, isLast}) {
  return (
    <View style={[s.infoRow, !isLast && s.infoRowBorder]}>
      <View style={[s.infoIcon, {backgroundColor: iconColor || '#342160'}]}>
        <Icon name={icon} size={20} color={C.text} />
      </View>
      <View style={s.infoCopy}>
        <Text style={s.infoLabel}>{label}</Text>
        <Text style={s.infoValue}>{value || 'Not provided'}</Text>
      </View>
    </View>
  );
}

function MetricCard({icon, value, label, color}) {
  return (
    <View style={s.metricCard}>
      <Icon name={icon} size={28} color={color} />
      <Text style={s.metricValue}>{value}</Text>
      <Text style={s.metricLabel}>{label}</Text>
    </View>
  );
}

function formatDate(value) {
  if (!value) return null;
  const date = new Date(String(value).includes('T') ? value : `${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', {month: 'numeric', day: 'numeric', year: 'numeric'});
}

export default function ProfileLocationHealthScreen({profile}) {
  const {width} = useWindowDimensions();
  const pad = Math.max(20, Math.min(32, Math.round(width * 0.06)));
  const gap = Math.max(10, Math.round(width * 0.03));
  const cardWidth = (width - pad * 2 - gap) / 2;

  const details = profile?.user_details || {};
  const health = profile?.health_intake_form || {};
  const isCompleted = Boolean(health.is_completed);
  const submittedDate = formatDate(health.waiver_agreed_at || health.updated_at || health.created_at);

  return (
    <View style={[s.wrap, {paddingHorizontal: pad}]}>
      <View style={s.sectionHead}>
        <Icon name="map-marker-outline" size={16} color={C.accent} />
        <Text style={s.sectionLabel}>ORIGIN & LOCATION</Text>
      </View>
      <View style={s.card}>
        <InfoRow icon="earth" label="CURRENT CITY" value={profile?.city || profile?.current_city} iconColor="#3D2A6E" />
        <InfoRow icon="map-marker-outline" label="ORIGIN COUNTRY" value={profile?.country} iconColor="#2E4570" isLast />
      </View>

      <View style={s.sectionHead}>
        <Icon name="heart-pulse" size={16} color={C.accent} />
        <Text style={s.sectionLabel}>MY HEALTH MATRIX</Text>
      </View>
      <View style={[s.grid, {gap}]}>
        <View style={{width: cardWidth}}>
          <MetricCard icon="gender-male-female" value={details.gender || '—'} label="Gender" color={C.red} />
        </View>
        <View style={{width: cardWidth}}>
          <MetricCard icon="heart-pulse" value={details.age ?? '—'} label="Age (Yrs)" color={C.purple} />
        </View>
        <View style={{width: cardWidth}}>
          <MetricCard icon="ruler" value={details.height ?? '—'} label="Height (cm)" color={C.blue} />
        </View>
        <View style={{width: cardWidth}}>
          <MetricCard icon="heart-outline" value={details.weight ?? '—'} label="Weight (kg)" color={C.orange} />
        </View>
      </View>

      <View style={s.sectionHead}>
        <Icon name="file-document-outline" size={16} color={C.accent} />
        <Text style={s.sectionLabel}>HEALTH INTAKE FORM DETAILS</Text>
      </View>
      <View style={s.intakeCard}>
        <View style={s.intakeRow}>
          <View style={[s.statusBadge, isCompleted ? s.statusDone : s.statusPending]}>
            <Icon name={isCompleted ? 'check-circle' : 'clock-outline'} size={16} color={C.text} />
            <Text style={s.statusText}>{isCompleted ? 'Completed' : 'Pending'}</Text>
          </View>
          {submittedDate ? <Text style={s.submittedText}>Submitted on {submittedDate}</Text> : null}
        </View>
      </View>
    </View>
  );
}

const s = {
  wrap: {paddingBottom: 8},
  sectionHead: {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, marginTop: 4},
  sectionLabel: {color: C.accent, fontSize: 12, fontWeight: '700', letterSpacing: 1.2},
  card: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, overflow: 'hidden', marginBottom: 24},
  infoRow: {flexDirection: 'row', alignItems: 'center', padding: 18, gap: 16},
  infoRowBorder: {borderBottomColor: C.line, borderBottomWidth: 1},
  infoIcon: {width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center'},
  infoCopy: {flex: 1, minWidth: 0},
  infoLabel: {color: C.label, fontSize: 11, fontWeight: '600', letterSpacing: 0.8, marginBottom: 4},
  infoValue: {color: C.text, fontSize: 16, fontWeight: '600'},
  grid: {flexDirection: 'row', flexWrap: 'wrap', marginBottom: 24},
  metricCard: {backgroundColor: C.card, borderRadius: 20, borderColor: C.line, borderWidth: 1, paddingVertical: 22, paddingHorizontal: 12, alignItems: 'center', minHeight: 120},
  metricValue: {color: C.text, fontSize: 22, fontWeight: '700', marginTop: 10, textTransform: 'capitalize'},
  metricLabel: {color: C.muted, fontSize: 13, marginTop: 4},
  intakeCard: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, padding: 18, marginBottom: 24},
  intakeRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10},
  statusBadge: {flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8},
  statusDone: {backgroundColor: '#1F4D35'},
  statusPending: {backgroundColor: '#4A3520'},
  statusText: {color: C.text, fontSize: 14, fontWeight: '600'},
  submittedText: {color: C.muted, fontSize: 13},
};
