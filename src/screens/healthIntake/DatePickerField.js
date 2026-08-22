import React, {useMemo, useState} from 'react';
import {Modal, Platform, Pressable, Text, View} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const C = {
  field: '#342653',
  line: '#38255E',
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  bg: '#0B0624',
};

function parseDate(value) {
  if (!value) return new Date(2000, 0, 1);
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? new Date(2000, 0, 1) : date;
}

function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplay(value) {
  if (!value) return '';
  const date = parseDate(value);
  return date.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'});
}

export default function DatePickerField({value, onChange, placeholder = 'Select date of birth'}) {
  const [open, setOpen] = useState(false);
  const [tempDate, setTempDate] = useState(() => parseDate(value));

  const display = useMemo(() => formatDisplay(value), [value]);

  const openPicker = () => {
    setTempDate(parseDate(value));
    setOpen(true);
  };

  const confirmIOS = () => {
    onChange(formatDate(tempDate));
    setOpen(false);
  };

  const onAndroidChange = (event, selected) => {
    setOpen(false);
    if (event.type === 'dismissed') return;
    if (selected) onChange(formatDate(selected));
  };

  return (
    <>
      <Pressable onPress={openPicker} style={s.input} accessibilityRole="button" accessibilityLabel="Select date of birth">
        <Icon name="calendar-outline" size={20} color={C.muted} />
        <Text style={[s.inputText, !display && s.placeholder]}>{display || placeholder}</Text>
        <Icon name="chevron-down" size={20} color={C.muted} />
      </Pressable>

      {Platform.OS === 'ios' ? (
        <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
          <Pressable style={s.overlay} onPress={() => setOpen(false)} />
          <View style={s.sheet}>
            <View style={s.sheetHead}>
              <Pressable onPress={() => setOpen(false)}>
                <Text style={s.cancel}>Cancel</Text>
              </Pressable>
              <Text style={s.sheetTitle}>Date of Birth</Text>
              <Pressable onPress={confirmIOS}>
                <Text style={s.done}>Done</Text>
              </Pressable>
            </View>
            <DateTimePicker
              value={tempDate}
              mode="date"
              display="spinner"
              maximumDate={new Date()}
              minimumDate={new Date(1920, 0, 1)}
              onChange={(_, selected) => selected && setTempDate(selected)}
              themeVariant="dark"
              textColor={C.text}
            />
          </View>
        </Modal>
      ) : open ? (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          maximumDate={new Date()}
          minimumDate={new Date(1920, 0, 1)}
          onChange={onAndroidChange}
        />
      ) : null}
    </>
  );
}

const s = {
  input: {
    backgroundColor: C.field,
    borderRadius: 14,
    borderColor: C.line,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputText: {color: C.text, fontSize: 16, flex: 1},
  placeholder: {color: C.muted},
  overlay: {flex: 1, backgroundColor: 'rgba(0,0,0,0.45)'},
  sheet: {backgroundColor: '#211542', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 24},
  sheetHead: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, borderBottomColor: C.line, borderBottomWidth: 1},
  sheetTitle: {color: C.text, fontSize: 16, fontWeight: '600'},
  cancel: {color: C.muted, fontSize: 16},
  done: {color: C.purple, fontSize: 16, fontWeight: '700'},
};
