import React from 'react';
import {PixelRatio, Platform, Pressable, ScrollView, Text, View, useWindowDimensions} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const C = {
  bg: '#0B0624',
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  line: '#38255E',
};

function useLayout(width) {
  const scale = Math.min(PixelRatio.getFontScale(), Platform.OS === 'ios' ? 1.4 : 1.3);
  const fs = n => Math.round(n * scale);
  const pad = Math.max(20, Math.min(32, Math.round(width * 0.055)));
  return {fs, pad, scale};
}

export default function DrawerScreenLayout({
  title,
  subtitle,
  onBack,
  showBack = true,
  children,
  scroll = true,
  footer,
  refreshControl,
}) {
  const {width} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const layout = useLayout(width);

  const body = (
    <>
      <View style={[s.header, {paddingHorizontal: layout.pad}]}>
        {showBack ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={onBack} style={s.backBtn}>
            <Icon name="chevron-left" size={30} color={C.text} />
          </Pressable>
        ) : (
          <View style={s.backSpacer} />
        )}
        <View style={s.backSpacer} />
      </View>

      <View style={[s.hero, {paddingHorizontal: layout.pad}]}>
        <Text style={[s.heroTitle, {fontSize: layout.fs(30)}]}>{title}</Text>
        {subtitle ? <Text style={[s.heroSubtitle, {fontSize: layout.fs(15)}]}>{subtitle}</Text> : null}
      </View>

      <View style={[s.body, {paddingHorizontal: layout.pad, paddingBottom: insets.bottom + 24}]}>
        {children}
      </View>
      {footer}
    </>
  );

  if (!scroll) {
    return <View style={[s.screen, {paddingTop: insets.top + 6}]}>{body}</View>;
  }

  return (
    <View style={[s.screen, {paddingTop: insets.top + 6}]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}
        refreshControl={refreshControl}
      >
        {body}
      </ScrollView>
    </View>
  );
}

const s = {
  screen: {flex: 1, backgroundColor: C.bg},
  scrollContent: {flexGrow: 1},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4},
  backBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#171035',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: C.line,
    borderWidth: 1,
  },
  backSpacer: {width: 46},
  hero: {marginBottom: 22},
  heroTitle: {color: C.text, fontWeight: '700', marginBottom: 8},
  heroSubtitle: {color: C.muted, lineHeight: 22},
  body: {flex: 1},
};
