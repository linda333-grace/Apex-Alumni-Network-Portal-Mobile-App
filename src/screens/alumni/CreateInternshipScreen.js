// src/screens/alumni/CreateInternshipScreen.js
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

const INTERNSHIP_TYPES = [
  { id: 'attachment', label: 'Industrial Attachment' },
  { id: 'apprenticeship', label: 'Apprenticeship' },
  { id: 'full_time', label: 'Full-Time Entry Level' },
  { id: 'part_time', label: 'Part-Time Trainee' },
];

export default function CreateInternshipScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [companyName, setCompanyName] = useState(user?.company || '');
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState(user?.course || '');
  const [courses, setCourses] = useState([]);
  const [internshipType, setInternshipType] = useState('attachment');
  const [location, setLocation] = useState('Industrial Area / Workshop (On-Site)');
  const [stipend, setStipend] = useState('UGX 450,000 / month + Transport');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [appContact, setAppContact] = useState(user?.email || '');
  const [deadline, setDeadline] = useState('');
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
    if (!companyName.trim() || !title.trim() || !course || !description.trim()) {
      Alert.alert('Missing Fields', 'Please provide Company Name, Position Title, Course, and Job Description.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.createInternship({
        poster_id: user.id,
        company_name: companyName.trim(),
        title: title.trim(),
        course,
        internship_type: internshipType,
        location: location.trim(),
        stipend: stipend.trim(),
        description: description.trim(),
        requirements: requirements.trim(),
        application_email_or_link: appContact.trim() || user.email,
        deadline: deadline.trim() || null,
      });

      setIsSubmitting(false);
      if (res && res.success) {
        Alert.alert('Internship Published!', 'Your internship posting is now active and accepting student applications.');
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate('AlumniDashboard');
        }
      } else {
        Alert.alert('Error', res?.error || 'Failed to post internship.');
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
        <Text style={styles.headerTitle}>Post Internship Opportunity</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.tipBox}>
            <Ionicons name="briefcase-outline" size={18} color="#059669" style={{ marginTop: 1, marginRight: 8 }} />
            <Text style={styles.tipText}>
              Help institute students fulfill mandatory industrial attachment requirements or transition into full-time apprenticeships.
            </Text>
          </View>

          {/* Company Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Company / Workshop Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. VoltCraft Power Solutions"
              value={companyName}
              onChangeText={setCompanyName}
            />
          </View>

          {/* Position Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Position Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Junior Solar Installation Technician (Attachment)"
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

          {/* Type Selector */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Opportunity Type</Text>
            <View style={styles.typeGrid}>
              {INTERNSHIP_TYPES.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.typeChip, internshipType === t.id && styles.typeChipActive]}
                  onPress={() => setInternshipType(t.id)}
                >
                  <Text style={[styles.typeChipText, internshipType === t.id && styles.typeChipTextActive]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Location & Stipend */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Location / Site</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Industrial Area, Bay 4 (On-Site)"
              value={location}
              onChangeText={setLocation}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Stipend / Allowance</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. UGX 450,000 / month + Transport"
              value={stipend}
              onChangeText={setStipend}
            />
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Role Description & Duties *</Text>
            <TextInput
              style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
              placeholder="Detail what the student will be doing day-to-day on site..."
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </View>

          {/* Requirements */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Requirements for Trainees</Text>
            <TextInput
              style={[styles.input, { height: 75, textAlignVertical: 'top' }]}
              placeholder="e.g. PPE required, basic multimeter knowledge, Year 2 certificate student..."
              value={requirements}
              onChangeText={setRequirements}
              multiline
            />
          </View>

          {/* Application Email/Link & Deadline */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Contact Email / Link</Text>
              <TextInput
                style={styles.input}
                placeholder="recruitment@company.com"
                value={appContact}
                onChangeText={setAppContact}
                autoCapitalize="none"
              />
            </View>
            <View style={[styles.inputGroup, { width: 120 }]}>
              <Text style={styles.label}>Deadline</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                value={deadline}
                onChangeText={setDeadline}
              />
            </View>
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
                <Ionicons name="business-outline" size={18} color="#FFFFFF" />
                <Text style={styles.submitBtnText}>Post Internship Opportunity</Text>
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
    backgroundColor: '#D1FAE5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: '#065F46',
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
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
  },
  typeChipActive: {
    backgroundColor: '#D1FAE5',
    borderWidth: 1,
    borderColor: '#34D399',
  },
  typeChipText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  typeChipTextActive: {
    color: '#065F46',
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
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
