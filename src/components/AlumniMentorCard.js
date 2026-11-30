// src/components/AlumniMentorCard.js
import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme/colors';
import CourseBadge from './CourseBadge';

export default function AlumniMentorCard({ alumni, onOpenChat }) {
  const handleWhatsApp = () => {
    if (!alumni.whatsapp) {
      Alert.alert('No WhatsApp', 'This alumni has not added a WhatsApp number.');
      return;
    }
    const cleanNum = alumni.whatsapp.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello ${alumni.name}, I am a current student at Apex Vocational Institute. I found your profile on the Alumni Portal and would love to ask a few questions about your career journey!`
    );
    Linking.openURL(`https://wa.me/${cleanNum}?text=${text}`).catch(() => {
      Alert.alert('Error', 'Unable to open WhatsApp.');
    });
  };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Image
          source={{ uri: alumni.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400' }}
          style={styles.avatar}
        />
        <View style={styles.details}>
          <Text style={styles.name}>{alumni.name}</Text>
          <Text style={styles.jobTitle}>
            {alumni.job_title ? `${alumni.job_title}` : 'Vocational Graduate'}
          </Text>
          {alumni.company ? (
            <Text style={styles.company}>{alumni.company}</Text>
          ) : null}
          <CourseBadge course={alumni.course} size="small" style={{ marginTop: 4 }} />
        </View>
      </View>

      {alumni.bio ? (
        <Text style={styles.bio} numberOfLines={2}>
          {alumni.bio}
        </Text>
      ) : null}

      {alumni.skills ? (
        <View style={styles.skillsBox}>
          <Text style={styles.skillsLabel}>SKILLS & EXPERTISE:</Text>
          <Text style={styles.skillsText} numberOfLines={1}>{alumni.skills}</Text>
        </View>
      ) : null}

      <View style={styles.actionRow}>
        {alumni.whatsapp && (
          <TouchableOpacity style={styles.whatsappBtn} onPress={handleWhatsApp} activeOpacity={0.8}>
            <Ionicons name="logo-whatsapp" size={16} color="#FFFFFF" />
            <Text style={styles.whatsappText}>WhatsApp Connect</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.dmBtn}
          onPress={() => onOpenChat && onOpenChat(alumni)}
          activeOpacity={0.8}
        >
          <Ionicons name="chatbubble-ellipses-outline" size={16} color={COLORS.primary} />
          <Text style={styles.dmText}>In-App DM</Text>
        </TouchableOpacity>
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
    alignItems: 'center',
    marginBottom: 10,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  jobTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.accent,
    marginTop: 1,
  },
  company: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  bio: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 10,
  },
  skillsBox: {
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 6,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  skillsLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  skillsText: {
    fontSize: 11,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  whatsappBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.whatsapp,
    paddingVertical: 9,
    borderRadius: 8,
    gap: 6,
  },
  whatsappText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  dmBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    paddingVertical: 9,
    borderRadius: 8,
    gap: 5,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dmText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
});
