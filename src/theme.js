import {StyleSheet} from 'react-native';

export const colors = {background: '#0B0624', panel: '#211542', field: '#342653', purple: '#9B4DFF', blue: '#1766D8', text: '#FFFFFF', muted: '#AAA2C2', line: '#49356E'};
export const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  content: {padding: 24, paddingBottom: 48},
  brand: {color: colors.text, fontSize: 15, letterSpacing: 6, textAlign: 'center', marginVertical: 22},
  title: {color: colors.text, fontSize: 32, fontWeight: '700', textAlign: 'center'},
  subtitle: {color: colors.muted, fontSize: 17, textAlign: 'center', marginTop: 10, marginBottom: 24},
  panel: {backgroundColor: colors.panel, borderColor: colors.line, borderWidth: 1, borderRadius: 26, padding: 24},
  field: {backgroundColor: colors.field, color: colors.text, borderRadius: 18, paddingHorizontal: 18, height: 58, fontSize: 16, marginBottom: 14},
  button: {backgroundColor: colors.blue, minHeight: 56, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginTop: 8},
  buttonText: {color: colors.text, fontSize: 18, fontWeight: '700'},
  link: {color: '#C084FC', fontSize: 15, textAlign: 'center', marginTop: 20},
  error: {color: '#FF9DAB', textAlign: 'center', marginBottom: 12},
});