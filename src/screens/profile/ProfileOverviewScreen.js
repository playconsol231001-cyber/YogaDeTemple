import React from 'react';
import {Image, Pressable, Text, View, useWindowDimensions} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {API_BASE_URL} from '../../services/api';

const C = {
  text: '#FFFFFF',
  muted: '#AAA2C2',
  label: '#8B7FA8',
  purple: '#9B4DFF',
  card: '#211542',
  cardInner: '#1A1235',
  line: '#38255E',
  accent: '#C084FC',
  green: '#48BB78',
  bg: '#0B0624',
};

const fileUrl = path => (path ? (path.startsWith('http') ? path : `${API_BASE_URL}/${path}`) : null);

function parseProgress(value) {
  if (value == null || value === '') return 0;
  const num = parseInt(String(value).replace(/[^\d]/g, ''), 10);
  return Number.isFinite(num) ? Math.min(100, Math.max(0, num)) : 0;
}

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

export default function ProfileOverviewScreen({profile, onEditPhoto, onEditProfile}) {
  const {width} = useWindowDimensions();
  const pad = Math.max(20, Math.min(32, Math.round(width * 0.06)));
  const avatarSize = Math.max(110, Math.min(140, Math.round(width * 0.32)));

  const progress = parseProgress(profile?.profile_completion);
  const imageUri = fileUrl(profile?.image);

  return (
    <View style={[s.wrap, {paddingHorizontal: pad}]}>
      <View style={s.headerRow}>
        <Text style={s.screenTitle}>Your Profile</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Edit profile" onPress={onEditProfile} style={s.editBtn}>
          <Icon name="pencil-outline" size={22} color={C.text} />
        </Pressable>
      </View>

      <View style={s.avatarBlock}>
        <View style={[s.avatarRing, {width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2}]}>
          {imageUri ? (
            <Image source={{uri: imageUri}} style={{width: avatarSize - 8, height: avatarSize - 8, borderRadius: (avatarSize - 8) / 2}} />
          ) : (
            <View style={[s.avatarFallback, {width: avatarSize - 8, height: avatarSize - 8, borderRadius: (avatarSize - 8) / 2}]}>
              <Text style={s.avatarInitial}>{(profile?.name || 'Y')[0].toUpperCase()}</Text>
            </View>
          )}
          <Pressable accessibilityRole="button" accessibilityLabel="Change photo" onPress={onEditPhoto} style={s.photoEdit}>
            <Icon name="pencil" size={14} color={C.text} />
          </Pressable>
          <View style={s.verifiedBadge}>
            <Icon name="shield-check" size={16} color={C.text} />
          </View>
        </View>
        <Text style={s.userName}>{profile?.name || 'Not provided'}</Text>
        <View style={s.emailRow}>
          <Icon name="email-outline" size={16} color={C.muted} />
          <Text style={s.userEmail}>{profile?.email || 'Not provided'}</Text>
        </View>
      </View>

      <View style={s.progressCard}>
        <View style={s.progressHead}>
          <Text style={s.progressTitle}>Journey Progress</Text>
          <Text style={s.progressPct}>{progress}%</Text>
        </View>
        <View style={s.progressTrack}>
          <View style={[s.progressFill, {width: `${progress}%`}]} />
        </View>
        <Text style={s.progressHint}>Complete your metrics to get personalized pose suggestions.</Text>
      </View>

      <View style={s.sectionHead}>
        <Icon name="account-outline" size={16} color={C.accent} />
        <Text style={s.sectionLabel}>PERSONAL IDENTITY</Text>
      </View>
      <View style={s.card}>
        <InfoRow icon="account-outline" label="FULL NAME" value={profile?.name} iconColor="#3D2A6E" />
        <InfoRow icon="email-outline" label="REGISTERED EMAIL" value={profile?.email} iconColor="#2E4570" />
        <InfoRow icon="phone-outline" label="CONTACT NUMBER" value={profile?.mobile} iconColor="#3D5A3A" isLast />
      </View>
    </View>
  );
}

const s = {
  wrap: {paddingTop: 58, paddingBottom: 8},
  headerRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28},
  screenTitle: {color: C.text, fontSize: 28, fontWeight: '700', flex: 1},
  editBtn: {width: 48, height: 48, borderRadius: 24, backgroundColor: '#2A1F4A', borderColor: '#4A3570', borderWidth: 1, alignItems: 'center', justifyContent: 'center'},
  avatarBlock: {alignItems: 'center', marginBottom: 28},
  avatarRing: {borderWidth: 3, borderColor: C.purple, alignItems: 'center', justifyContent: 'center', marginBottom: 16, position: 'relative'},
  avatarFallback: {backgroundColor: C.purple, alignItems: 'center', justifyContent: 'center'},
  avatarInitial: {color: C.text, fontSize: 42, fontWeight: '700'},
  photoEdit: {position: 'absolute', bottom: 4, left: 4, width: 32, height: 32, borderRadius: 16, backgroundColor: '#1A1235', borderColor: C.line, borderWidth: 1, alignItems: 'center', justifyContent: 'center'},
  verifiedBadge: {position: 'absolute', bottom: 4, right: 4, width: 32, height: 32, borderRadius: 16, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center'},
  userName: {color: C.text, fontSize: 24, fontWeight: '700', marginBottom: 8},
  emailRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  userEmail: {color: C.muted, fontSize: 15},
  progressCard: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, padding: 20, marginBottom: 28},
  progressHead: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14},
  progressTitle: {color: C.text, fontSize: 17, fontWeight: '600'},
  progressPct: {color: C.purple, fontSize: 17, fontWeight: '700'},
  progressTrack: {height: 10, borderRadius: 5, backgroundColor: '#342653', overflow: 'hidden', marginBottom: 12},
  progressFill: {height: '100%', borderRadius: 5, backgroundColor: C.purple},
  progressHint: {color: C.muted, fontSize: 13, fontStyle: 'italic', lineHeight: 20},
  sectionHead: {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12},
  sectionLabel: {color: C.accent, fontSize: 12, fontWeight: '700', letterSpacing: 1.2},
  card: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, overflow: 'hidden', marginBottom: 24},
  infoRow: {flexDirection: 'row', alignItems: 'center', padding: 18, gap: 16},
  infoRowBorder: {borderBottomColor: C.line, borderBottomWidth: 1},
  infoIcon: {width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center'},
  infoCopy: {flex: 1, minWidth: 0},
  infoLabel: {color: C.label, fontSize: 11, fontWeight: '600', letterSpacing: 0.8, marginBottom: 4},
  infoValue: {color: C.text, fontSize: 16, fontWeight: '600'},
};
