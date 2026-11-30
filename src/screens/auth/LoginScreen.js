// src/screens/auth/LoginScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import CourseBadge from '../../components/CourseBadge';

export default function LoginScreen({ navigation }) {
  const { login, loginAsDemoUser, demoUsers } = useAuth();
  const [activeTab, setActiveTab] = useState('manual'); // 'manual' or 'demo'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleManualLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter both your email address and password.');
      return;
    }
    setIsSubmitting(true);
    const result = await login(email.trim(), password.trim());
    setIsSubmitting(false);
    if (!result.success) {
      Alert.alert('Login Failed', result.error || 'Please check your credentials.');
    }
  };

  const alumniDemo = demoUsers.filter((u) => u.role === 'alumni');
  const studentDemo = demoUsers.filter((u) => u.role === 'student');

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Branding Header */}
        <View style={styles.brandHeader}>
          <View style={styles.logoBadge}>
            <Ionicons name="school" size={32} color={COLORS.accent} />
          </View>
          <Text style={styles.schoolName}>APEX VOCATIONAL INSTITUTE</Text>
          <Text style={styles.appTitle}>Alumni Network Portal</Text>
          <Text style={styles.tagline}>
            Bridging vocational graduates and current trainees through mentorship & industry opportunities
          </Text>
        </View>

        {/* Auth Mode Tabs: Realistic Login First */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'manual' && styles.tabBtnActive]}
            onPress={() => setActiveTab('manual')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="key-outline"
              size={16}
              color={activeTab === 'manual' ? COLORS.primary : COLORS.textSecondary}
            />
            <Text style={[styles.tabText, activeTab === 'manual' && styles.tabTextActive]}>
              Account Sign In
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'demo' && styles.tabBtnActive]}
            onPress={() => setActiveTab('demo')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="flash-outline"
              size={16}
              color={activeTab === 'demo' ? COLORS.primary : COLORS.textSecondary}
            />
            <Text style={[styles.tabText, activeTab === 'demo' && styles.tabTextActive]}>
              Sample Profiles
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sample profiles for exploring each portal */}
        {activeTab === 'demo' && (
          <View style={styles.demoSection}>
            <View style={styles.demoInfoBox}>
              <Ionicons name="information-circle-outline" size={18} color={COLORS.secondary} />
              <Text style={styles.demoInfoText}>
                Explore the <Text style={{ fontWeight: '700' }}>Alumni Portal</Text> and <Text style={{ fontWeight: '700' }}>Student Portal</Text> with a sample profile.
              </Text>
            </View>

            {/* Alumni Portals */}
            <Text style={styles.demoCategoryHeader}>
              <Ionicons name="ribbon-outline" size={14} color={COLORS.accent} /> ALUMNI GRADUATES (Mentors & Posters)
            </Text>
            {alumniDemo.map((u) => (
              <TouchableOpacity
                key={u.id}
                style={styles.demoCard}
                onPress={() => loginAsDemoUser(u)}
                activeOpacity={0.8}
              >
                <Image source={{ uri: u.avatar }} style={styles.demoAvatar} />
                <View style={styles.demoInfo}>
                  <View style={styles.demoNameRow}>
                    <Text style={styles.demoName}>{u.name}</Text>
                    <View style={styles.alumniTag}>
                      <Text style={styles.alumniTagText}>Alumni</Text>
                    </View>
                  </View>
                  <Text style={styles.demoJob}>{u.job_title} • {u.company}</Text>
                  <CourseBadge course={u.course} size="small" style={{ marginTop: 3 }} />
                </View>
                <View style={styles.arrowBox}>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.accent} />
                </View>
              </TouchableOpacity>
            ))}

            {/* Student Portals */}
            <Text style={[styles.demoCategoryHeader, { marginTop: 18 }]}>
              <Ionicons name="school-outline" size={14} color={COLORS.secondary} /> CURRENT STUDENTS (Mentees & Trainees)
            </Text>
            {studentDemo.map((u) => (
              <TouchableOpacity
                key={u.id}
                style={styles.demoCard}
                onPress={() => loginAsDemoUser(u)}
                activeOpacity={0.8}
              >
                <Image source={{ uri: u.avatar }} style={styles.demoAvatar} />
                <View style={styles.demoInfo}>
                  <View style={styles.demoNameRow}>
                    <Text style={styles.demoName}>{u.name}</Text>
                    <View style={styles.studentTag}>
                      <Text style={styles.studentTagText}>Student</Text>
                    </View>
                  </View>
                  <Text style={styles.demoJob}>{u.current_level}</Text>
                  <CourseBadge course={u.course} size="small" style={{ marginTop: 3 }} />
                </View>
                <View style={[styles.arrowBox, { backgroundColor: '#EFF6FF' }]}>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.secondary} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Account sign in */}
        {activeTab === 'manual' && (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Sign In to Your Account</Text>
            <Text style={styles.formSubtitle}>Use the email and password associated with your account.</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Institutional Email</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="mail-outline" size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. marcus.vance@alumni.portal"
                  placeholderTextColor={COLORS.textTertiary}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter password"
                  placeholderTextColor={COLORS.textTertiary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={COLORS.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Forgot Password Action */}
            <View style={styles.forgotPasswordRow}>
              <TouchableOpacity
                onPress={() => navigation.navigate('ForgotPassword')}
                style={styles.forgotPasswordBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="help-circle-outline" size={15} color={COLORS.primary} style={{ marginRight: 4 }} />
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            {/* Primary Sign In Button */}
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleManualLogin}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Text style={styles.submitBtnText}>Sign In to Portal</Text>
                  <Ionicons name="log-in-outline" size={18} color="#FFFFFF" />
                </>
              )}
            </TouchableOpacity>

            {/* Direct Register Option in Login Form */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.registerActionBtn}
              onPress={() => navigation.navigate('Register')}
              activeOpacity={0.8}
            >
              <Ionicons name="person-add-outline" size={17} color={COLORS.primary} style={{ marginRight: 8 }} />
              <Text style={styles.registerActionText}>Create Account / Register</Text>
            </TouchableOpacity>

          </View>
        )}

        {/* Footer Navigation to Registration */}
        <View style={styles.footerWrap}>
          <Text style={styles.footerText}>New to Apex Vocational Portal?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLink}>Register as Student or Alumni</Text>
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
  scrollContent: {
    padding: 20,
    paddingTop: 48,
    paddingBottom: 40,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    ...SHADOWS.card,
  },
  schoolName: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.accent,
    textTransform: 'uppercase',
  },
  appTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  tagline: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 4,
    marginBottom: 20,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 8,
    gap: 6,
  },
  tabBtnActive: {
    backgroundColor: COLORS.surface,
    ...SHADOWS.card,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  demoSection: {
    marginBottom: 16,
  },
  demoInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    padding: 12,
    borderRadius: 10,
    gap: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  demoInfoText: {
    flex: 1,
    fontSize: 12,
    color: '#1E40AF',
    lineHeight: 17,
  },
  demoCategoryHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  demoAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  demoInfo: {
    flex: 1,
  },
  demoNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  demoName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  alumniTag: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  alumniTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400E',
  },
  studentTag: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  studentTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1E40AF',
  },
  demoJob: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  arrowBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFBEB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  formCard: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
    ...SHADOWS.card,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  formSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  eyeBtn: {
    padding: 6,
  },
  forgotPasswordRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 12,
    marginTop: -4,
  },
  forgotPasswordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  forgotPasswordText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 8,
    gap: 8,
    marginTop: 4,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 14,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    fontSize: 12,
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  registerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1.2,
    borderColor: '#BFDBFE',
    paddingVertical: 12,
    borderRadius: 8,
  },
  registerActionText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  footerWrap: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  footerText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  registerLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.accent,
  },
});
