// src/components/InternshipCard.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme/colors';
import CourseBadge from './CourseBadge';
import { useAuth } from '../context/AuthContext';

export default function InternshipCard({ internship, onApply, onViewApplications, onOpenChat, onDeleteInternship, onToggleStatus }) {
  const { user, isAlumni } = useAuth();
  const isMyPost = user?.id === internship.poster_id;

  const handleWhatsApp = () => {
    if (!internship.poster_whatsapp) {
      Alert.alert('No WhatsApp', 'No WhatsApp contact provided for this listing.');
      return;
    }
    const cleanNum = internship.poster_whatsapp.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello, I am a student at Apex Vocational Institute interested in the "${internship.title}" position at ${internship.company_name} on the Alumni Portal!`
    );
    Linking.openURL(`https://wa.me/${cleanNum}?text=${text}`).catch(() => {
      Alert.alert('Error', 'Unable to open WhatsApp.');
    });
  };

  return (
    <View style={styles.card}>
      {/* Company Header */}
      <View style={styles.topRow}>
        <View style={styles.companyIconBox}>
          <Ionicons name="briefcase-outline" size={22} color={COLORS.secondary} />
        </View>
        <View style={styles.titleArea}>
          <Text style={styles.companyName}>{internship.company_name}</Text>
          <Text style={styles.title}>{internship.title}</Text>
        </View>
        {!isMyPost && internship.poster_whatsapp && (
          <TouchableOpacity style={styles.whatsappBtn} onPress={handleWhatsApp} activeOpacity={0.8}>
            <Ionicons name="logo-whatsapp" size={17} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Course & Type Tag */}
      <View style={styles.badgeRow}>
        <CourseBadge course={internship.course} size="small" />
        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>
            {internship.internship_type?.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Description */}
      <Text style={styles.description} numberOfLines={3}>
        {internship.description}
      </Text>

      {/* Location, Stipend & Deadline Info */}
      <View style={styles.infoGrid}>
        <View style={styles.infoItem}>
          <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.infoText} numberOfLines={1}>{internship.location}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="cash-outline" size={14} color="#059669" />
          <Text style={[styles.infoText, { color: '#059669', fontWeight: '700' }]} numberOfLines={1}>
            {internship.stipend || 'Allowance'}
          </Text>
        </View>
        {internship.deadline && (
          <View style={styles.infoItem}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.infoText}>Deadline: {internship.deadline}</Text>
          </View>
        )}
      </View>

      {/* Action Footer */}
      <View style={styles.actionRow}>
        {isMyPost ? (
          <View style={{ flexDirection: 'row', gap: 8, width: '100%' }}>
            <TouchableOpacity
              style={[styles.manageBtn, { flex: 1 }]}
              onPress={() => onViewApplications && onViewApplications(internship)}
              activeOpacity={0.8}
            >
              <Ionicons name="people-outline" size={16} color="#FFFFFF" />
              <Text style={styles.manageBtnText}>
                Applicants ({internship.applications_count || 0})
              </Text>
            </TouchableOpacity>

            {onToggleStatus && (
              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  internship.status === 'closed' ? styles.reopenBtn : styles.closeBtn,
                ]}
                onPress={() => onToggleStatus(internship)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={internship.status === 'closed' ? 'play-outline' : 'pause-outline'}
                  size={15}
                  color={internship.status === 'closed' ? '#059669' : '#D97706'}
                />
                <Text
                  style={[
                    styles.toggleBtnText,
                    { color: internship.status === 'closed' ? '#059669' : '#D97706' },
                  ]}
                >
                  {internship.status === 'closed' ? 'Reopen' : 'Close'}
                </Text>
              </TouchableOpacity>
            )}

            {onDeleteInternship && (
              <TouchableOpacity
                style={styles.delBtn}
                onPress={() => onDeleteInternship(internship)}
                activeOpacity={0.8}
              >
                <Ionicons name="trash-outline" size={16} color="#DC2626" />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <>
            {internship.my_application_status ? (
              <View style={[styles.statusBadge, styles[`status_${internship.my_application_status}`]]}>
                <Ionicons
                  name={internship.my_application_status === 'accepted' ? 'checkmark-circle' : 'time'}
                  size={15}
                  color={internship.my_application_status === 'accepted' ? '#059669' : '#D97706'}
                />
                <Text style={[styles.statusText, { color: internship.my_application_status === 'accepted' ? '#059669' : '#D97706' }]}>
                  STATUS: {internship.my_application_status.toUpperCase()}
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.applyBtn}
                onPress={() => onApply && onApply(internship)}
                activeOpacity={0.8}
              >
                <Ionicons name="paper-plane" size={15} color="#FFFFFF" />
                <Text style={styles.applyBtnText}>Apply for Internship</Text>
              </TouchableOpacity>
            )}

            {onOpenChat && internship.poster_id && (
              <TouchableOpacity
                style={styles.dmBtn}
                onPress={() =>
                  onOpenChat({
                    id: internship.poster_id,
                    name: internship.poster_name,
                    avatar: internship.poster_avatar,
                    course: internship.course,
                    role: 'alumni',
                    company: internship.company_name,
                    job_title: internship.poster_job_title,
                    whatsapp: internship.poster_whatsapp,
                  })
                }
                activeOpacity={0.8}
              >
                <Ionicons name="chatbubbles-outline" size={16} color={COLORS.primary} />
                <Text style={styles.dmBtnText}>Chat</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  companyIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  titleArea: {
    flex: 1,
  },
  companyName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
    marginBottom: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 21,
  },
  whatsappBtn: {
    backgroundColor: COLORS.whatsapp,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  typeBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
  },
  typeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  description: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 19,
    marginBottom: 12,
  },
  infoGrid: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    gap: 6,
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  applyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  manageBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  manageBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  dmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dmBtnText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  statusBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 8,
    gap: 6,
  },
  status_accepted: {
    backgroundColor: '#D1FAE5',
  },
  status_shortlisted: {
    backgroundColor: '#FEF3C7',
  },
  status_submitted: {
    backgroundColor: '#EFF6FF',
  },
  status_rejected: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
  },
  closeBtn: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  reopenBtn: {
    backgroundColor: '#D1FAE5',
    borderColor: '#A7F3D0',
  },
  toggleBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  delBtn: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
