import React, {useState} from 'react';
import {Pressable, ScrollView, Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {colors, styles} from '../theme';
import BrandLogo from '../components/BrandLogo';

const conditions = [['joint_muscle_bone_injuries', 'Joint, muscle or bone injuries'], ['recent_surgery', 'Recent surgery'], ['dizziness_or_fainting', 'Dizziness or fainting'], ['high_low_blood_pressure', 'High or low blood pressure'], ['heart_conditions', 'Heart conditions'], ['back_neck_pain', 'Back or neck pain']];

export default function HealthIntakeScreen() {
  const {session, saveHealthIntake, skipHealthIntake, busy, error} = useAuth();
  const contact = session.profile.emergency_contacts?.[0]; const form = session.profile.health_intake_form || {};
  const [values, setValues] = useState({date_of_birth: form.date_of_birth?.slice(0, 10) || '', emergency_contact_name: form.emergency_contact_name || contact?.name || '', emergency_contact_number: form.emergency_contact_number || contact?.phone_number || '', signature_name: session.profile.name || '', waiver_agreed: false});
  const [checks, setChecks] = useState(Object.fromEntries(conditions.map(([key]) => [key, false])));
  const update = (key, value) => setValues(current => ({...current, [key]: value}));
  const submit = () => saveHealthIntake({...values, ...checks, has_medical_conditions: Object.values(checks).some(Boolean)});
  return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.content}><BrandLogo compact /><Text style={styles.title}>Health Intake</Text><Text style={styles.subtitle}>Yoga Session Informed Consent & Waiver</Text><View style={styles.panel}>
    <Text style={{color: colors.text, fontSize: 21, fontWeight: '700', marginBottom: 18}}>Participant Information</Text>
    <Text style={{color: colors.muted, marginBottom: 14}}>Name: {session.profile.name || 'Your name'}</Text><Text style={{color: colors.muted, marginBottom: 14}}>Email: {session.profile.email || 'Your email'}</Text>
    <TextInput placeholder="Date of birth (YYYY-MM-DD)" placeholderTextColor={colors.muted} style={styles.field} value={values.date_of_birth} onChangeText={v => update('date_of_birth', v)} />
    <TextInput placeholder="Emergency contact name" placeholderTextColor={colors.muted} style={styles.field} value={values.emergency_contact_name} onChangeText={v => update('emergency_contact_name', v)} />
    <TextInput placeholder="Emergency contact number" placeholderTextColor={colors.muted} keyboardType="phone-pad" style={styles.field} value={values.emergency_contact_number} onChangeText={v => update('emergency_contact_number', v)} />
    <Text style={{color: colors.text, fontSize: 18, fontWeight: '700', marginVertical: 10}}>Health conditions</Text>
    {conditions.map(([key, label]) => <Pressable key={key} onPress={() => setChecks(current => ({...current, [key]: !current[key]}))} style={{flexDirection: 'row', alignItems: 'center', marginBottom: 15}}><Text style={{color: checks[key] ? colors.purple : colors.muted, fontSize: 24, width: 32}}>{checks[key] ? '[x]' : '[ ]'}</Text><Text style={{color: colors.text, fontSize: 15, flex: 1}}>{label}</Text></Pressable>)}
    <TextInput placeholder="Signature name" placeholderTextColor={colors.muted} style={styles.field} value={values.signature_name} onChangeText={v => update('signature_name', v)} />
    <Pressable onPress={() => update('waiver_agreed', !values.waiver_agreed)} style={{flexDirection: 'row', alignItems: 'center', marginBottom: 15}}><Text style={{color: values.waiver_agreed ? colors.purple : colors.muted, fontSize: 24, width: 32}}>{values.waiver_agreed ? '[x]' : '[ ]'}</Text><Text style={{color: colors.text, flex: 1}}>I agree to the waiver and release of liability</Text></Pressable>
    {!!error && <Text style={styles.error}>{error}</Text>}<Pressable style={styles.button} onPress={submit} disabled={busy}><Text style={styles.buttonText}>{busy ? 'Submitting...' : 'Submit Form'}</Text></Pressable><Pressable onPress={skipHealthIntake}><Text style={styles.link}>Skip for now</Text></Pressable>
  </View></ScrollView></SafeAreaView>;
}