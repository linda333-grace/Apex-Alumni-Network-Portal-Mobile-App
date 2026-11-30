// src/screens/alumni/CreateMentorshipScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const FORMAT_OPTIONS = [
  'Hybrid (Site Visits + Remote 1-on-1)',
  'Weekend Practical Workshop Shadowing',
  'Remote 1-on-1 Technical Coaching',
  'Bi-weekly Lab Diagnostics & Q&A',
];

const DURATION_OPTIONS = ['4 Weeks', '6 Weeks', '8 Weeks', '12 Weeks'];

export default function CreateMentorshipScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState(user?.course || '');
  const [courses, setCourses] = useState([]);
  const [description, setDescription] = useState('');
  const [format, setFormat] = useState(FORMAT_OPTIONS[0]);
  const [duration, setDuration] = useState(DURATION_OPTIONS[1]); // 6 Weeks
  const [maxSlots, setMaxSlots] = useState('3');
  const [topics, setTopics] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCoursePicker, setShowCoursePicker] = useState(false);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const res = await api.getCourses();
      if (res && res.success && res.courses) {
        setCourses(res.courses);
        if (!course && res.courses.length > 0) {
          setCourse(res.courses[0].name);
        }
      }
    } catch (err) {
      console.warn('Load courses error:', err);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !course) {
      Alert.alert('Missing Fields', 'Please complete the program title, description, and course.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.createMentorshipProgram({
        mentor_id: user.id,
        title: title.trim(),
        course,
        description: description.trim(),
        format,
        duration,
        max_slots: parseInt(maxSlots, 10) || 3,
        topics: topics.trim(),
      });

      setIsSubmitting(false);
      if (res && res.success) {
        Alert.alert('Program Created!', 'Your mentorship program is now live for vocational students to apply.');
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate('AlumniDashboard');
        }
      } else {
        Alert.alert('Error', res?.error || 'Failed to create program.');
      }
    } catch (err) {
      setIsSubmitting(false);
      Alert.alert('Error', err.message || 'An error occurred.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <View style={[styles.header, { paddingTop: Math.max(insets?.top || 0, 16) + 4 }]}>
        <TouchableOpacity
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('AlumniDashboard');
            }
          }}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Offer Mentorship Program</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.tipBox}>
            <Ionicons name="people-outline" size={18} color="#2563EB" style={{ marginTop: 1, marginRight: 8 }} />
            <Text style={styles.tipText}>
              Guide the next cohort of vocational trainees. Current students can apply directly through the portal or connect via WhatsApp and in-app DM.
            </Text>
          </View>

          {/* Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Program Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Masterclass in Solar PV Inverter Commissioning"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Vocational Course */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Target Vocational Course *</Text>
            <TouchableOpacity
              style={styles.pickerTrigger}
              onPress={() => setShowCoursePicker(!showCoursePicker)}
              activeOpacity={0.8}
            >
              <Ionicons name="book-outline" size={16} color={COLORS.accent} style={{ marginRight: 8 }} />
              <Text style={styles.pickerText} numberOfLines={1}>{course || 'Select Course'}</Text>
              <Ionicons name={showCoursePicker ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>

            {showCoursePicker && (
              <View style={styles.dropdownList}>
                {courses.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.dropdownItem, course === c.name && styles.dropdownItemActive]}
                    onPress={() => {
                      setCourse(c.name);
                      setShowCoursePicker(false);
                    }}
                  >
                    <Text style={[styles.dropdownItemText, course === c.name && styles.dropdownItemTextActive]}>
                      {c.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Program Format */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Format</Text>
            {FORMAT_OPTIONS.map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.radioItem, format === f && styles.radioItemActive]}
                onPress={() => setFormat(f)}
              >
                <Ionicons
                  name={format === f ? 'radio-button-on' : 'radio-button-off'}
                  size={18}
                  color={format === f ? COLORS.accent : COLORS.border}
                  style={{ marginRight: 8 }}
                />
                <Text style={[styles.radioText, format === f && styles.radioTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Duration & Max Slots */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Duration</Text>
              <View style={styles.durationRow}>
                {DURATION_OPTIONS.map((d) => (
                  <TouchableOpacity
                    key={d}
                    style={[styles.durChip, duration === d && styles.durChipActive]}
                    onPress={() => setDuration(d)}
                  >
                    <Text style={[styles.durChipText, duration === d && styles.durChipTextActive]}>{d}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={[styles.inputGroup, { width: 100 }]}>
              <Text style={styles.label}>Max Mentees</Text>
              <TextInput
                style={styles.input}
                placeholder="3"
                value={maxSlots}
                onChangeText={setMaxSlots}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Program Description *</Text>
            <TextInput
              style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
              placeholder="What hands-on experiences will mentees gain? What expectations do you have for trainees?"
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </View>

          {/* Syllabus / Topics */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Syllabus & Focus Areas (Optional)</Text>
            <TextInput
              style={[styles.input, { height: 75, textAlignVertical: 'top' }]}
              placeholder="e.g. Week 1: Site sizing. Week 2: Battery chemistry. Week 3: Earthing. Week 4: Portfolio prep..."
              value={topics}
              onChangeText={setTopics}
              multiline
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSubmit}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons name="ribbon-outline" size={18} color="#FFFFFF" />
                <Text style={styles.submitBtnText}>Launch Mentorship Program</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: 6,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  scroll: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: '#1E40AF',
    lineHeight: 18,
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: '#F8FAFC',
  },
  pickerTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: '#F8FAFC',
  },
  pickerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    marginTop: 6,
    maxHeight: 180,
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownItemActive: {
    backgroundColor: '#FFFBEB',
  },
  dropdownItemText: {
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  dropdownItemTextActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    marginBottom: 6,
    backgroundColor: '#F8FAFC',
  },
  radioItemActive: {
    borderColor: COLORS.accent,
    backgroundColor: '#FFFBEB',
  },
  radioText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  radioTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
  },
  durationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  durChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
  },
  durChipActive: {
    backgroundColor: '#DBEAFE',
    borderWidth: 1,
    borderColor: '#93C5FD',
  },
  durChipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  durChipTextActive: {
    color: '#1D4ED8',
    fontWeight: '700',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 8,
    gap: 8,
    marginTop: 10,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
