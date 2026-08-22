import React from 'react';
import {PixelRatio, Platform, Text, View, useWindowDimensions} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const C = {
  bg: '#0B0624',
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  accent: '#C084FC',
  line: '#38255E',
};

export default function OnboardingLayout({stepNumber, title, subtitle, icon, children, footer}) {
  const {width} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(PixelRatio.getFontScale(), Platform.OS === 'ios' ? 1.4 : 1.3);
  const fs = n => Math.round(n * scale);
  const pad = Math.max(20, Math.min(28, Math.round(width * 0.055)));
  const progress = (stepNumber / 4) * 100;

  return (
    <View style={[s.screen, {paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12}]}>
      <View style={[s.progressWrap, {paddingHorizontal: pad}]}>
        <Text style={[s.stepLabel, {fontSize: fs(12)}]}>STEP {stepNumber} OF 4</Text>
        <View style={s.progressTrack}>
          <View style={[s.progressFill, {width: `${progress}%`}]} />
        </View>
      </View>

      <View style={[s.hero, {paddingHorizontal: pad}]}>
        <View style={s.heroIcon}>
          <Icon name={icon} size={fs(34)} color={C.text} />
        </View>
        <Text style={[s.title, {fontSize: fs(26)}]}>{title}</Text>
        {subtitle ? <Text style={[s.subtitle, {fontSize: fs(14)}]}>{subtitle}</Text> : null}
      </View>

      <View style={[s.body, {paddingHorizontal: pad}]}>{children}</View>
      {footer ? <View style={[s.footer, {paddingHorizontal: pad}]}>{footer}</View> : null}
    </View>
  );
}

const s = {
  screen: {flex: 1, backgroundColor: C.bg},
  progressWrap: {marginBottom: 24},
  stepLabel: {color: C.accent, fontWeight: '700', letterSpacing: 1.1, marginBottom: 8},
  progressTrack: {height: 6, borderRadius: 3, backgroundColor: '#2A1F4A', overflow: 'hidden'},
  progressFill: {height: '100%', borderRadius: 3, backgroundColor: C.purple},
  hero: {alignItems: 'center', marginBottom: 28},
  heroIcon: {width: 84, height: 84, borderRadius: 42, backgroundColor: '#6B3FA0', alignItems: 'center', justifyContent: 'center', marginBottom: 16, borderWidth: 2, borderColor: C.purple},
  title: {color: C.text, fontWeight: '700', textAlign: 'center', marginBottom: 8},
  subtitle: {color: C.accent, textAlign: 'center'},
  body: {flex: 1},
  footer: {paddingTop: 12},
};
