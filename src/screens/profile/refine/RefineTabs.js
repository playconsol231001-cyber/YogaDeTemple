import React from 'react';
import {Pressable, Text, TextInput, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {C, refineStyles as s} from './refineStyles';

function FieldInput({label, icon, value, onChangeText, editable = true, keyboardType, right}) {
  return (
    <View style={s.fieldBlock}>
      <Text style={s.fieldLabel}>{label}</Text>
      <View style={s.inputRow}>
        <Icon name={icon} size={20} color={C.purple} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          keyboardType={keyboardType}
          placeholderTextColor={C.muted}
          style={[s.input, !editable && {color: C.muted}]}
        />
        {right}
      </View>
    </View>
  );
}

export default function RefinePersonalTab({form, update, onVerifyEmail, verifying, verified}) {
  return (
    <View style={s.formCard}>
      <FieldInput label="FULL NAME" icon="account-outline" value={form.name} onChangeText={v => update('name', v)} />

      <View style={s.fieldBlock}>
        <Text style={s.fieldLabel}>EMAIL ADDRESS</Text>
        <View style={s.inputRow}>
          <Icon name="email-outline" size={20} color={C.purple} />
          <TextInput value={form.email} editable={false} style={[s.input, {color: C.muted}]} />
          {!verified ? (
            <Pressable onPress={onVerifyEmail} disabled={verifying} style={s.verifyBtn}>
              <Text style={s.verifyText}>{verifying ? '...' : 'Verify'}</Text>
            </Pressable>
          ) : (
            <Icon name="check-circle" size={20} color={C.green} />
          )}
        </View>
      </View>

      <FieldInput
        label="PRIMARY CONTACT"
        icon="phone-outline"
        value={form.mobile}
        editable={false}
        keyboardType="phone-pad"
      />

      <FieldInput
        label="ALTERNATIVE CONTACT"
        icon="phone-plus-outline"
        value={form.alternative_mobile}
        onChangeText={v => update('alternative_mobile', v)}
        keyboardType="phone-pad"
      />
    </View>
  );
}

export function RefineLocationTab({
  form,
  update,
  countries,
  timezones,
  onOpenCountry,
  onOpenTimezone,
  countryLabelText,
  timezoneLabelText,
}) {
  return (
    <View style={s.formCard}>
      <View style={s.fieldBlock}>
        <Text style={s.fieldLabel}>ORIGIN COUNTRY</Text>
        <Pressable onPress={onOpenCountry} style={s.inputRow}>
          <Icon name="earth" size={20} color={C.purple} />
          <Text style={[s.selectText, !countryLabelText && s.selectPlaceholder]}>
            {countryLabelText || 'Select country'}
          </Text>
          <Icon name="chevron-down" size={22} color={C.muted} />
        </Pressable>
      </View>

      <View style={s.fieldBlock}>
        <Text style={s.fieldLabel}>PREFERRED TIMEZONE</Text>
        <Pressable onPress={onOpenTimezone} style={s.inputRow} disabled={!timezones.length}>
          <Icon name="clock-outline" size={20} color={C.purple} />
          <Text style={[s.selectText, !timezoneLabelText && s.selectPlaceholder]}>
            {timezoneLabelText || 'Select timezone'}
          </Text>
          <Icon name="chevron-down" size={22} color={C.muted} />
        </Pressable>
      </View>

      <FieldInput
        label="CURRENT CITY"
        icon="map-marker-outline"
        value={form.city}
        onChangeText={v => update('city', v)}
        keyboardType="default"
      />
    </View>
  );
}

const GENDERS = [
  {value: 'male', label: 'Male'},
  {value: 'female', label: 'Female'},
  {value: 'other', label: 'Other'},
];

export function RefineHealthTab({form, update, onOpenGender, genderLabel}) {
  return (
    <View style={s.formCard}>
      <View style={s.grid}>
        <View style={s.gridItem}>
          <View style={s.fieldBlock}>
            <Text style={s.fieldLabel}>CURRENT AGE</Text>
            <View style={s.inputRow}>
              <Icon name="heart-pulse" size={20} color={C.purple} />
              <TextInput
                value={form.age}
                onChangeText={v => update('age', v)}
                keyboardType="number-pad"
                placeholderTextColor={C.muted}
                style={s.input}
              />
            </View>
          </View>
        </View>

        <View style={s.gridItem}>
          <View style={s.fieldBlock}>
            <Text style={s.fieldLabel}>GENDER</Text>
            <Pressable onPress={onOpenGender} style={s.inputRow}>
              <Icon name="gender-male-female" size={20} color={C.purple} />
              <Text style={[s.selectText, !genderLabel && s.selectPlaceholder]}>
                {genderLabel || 'Select gender'}
              </Text>
              <Icon name="chevron-down" size={20} color={C.muted} />
            </Pressable>
          </View>
        </View>

        <View style={s.gridItem}>
          <View style={s.fieldBlock}>
            <Text style={s.fieldLabel}>HEIGHT (CM)</Text>
            <View style={s.inputRow}>
              <Icon name="ruler" size={20} color={C.purple} />
              <TextInput
                value={form.height}
                onChangeText={v => update('height', v)}
                keyboardType="decimal-pad"
                placeholderTextColor={C.muted}
                style={s.input}
              />
            </View>
          </View>
        </View>

        <View style={s.gridItem}>
          <View style={s.fieldBlock}>
            <Text style={s.fieldLabel}>WEIGHT (KG)</Text>
            <View style={s.inputRow}>
              <Icon name="weight-kilogram" size={20} color={C.purple} />
              <TextInput
                value={form.weight}
                onChangeText={v => update('weight', v)}
                keyboardType="decimal-pad"
                placeholderTextColor={C.muted}
                style={s.input}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

export {GENDERS};
