import React from 'react';
import {PixelRatio, Platform, Pressable, Text, View, useWindowDimensions} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {TOTAL_STEPS} from './constants';

const C = {
  bg: '#0B0624',
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  accent: '#C084FC',
  line: '#38255E',
};

export function IntakeLayout({step, onBack, showHero, children, footer}) {
  const {width} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(PixelRatio.getFontScale(), Platform.OS === 'ios' ? 1.4 : 1.3);
  const fs = n => Math.round(n * scale);
  const pad = Math.max(20, Math.min(28, Math.round(width * 0.055)));
  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <View style={[s.screen, {paddingTop: insets.top + 6, paddingBottom: insets.bottom + 12}]}>
      <View style={[s.header, {paddingHorizontal: pad}]}>
        <Pressable onPress={onBack} style={s.backBtn} accessibilityRole="button" accessibilityLabel="Go back">
          <Icon name="chevron-left" size={28} color={C.text} />
        </Pressable>
        <Text style={[s.headerTitle, {fontSize: fs(18)}]}>Health Intake</Text>
        <View style={s.backSpacer} />
      </View>

      <View style={[s.progressWrap, {paddingHorizontal: pad}]}>
        <Text style={[s.stepLabel, {fontSize: fs(12)}]}>STEP {step} OF {TOTAL_STEPS}</Text>
        <View style={s.progressTrack}>
          <View style={[s.progressFill, {width: `${progress}%`}]} />
        </View>
      </View>

      {showHero ? (
        <View style={[s.hero, {paddingHorizontal: pad}]}>
          <View style={s.heroIcon}>
            <Icon name="heart-outline" size={fs(36)} color={C.text} />
          </View>
          <Text style={[s.heroTitle, {fontSize: fs(26)}]}>Health Intake Form</Text>
          <Text style={[s.heroSub, {fontSize: fs(14)}]}>Yoga Session Informed Consent & Waiver</Text>
        </View>
      ) : null}

      <View style={[s.body, {paddingHorizontal: pad}]}>{children}</View>
      {footer ? <View style={[s.footer, {paddingHorizontal: pad}]}>{footer}</View> : null}
    </View>
  );
}

export function AccordionSection({icon, title, expanded, onToggle, children}) {
  return (
    <View style={s.card}>
      <Pressable onPress={onToggle} style={s.cardHead}>
        <View style={s.cardIcon}>
          <Icon name={icon} size={20} color={C.text} />
        </View>
        <Text style={s.cardTitle}>{title}</Text>
        <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={22} color={C.accent} />
      </Pressable>
      {expanded ? <View style={s.cardBody}>{children}</View> : null}
    </View>
  );
}

export function FormField({icon, label, required, children}) {
  return (
    <View style={s.fieldWrap}>
      {icon ? (
        <View style={s.fieldIconRow}>
          <Icon name={icon} size={16} color={C.accent} />
          <Text style={s.fieldLabel}>
            {label}
            {required ? <Text style={s.required}> *</Text> : null}
          </Text>
        </View>
      ) : (
        <Text style={s.fieldLabel}>
          {label}
          {required ? <Text style={s.required}> *</Text> : null}
        </Text>
      )}
      {children}
    </View>
  );
}

const s = {
  screen: {flex: 1, backgroundColor: C.bg},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16},
  backBtn: {width: 44, height: 44, borderRadius: 22, backgroundColor: '#171035', alignItems: 'center', justifyContent: 'center'},
  backSpacer: {width: 44},
  headerTitle: {color: C.text, fontWeight: '600', textAlign: 'center', flex: 1},
  progressWrap: {marginBottom: 20},
  stepLabel: {color: C.accent, fontWeight: '700', letterSpacing: 1.1, marginBottom: 8},
  progressTrack: {height: 6, borderRadius: 3, backgroundColor: '#2A1F4A', overflow: 'hidden'},
  progressFill: {height: '100%', borderRadius: 3, backgroundColor: C.purple},
  hero: {alignItems: 'center', marginBottom: 22},
  heroIcon: {width: 88, height: 88, borderRadius: 44, backgroundColor: '#6B3FA0', alignItems: 'center', justifyContent: 'center', marginBottom: 16, borderWidth: 2, borderColor: '#9B4DFF'},
  heroTitle: {color: C.text, fontWeight: '700', marginBottom: 6},
  heroSub: {color: C.accent, textAlign: 'center'},
  body: {flex: 1},
  footer: {paddingTop: 12},
  card: {backgroundColor: '#211542', borderRadius: 20, borderColor: C.line, borderWidth: 1, marginBottom: 14, overflow: 'hidden'},
  cardHead: {flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12},
  cardIcon: {width: 40, height: 40, borderRadius: 12, backgroundColor: '#342160', alignItems: 'center', justifyContent: 'center'},
  cardTitle: {color: C.text, fontSize: 16, fontWeight: '600', flex: 1},
  cardBody: {paddingHorizontal: 16, paddingBottom: 18, borderTopColor: C.line, borderTopWidth: 1, paddingTop: 16},
  fieldWrap: {marginBottom: 16},
  fieldIconRow: {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8},
  fieldLabel: {color: C.accent, fontSize: 14, fontWeight: '500'},
  required: {color: '#FF6B6B'},
};
