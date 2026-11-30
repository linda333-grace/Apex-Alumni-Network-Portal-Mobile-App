// src/screens/shared/ProfileScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Modal,
  Switch,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import HeaderBar from '../../components/HeaderBar';
import CourseBadge from '../../components/CourseBadge';
import QuickAccountSelector from '../../components/QuickAccountSelector';

export default function ProfileScreen({ navigation }) {
  const { user, isAlumni, logout, refreshUser, changePassword } = useAuth();
  const [switcherVisible, setSwitcherVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);

  // Edit fields
  const [bio, setBio] = useState(user?.bio || '');
  const [skills, setSkills] = useState(user?.skills || '');
  const [company, setCompany] = useState(user?.company || '');
  const [jobTitle, setJobTitle] = useState(user?.job_title || '');
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp || user?.phone || '');
  const [isAvailable, setIsAvailable] = useState(user?.is_available_for_mentorship === 1);
  const [isSaving, setIsSaving] = useState(false);

  // Password fields
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of the Apex Alumni Portal?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  const handleChangePassword = async () => {
    if (!currentPass.trim() || !newPass.trim()) {
      Alert.alert('Required', 'Please enter both your current password and your new password.');
      return;
    }
    if (newPass.length < 6) {
      Alert.alert('Too Short', 'New password must be at least 6 characters long.');
      return;
    }
    if (newPass !== confirmPass) {
      Alert.alert('Mismatch', 'New password and confirmation do not match.');
      return;
    }

    setIsChangingPass(true);
    const res = await changePassword(currentPass.trim(), newPass.trim());
    setIsChangingPass(false);

    if (res && res.success) {
      Alert.alert('Success', 'Your password has been changed successfully.');
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setPasswordModalVisible(false);
    } else {
      Alert.alert('Error', res?.error || 'Failed to update password.');
    }
  };

  const handleOpenEdit = () => {
    setBio(user?.bio || '');
    setSkills(user?.skills || '');
    setCompany(user?.company || '');
    setJobTitle(user?.job_title || '');
    setWhatsapp(user?.whatsapp || user?.phone || '');
    setIsAvailable(user?.is_available_for_mentorship === 1);
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const res = await api.updateProfile({
        user_id: user.id,
        bio,
        skills,
        company,
        job_title: jobTitle,
        whatsapp,
        phone: whatsapp,
        is_available_for_mentorship: isAvailable ? 1 : 0,
      });

      setIsSaving(false);
      if (res && res.success) {
        setEditModalVisible(false);
        refreshUser();
        Alert.alert('Updated', 'Profile saved successfully.');
      } else {
        Alert.alert('Error', res?.error || 'Could not update profile.');
      }
    } catch (err) {
      setIsSaving(false);
      Alert.alert('Error', err.message);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Vocational Profile"
        onOpenSwitcher={() => setSwitcherVisible(true)}
        navigation={navigation}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile Card Header */}
        <View style={styles.card}>
          <View style={styles.profileTop}>
            <Image
              source={{ uri: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400' }}
              style={styles.avatar}
            />
            <View style={styles.profileInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{user?.name}</Text>
                <View style={[styles.roleBadge, isAlumni ? styles.alumniBadge : styles.studentBadge]}>
                  <Text style={[styles.roleBadgeText, isAlumni ? styles.alumniText : styles.studentText]}>
                    {isAlumni ? 'Alumni' : 'Student'}
                  </Text>
                </View>
              </View>
              <Text style={styles.emailText}>{user?.email}</Text>
              <Text style={styles.instituteText}>
                {user?.institution || 'Apex Vocational Technical Institute'}
              </Text>
              <CourseBadge course={user?.course} style={{ marginTop: 6 }} />
            </View>
          </View>

          {/* Edit Profile Button */}
          <TouchableOpacity style={styles.editBtn} onPress={handleOpenEdit} activeOpacity={0.8}>
            <Ionicons name="create-outline" size={16} color={COLORS.primary} />
            <Text style={styles.editBtnText}>Edit Profile & WhatsApp</Text>
          </TouchableOpacity>
        </View>

        {/* Vocational Details Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Vocational Credentials</Text>

          {isAlumni ? (
            <>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Current Workplace</Text>
                <Text style={styles.detailValue}>{user?.company || 'Not Specified'}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Specialization / Role</Text>
                <Text style={styles.detailValue}>{user?.job_title || 'Vocational Specialist'}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Class / Graduation Year</Text>
                <Text style={styles.detailValue}>{user?.grad_year || 'Alumni'}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Mentorship Availability</Text>
                <View style={styles.availBadge}>
                  <View style={[styles.dot, { backgroundColor: user?.is_available_for_mentorship ? '#10B981' : '#94A3B8' }]} />
                  <Text style={styles.availText}>
                    {user?.is_available_for_mentorship ? 'Accepting Mentees' : 'Temporarily Unavailable'}
                  </Text>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Current Level</Text>
              <Text style={styles.detailValue}>{user?.current_level || 'Year 1 - Trainee'}</Text>
            </View>
          )}

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>WhatsApp Contact</Text>
            <View style={styles.contactRow}>
              <Ionicons name="logo-whatsapp" size={15} color={COLORS.whatsapp} style={{ marginRight: 4 }} />
              <Text style={styles.detailValue}>{user?.whatsapp || user?.phone || 'Not added'}</Text>
            </View>
          </View>
        </View>

        {/* Bio & Skills */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Skills & Competencies</Text>
          <Text style={styles.skillsText}>{user?.skills || 'No skills listed yet.'}</Text>

          <Text style={[styles.sectionTitle, { marginTop: 16 }]}>About / Bio</Text>
          <Text style={styles.bioText}>{user?.bio || 'No bio provided.'}</Text>
        </View>

        {/* Portal Actions */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Account & Security</Text>

          {/* Application Tracker Shortcut */}
          <TouchableOpacity
            style={styles.actionRow}
            onPress={() => navigation.navigate(isAlumni ? 'ManageApplications' : 'StudentApplications')}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isAlumni ? 'people-outline' : 'clipboard-outline'}
              size={20}
              color={isAlumni ? COLORS.accent : COLORS.secondary}
              style={{ marginRight: 10 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>
                {isAlumni ? 'Review applicants' : 'Track applications'}
              </Text>
              <Text style={styles.actionSub}>
                {isAlumni
                  ? 'Accept or decline student applicants'
                  : 'Check status of your mentorships & internships'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.actionRow}
            onPress={() => setSwitcherVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="swap-horizontal" size={20} color={COLORS.primary} style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Switch sample profile</Text>
              <Text style={styles.actionSub}>Explore another community profile</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.actionRow}
            onPress={() => setPasswordModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="key-outline" size={20} color={COLORS.primary} style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Change Password</Text>
              <Text style={styles.actionSub}>Update your account login password</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.actionRow}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out-outline" size={20} color="#DC2626" style={{ marginRight: 10 }} />
            <Text style={[styles.actionTitle, { color: '#DC2626' }]}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editModalVisible} transparent animationType="slide" onRequestClose={() => setEditModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile Information</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {isAlumni && (
                <>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Current Workplace / Company</Text>
                    <TextInput style={styles.modalInput} value={company} onChangeText={setCompany} />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Job Title / Specialization</Text>
                    <TextInput style={styles.modalInput} value={jobTitle} onChangeText={setJobTitle} />
                  </View>
                  <View style={styles.switchRow}>
                    <Text style={styles.inputLabel}>Available to Mentor Students</Text>
                    <Switch value={isAvailable} onValueChange={setIsAvailable} trackColor={{ true: COLORS.accent }} />
                  </View>
                </>
              )}

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>WhatsApp Number (for Direct Student/Alumni Link)</Text>
                <TextInput style={styles.modalInput} value={whatsapp} onChangeText={setWhatsapp} keyboardType="phone-pad" />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Practical Skills</Text>
                <TextInput style={styles.modalInput} value={skills} onChangeText={setSkills} />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Bio / Career Overview</Text>
                <TextInput style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]} value={bio} onChangeText={setBio} multiline />
              </View>
            </ScrollView>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile} disabled={isSaving}>
              {isSaving ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        visible={passwordModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPasswordModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Login Password</Text>
              <TouchableOpacity onPress={() => setPasswordModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={{ marginTop: 14 }}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Current Password</Text>
                <TextInput
                  style={styles.modalInput}
                  value={currentPass}
                  onChangeText={setCurrentPass}
                  secureTextEntry
                  placeholder="Enter current password"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>New Password (min 6 characters)</Text>
                <TextInput
                  style={styles.modalInput}
                  value={newPass}
                  onChangeText={setNewPass}
                  secureTextEntry
                  placeholder="Enter new password"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Confirm New Password</Text>
                <TextInput
                  style={styles.modalInput}
                  value={confirmPass}
                  onChangeText={setConfirmPass}
                  secureTextEntry
                  placeholder="Confirm new password"
                />
              </View>

              <TouchableOpacity
                style={[styles.saveBtn, { marginTop: 18 }]}
                onPress={handleChangePassword}
                disabled={isChangingPass}
                activeOpacity={0.8}
              >
                {isChangingPass ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.saveBtnText}>Update Password</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Account Switcher */}
      <QuickAccountSelector
        visible={switcherVisible}
        onClose={() => setSwitcherVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 14,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  roleBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  alumniBadge: { backgroundColor: '#FEF3C7' },
  studentBadge: { backgroundColor: '#DBEAFE' },
  roleBadgeText: { fontSize: 10, fontWeight: '800' },
  alumniText: { color: '#92400E' },
  studentText: { color: '#1E40AF' },
  emailText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  instituteText: {
    fontSize: 11,
    color: COLORS.textTertiary,
    marginTop: 1,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  editBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  availBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  availText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  skillsText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 19,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bioText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  actionSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    ...SHADOWS.modal,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 5,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    backgroundColor: '#F8FAFC',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
