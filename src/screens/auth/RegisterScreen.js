// src/screens/auth/RegisterScreen.js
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
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const DEFAULT_COURSES = [
  { id: 1, name: 'Electrical Installation & Renewable Energy' },
  { id: 2, name: 'Automotive Technology & Heavy Machinery' },
  { id: 3, name: 'Plumbing & Pipefitting Technology' },
  { id: 4, name: 'Welding & Metal Fabrication' },
  { id: 5, name: 'Building & Civil Construction' },
  { id: 6, name: 'Culinary Arts & Hospitality Management' },
  { id: 7, name: 'Fashion Design & Garment Construction' },
  { id: 8, name: 'Information & Network Technology' },
  { id: 9, name: 'Cosmetology, Hairdressing & Beauty Therapy' },
  { id: 10, name: 'Carpentry & Joinery' },
];

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [role, setRole] = useState('student'); // 'student' or 'alumni'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [course, setCourse] = useState(DEFAULT_COURSES[0].name);
  const [courses, setCourses] = useState(DEFAULT_COURSES);
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [gradYear, setGradYear] = useState('');
  const [currentLevel, setCurrentLevel] = useState('Year 1 - National Certificate');
  const [whatsapp, setWhatsapp] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCoursePicker, setShowCoursePicker] = useState(false);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const res = await api.getCourses();
      if (res && res.success && res.courses && res.courses.length > 0) {
        setCourses(res.courses);
        setCourse(res.courses[0].name);
      }
    } catch (err) {
      console.warn('Load courses fallback used:', err);
    }
  };

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim() || !course.trim()) {
      Alert.alert('Missing Required Fields', 'Please complete Name, Email, Password, and select your Vocational Course.');
      return;
    }

    setIsSubmitting(true);
    const payload = {
      name: name.trim(),
      email: email.trim(),
      password: password.trim(),
      role,
      course,
      company: role === 'alumni' ? company.trim() : null,
      job_title: role === 'alumni' ? jobTitle.trim() : null,
      grad_year: role === 'alumni' ? gradYear.trim() : null,
      current_level: role === 'student' ? currentLevel : null,
      whatsapp: whatsapp.trim(),
      phone: whatsapp.trim(),
      bio: bio.trim(),
      skills: skills.trim(),
    };

    const res = await register(payload);
    setIsSubmitting(false);

    if (res.success) {
      Alert.alert('Success!', `Welcome to the portal, ${res.user.name}!`);
    } else {
      Alert.alert('Registration Error', res.error || 'Failed to create account.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Account</Text>
        </View>

        {/* Role Toggle */}
        <View style={styles.roleContainer}>
          <TouchableOpacity
            style={[styles.roleBtn, role === 'student' && styles.roleBtnActiveStudent]}
            onPress={() => setRole('student')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="school-outline"
              size={18}
              color={role === 'student' ? '#1E40AF' : COLORS.textSecondary}
            />
            <Text style={[styles.roleText, role === 'student' && styles.roleTextActiveStudent]}>
              Current Student
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleBtn, role === 'alumni' && styles.roleBtnActiveAlumni]}
            onPress={() => setRole('alumni')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="ribbon-outline"
              size={18}
              color={role === 'alumni' ? '#92400E' : COLORS.textSecondary}
            />
            <Text style={[styles.roleText, role === 'alumni' && styles.roleTextActiveAlumni]}>
              Alumni Graduate
            </Text>
          </TouchableOpacity>
        </View>

        {/* Form Fields */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Basic Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Brian Ochieng"
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. brian.o@vocational.portal"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password *</Text>
            <TextInput
              style={styles.input}
              placeholder="At least 6 characters"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          {/* Vocational Course Picker */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Vocational Course *</Text>
            <TouchableOpacity
              style={styles.pickerTrigger}
              onPress={() => setShowCoursePicker(!showCoursePicker)}
              activeOpacity={0.8}
            >
              <Ionicons name="book-outline" size={17} color={COLORS.accent} style={{ marginRight: 8 }} />
              <Text style={styles.pickerText} numberOfLines={1}>
                {course || 'Select your Course'}
              </Text>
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

          {/* Role-Specific Fields */}
          <Text style={[styles.sectionTitle, { marginTop: 16 }]}>
            {role === 'alumni' ? 'Alumni & Employment Details' : 'Academic Status'}
          </Text>

          {role === 'alumni' ? (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Current Company / Workshop</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. VoltCraft Power Solutions"
                  value={company}
                  onChangeText={setCompany}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Job Title / Specialization</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Master Solar Technician"
                  value={jobTitle}
                  onChangeText={setJobTitle}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Graduation Year</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 2021"
                  value={gradYear}
                  onChangeText={setGradYear}
                  keyboardType="numeric"
                />
              </View>
            </>
          ) : (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Current Level of Study</Text>
              <View style={styles.levelRow}>
                {['Year 1 - Certificate', 'Year 2 - Advanced', 'Final Year Diploma'].map((lvl) => (
                  <TouchableOpacity
                    key={lvl}
                    style={[styles.levelChip, currentLevel === lvl && styles.levelChipActive]}
                    onPress={() => setCurrentLevel(lvl)}
                  >
                    <Text style={[styles.levelChipText, currentLevel === lvl && styles.levelChipTextActive]}>
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Contact & Skills */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>WhatsApp Number (for Direct Mentorship Links)</Text>
            <View style={styles.phoneWrap}>
              <Ionicons name="logo-whatsapp" size={18} color={COLORS.whatsapp} style={{ marginRight: 8 }} />
              <TextInput
                style={styles.textInputFlex}
                placeholder="e.g. +256701234567"
                value={whatsapp}
                onChangeText={setWhatsapp}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Key Practical Skills</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Conduit bending, Inverter sizing, Single-phase wiring"
              value={skills}
              onChangeText={setSkills}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bio / Career Objective</Text>
            <TextInput
              style={[styles.input, { height: 75, textAlignVertical: 'top' }]}
              placeholder="Share a few words about your vocational journey or learning goals..."
              value={bio}
              onChangeText={setBio}
              multiline
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleRegister}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.submitBtnText}>Complete Registration</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footerWrap}>
          <Text style={styles.footerText}>Already registered?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Sign In Here</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.footerWrap, { marginTop: 8 }]}>
          <Text style={styles.footerText}>Forgot your account password?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={styles.loginLink}>Reset Password</Text>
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
  scroll: {
    padding: 20,
    paddingTop: 36,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backBtn: {
    padding: 8,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  roleContainer: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  roleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 10,
    gap: 6,
  },
  roleBtnActiveStudent: {
    backgroundColor: '#DBEAFE',
    ...SHADOWS.card,
  },
  roleBtnActiveAlumni: {
    backgroundColor: '#FEF3C7',
    ...SHADOWS.card,
  },
  roleText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  roleTextActiveStudent: {
    color: '#1E40AF',
    fontWeight: '700',
  },
  roleTextActiveAlumni: {
    color: '#92400E',
    fontWeight: '700',
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
    ...SHADOWS.card,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 14,
    letterSpacing: 0.3,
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
    maxHeight: 200,
    overflow: 'hidden',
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
  levelRow: {
    gap: 8,
  },
  levelChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  levelChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#93C5FD',
  },
  levelChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  levelChipTextActive: {
    color: '#1D4ED8',
    fontWeight: '700',
  },
  phoneWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#F8FAFC',
  },
  textInputFlex: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  footerWrap: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  footerText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  loginLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.accent,
  },
});
