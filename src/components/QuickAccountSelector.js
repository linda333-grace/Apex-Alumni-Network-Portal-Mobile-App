// src/components/QuickAccountSelector.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import CourseBadge from './CourseBadge';

export default function QuickAccountSelector({ visible, onClose }) {
  const { user, demoUsers, loginAsDemoUser, logout } = useAuth();

  const handleSelect = (u) => {
    loginAsDemoUser(u);
    onClose();
  };

  const alumniList = demoUsers.filter((u) => u.role === 'alumni');
  const studentList = demoUsers.filter((u) => u.role === 'student');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Sample profiles</Text>
              <Text style={styles.headerSubtitle}>Choose a profile to explore the community</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            {/* Alumni Accounts */}
            <Text style={styles.sectionHeader}>ALUMNI GRADUATES (Mentors & Postings)</Text>
            {alumniList.map((u) => {
              const isCurrent = user?.id === u.id;
              return (
                <TouchableOpacity
                  key={u.id}
                  style={[styles.userRow, isCurrent && styles.activeRow]}
                  onPress={() => handleSelect(u)}
                  activeOpacity={0.7}
                >
                  <Image source={{ uri: u.avatar }} style={styles.avatar} />
                  <View style={styles.userInfo}>
                    <View style={styles.nameRow}>
                      <Text style={styles.userName}>{u.name}</Text>
                      {isCurrent && (
                        <View style={styles.currentTag}>
                          <Text style={styles.currentTagText}>ACTIVE</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.userRoleText}>
                      {u.job_title} {u.company ? `• ${u.company}` : ''}
                    </Text>
                    <CourseBadge course={u.course} size="small" style={{ marginTop: 3 }} />
                  </View>
                  <Ionicons
                    name={isCurrent ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={isCurrent ? COLORS.accent : COLORS.border}
                  />
                </TouchableOpacity>
              );
            })}

            {/* Student Accounts */}
            <Text style={[styles.sectionHeader, { marginTop: 16 }]}>
              CURRENT STUDENTS (Mentees & Applicants)
            </Text>
            {studentList.map((u) => {
              const isCurrent = user?.id === u.id;
              return (
                <TouchableOpacity
                  key={u.id}
                  style={[styles.userRow, isCurrent && styles.activeRow]}
                  onPress={() => handleSelect(u)}
                  activeOpacity={0.7}
                >
                  <Image source={{ uri: u.avatar }} style={styles.avatar} />
                  <View style={styles.userInfo}>
                    <View style={styles.nameRow}>
                      <Text style={styles.userName}>{u.name}</Text>
                      {isCurrent && (
                        <View style={styles.currentTag}>
                          <Text style={styles.currentTagText}>ACTIVE</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.userRoleText}>{u.current_level || 'Vocational Trainee'}</Text>
                    <CourseBadge course={u.course} size="small" style={{ marginTop: 3 }} />
                  </View>
                  <Ionicons
                    name={isCurrent ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={isCurrent ? COLORS.secondary : COLORS.border}
                  />
                </TouchableOpacity>
              );
            })}

            {/* Logout Button */}
            <TouchableOpacity
              style={styles.logoutBtn}
              onPress={() => {
                logout();
                onClose();
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="log-out-outline" size={18} color="#DC2626" />
              <Text style={styles.logoutText}>Sign Out to Login Screen</Text>
            </TouchableOpacity>

            <View style={{ height: 24 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
  },
  scroll: {
    marginTop: 12,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  activeRow: {
    borderColor: COLORS.accent,
    backgroundColor: '#FFFBEB',
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  currentTag: {
    backgroundColor: '#D97706',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  currentTagText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  userRoleText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    backgroundColor: '#FEF2F2',
    gap: 6,
    marginTop: 18,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
});
