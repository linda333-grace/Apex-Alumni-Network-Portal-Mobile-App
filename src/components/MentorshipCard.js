// src/components/MentorshipCard.js
import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme/colors';
import CourseBadge from './CourseBadge';
import { useAuth } from '../context/AuthContext';

export default function MentorshipCard({ program, onApply, onOpenChat, onViewApplications, onDeleteProgram }) {
  const { user, isAlumni } = useAuth();
  const isMyProgram = user?.id === program.mentor_id;

  const handleWhatsApp = () => {
    if (!program.mentor_whatsapp) {
      Alert.alert('No WhatsApp', 'This mentor has not provided a WhatsApp contact.');
      return;
    }
    const cleanNum = program.mentor_whatsapp.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello ${program.mentor_name}, I am a student at Apex Vocational Institute. I saw your mentorship program "${program.title}" (${program.course}) and would love to connect!`
    );
    Linking.openURL(`https://wa.me/${cleanNum}?text=${text}`).catch(() => {
      Alert.alert('Error', 'Unable to open WhatsApp.');
    });
  };

  return (
    <View style={styles.card}>
      {/* Mentor Header */}
      <View style={styles.header}>
        <Image
          source={{ uri: program.mentor_avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400' }}
          style={styles.avatar}
        />
        <View style={styles.mentorInfo}>
          <Text style={styles.mentorName}>{program.mentor_name}</Text>
          <Text style={styles.mentorJob}>
            {program.mentor_job_title || 'Alumni Mentor'}
            {program.mentor_company ? ` • ${program.mentor_company}` : ''}
          </Text>
          <CourseBadge course={program.course} size="small" style={{ marginTop: 4 }} />
        </View>

        {/* WhatsApp Icon if not own program */}
        {!isMyProgram && program.mentor_whatsapp && (
          <TouchableOpacity style={styles.whatsappBtn} onPress={handleWhatsApp} activeOpacity={0.8}>
            <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Program Details */}
      <Text style={styles.title}>{program.title}</Text>
      <Text style={styles.description} numberOfLines={3}>
        {program.description}
      </Text>

      {/* Program Meta Chips */}
      <View style={styles.metaWrap}>
        <View style={styles.chip}>
          <Ionicons name="time-outline" size={13} color={COLORS.textSecondary} />
          <Text style={styles.chipText}>{program.duration || '6 Weeks'}</Text>
        </View>
        <View style={styles.chip}>
          <Ionicons name="laptop-outline" size={13} color={COLORS.textSecondary} />
          <Text style={styles.chipText}>{program.format || 'Hybrid'}</Text>
        </View>
        <View style={styles.chip}>
          <Ionicons name="people-outline" size={13} color={COLORS.textSecondary} />
          <Text style={styles.chipText}>
            {program.accepted_mentees_count || 0}/{program.max_slots || 3} Mentees
          </Text>
        </View>
      </View>

      {/* Topics preview */}
      {program.topics ? (
        <View style={styles.topicsBox}>
          <Text style={styles.topicsLabel}>SYLLABUS & FOCUS:</Text>
          <Text style={styles.topicsText} numberOfLines={2}>{program.topics}</Text>
        </View>
      ) : null}

      {/* Actions */}
      <View style={styles.actionRow}>
        {isMyProgram ? (
          <View style={{ flexDirection: 'row', gap: 8, width: '100%' }}>
            <TouchableOpacity
              style={[styles.manageBtn, { flex: 1 }]}
              onPress={() => onViewApplications && onViewApplications(program)}
              activeOpacity={0.8}
            >
              <Ionicons name="list-outline" size={16} color="#FFFFFF" />
              <Text style={styles.manageBtnText}>
                Review Applicants ({program.total_applications_count || 0})
              </Text>
            </TouchableOpacity>

            {onDeleteProgram && (
              <TouchableOpacity
                style={styles.delBtn}
                onPress={() => onDeleteProgram(program)}
                activeOpacity={0.8}
              >
                <Ionicons name="trash-outline" size={16} color="#DC2626" />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <>
            {program.my_application_status ? (
              <View style={[styles.statusBadge, styles[`status_${program.my_application_status}`]]}>
                <Ionicons
                  name={program.my_application_status === 'accepted' ? 'checkmark-circle' : 'time'}
                  size={15}
                  color={program.my_application_status === 'accepted' ? '#059669' : '#D97706'}
                />
                <Text style={[styles.statusText, { color: program.my_application_status === 'accepted' ? '#059669' : '#D97706' }]}>
                  {program.my_application_status.toUpperCase()}
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.applyBtn}
                onPress={() => onApply && onApply(program)}
                activeOpacity={0.8}
              >
                <Ionicons name="paper-plane" size={15} color="#FFFFFF" />
                <Text style={styles.applyBtnText}>Apply for Mentorship</Text>
              </TouchableOpacity>
            )}

            {onOpenChat && (
              <TouchableOpacity
                style={styles.dmBtn}
                onPress={() =>
                  onOpenChat({
                    id: program.mentor_id,
                    name: program.mentor_name,
                    avatar: program.mentor_avatar,
                    course: program.course,
                    role: 'alumni',
                    company: program.mentor_company,
                    job_title: program.mentor_job_title,
                    whatsapp: program.mentor_whatsapp,
                    phone: program.mentor_phone,
                  })
                }
                activeOpacity={0.8}
              >
                <Ionicons name="chatbubbles-outline" size={16} color={COLORS.primary} />
                <Text style={styles.dmBtnText}>DM Mentor</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  mentorInfo: {
    flex: 1,
  },
  mentorName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  mentorJob: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  whatsappBtn: {
    backgroundColor: COLORS.whatsapp,
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
    lineHeight: 22,
  },
  description: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 19,
    marginBottom: 10,
  },
  metaWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  topicsBox: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  topicsLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textSecondary,
    marginBottom: 3,
    letterSpacing: 0.5,
  },
  topicsText: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 17,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 8,
  },
  applyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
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
    gap: 5,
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
  status_pending: {
    backgroundColor: '#FEF3C7',
  },
  status_declined: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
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
