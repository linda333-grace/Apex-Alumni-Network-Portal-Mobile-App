// src/screens/auth/ForgotPasswordScreen.js
import React, { useState } from 'react';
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

export default function ForgotPasswordScreen({ navigation }) {
  const { forgotPassword, resetPassword } = useAuth();

  const [step, setStep] = useState(1); // 1 = Request Code, 2 = Enter Code & Reset, 3 = Success
  const [email, setEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestCode = async () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Please enter your registered institutional email address.');
      return;
    }

    setIsSubmitting(true);
    const res = await forgotPassword(email.trim());
    setIsSubmitting(false);

    if (res && res.success) {
      if (res.reset_code) {
        setResetCode(res.reset_code);
      }
      setStep(2);
      Alert.alert(
        'Verification Code Sent',
        res.reset_code
          ? `A 6-digit verification code has been generated: ${res.reset_code}\n\n(It has also been pre-filled for rapid testing)`
          : 'Please check your email and notifications for the 6-digit reset code.'
      );
    } else {
      Alert.alert('Reset Request Failed', res?.error || 'Could not verify account.');
    }
  };

  const handleResetPassword = async () => {
    if (!resetCode.trim()) {
      Alert.alert('Code Required', 'Please enter the 6-digit verification code.');
      return;
    }

    if (!newPassword.trim()) {
      Alert.alert('Password Required', 'Please enter your new password.');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Password Too Short', 'Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Passwords Do Not Match', 'Please ensure both password fields match exactly.');
      return;
    }

    setIsSubmitting(true);
    const res = await resetPassword(email.trim(), resetCode.trim(), newPassword.trim());
    setIsSubmitting(false);

    if (res && res.success) {
      setStep(3);
    } else {
      Alert.alert('Reset Failed', res?.error || 'Failed to update password.');
    }
  };

  const quickFillEmail = (val) => {
    setEmail(val);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Navigation Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              if (step === 2) {
                setStep(1);
              } else {
                navigation.goBack();
              }
            }}
            style={styles.backBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Password Recovery</Text>
        </View>

        {/* Brand Icon Header */}
        <View style={styles.brandBadge}>
          <View style={styles.iconCircle}>
            <Ionicons
              name={step === 3 ? 'shield-checkmark' : 'key'}
              size={30}
              color={step === 3 ? '#059669' : COLORS.primary}
            />
          </View>
          <Text style={styles.screenHeading}>
            {step === 1 && 'Forgot Your Password?'}
            {step === 2 && 'Set New Password'}
            {step === 3 && 'Password Reset Complete'}
          </Text>
          <Text style={styles.screenSubtitle}>
            {step === 1 &&
              'Enter your institutional portal email to receive a secure password recovery code.'}
            {step === 2 &&
              `Enter the verification code sent to ${email} and choose your new password.`}
            {step === 3 &&
              'Your password has been securely updated. You can now access your account with the new credentials.'}
          </Text>
        </View>

        {/* STEP 1: Email Form */}
        {step === 1 && (
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Institutional Email</Text>
              <View style={styles.inputWrap}>
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. marcus.vance@alumni.portal"
                  placeholderTextColor={COLORS.textTertiary}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            {/* Quick Fill Testing Chips */}
            <View style={styles.quickFillWrap}>
              <Text style={styles.quickFillTitle}>Quick Fill Seed Accounts:</Text>
              <View style={styles.chipsRow}>
                <TouchableOpacity
                  style={styles.chip}
                  onPress={() => quickFillEmail('marcus.vance@alumni.portal')}
                >
                  <Ionicons name="person-outline" size={13} color={COLORS.primary} />
                  <Text style={styles.chipText}>Marcus (Alumni)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.chip}
                  onPress={() => quickFillEmail('amina.diallo@student.portal')}
                >
                  <Ionicons name="school-outline" size={13} color={COLORS.secondary} />
                  <Text style={styles.chipText}>Amina (Student)</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleRequestCode}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Text style={styles.submitBtnText}>Request Verification Code</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 2: Code Verification & New Password */}
        {step === 2 && (
          <View style={styles.card}>
            {/* Verification Code */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>6-Digit Verification Code</Text>
              <View style={styles.inputWrap}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={18}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.input, { letterSpacing: 3, fontWeight: '700' }]}
                  placeholder="e.g. 739201"
                  placeholderTextColor={COLORS.textTertiary}
                  value={resetCode}
                  onChangeText={setResetCode}
                  keyboardType="number-pad"
                  maxLength={6}
                />
              </View>
            </View>

            {/* New Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>New Password (Min. 6 Characters)</Text>
              <View style={styles.inputWrap}>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter new password"
                  placeholderTextColor={COLORS.textTertiary}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={COLORS.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm New Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm New Password</Text>
              <View style={styles.inputWrap}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Re-enter new password"
                  placeholderTextColor={COLORS.textTertiary}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showPassword}
                />
              </View>
            </View>

            {/* Validation Checklist */}
            <View style={styles.checklist}>
              <View style={styles.checkItem}>
                <Ionicons
                  name={newPassword.length >= 6 ? 'checkmark-circle' : 'ellipse-outline'}
                  size={14}
                  color={newPassword.length >= 6 ? '#10B981' : COLORS.textTertiary}
                />
                <Text style={styles.checkText}>At least 6 characters</Text>
              </View>
              <View style={styles.checkItem}>
                <Ionicons
                  name={
                    newPassword && newPassword === confirmPassword
                      ? 'checkmark-circle'
                      : 'ellipse-outline'
                  }
                  size={14}
                  color={
                    newPassword && newPassword === confirmPassword
                      ? '#10B981'
                      : COLORS.textTertiary
                  }
                />
                <Text style={styles.checkText}>Passwords match</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleResetPassword}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Text style={styles.submitBtnText}>Update Password</Text>
                  <Ionicons name="checkmark-done" size={18} color="#FFFFFF" />
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resendBtn}
              onPress={handleRequestCode}
              disabled={isSubmitting}
            >
              <Text style={styles.resendText}>Didn't receive code? Resend Code</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 3: Success Screen */}
        {step === 3 && (
          <View style={styles.card}>
            <View style={styles.successBox}>
              <Ionicons name="checkmark-circle" size={54} color="#10B981" />
              <Text style={styles.successTitle}>Password Changed!</Text>
              <Text style={styles.successSub}>
                Your portal account password has been updated. You can now use your new password to sign in.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.8}
            >
              <Text style={styles.submitBtnText}>Proceed to Sign In</Text>
              <Ionicons name="log-in-outline" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}

        {/* Footer Navigation */}
        <View style={styles.footerWrap}>
          <Text style={styles.footerText}>Remember your password?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerLink}>Sign In</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.footerWrap, { marginTop: 8 }]}>
          <Text style={styles.footerText}>Don't have an account?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.footerLink}>Register New Trainee or Alumni</Text>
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
    paddingTop: 44,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backBtn: {
    padding: 8,
    marginRight: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    ...SHADOWS.card,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  brandBadge: {
    alignItems: 'center',
    marginVertical: 18,
    paddingHorizontal: 16,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    ...SHADOWS.card,
  },
  screenHeading: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  screenSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
    paddingHorizontal: 12,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    ...SHADOWS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  eyeBtn: {
    padding: 6,
  },
  quickFillWrap: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quickFillTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 5,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  checklist: {
    marginBottom: 18,
    gap: 6,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
    ...SHADOWS.card,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  resendBtn: {
    alignItems: 'center',
    marginTop: 14,
    paddingVertical: 6,
  },
  resendText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '600',
  },
  successBox: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 12,
  },
  successSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 19,
    paddingHorizontal: 16,
    marginBottom: 16,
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
  footerLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
