// src/components/CourseBadge.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export default function CourseBadge({ course, size = 'normal', style }) {
  if (!course) return null;

  const isSmall = size === 'small';

  return (
    <View style={[styles.badge, isSmall && styles.badgeSmall, style]}>
      <Ionicons
        name="school-outline"
        size={isSmall ? 11 : 13}
        color={COLORS.accent}
        style={{ marginRight: 4 }}
      />
      <Text style={[styles.text, isSmall && styles.textSmall]} numberOfLines={1}>
        {course}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  badgeSmall: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
  },
  textSmall: {
    fontSize: 11,
    fontWeight: '600',
    color: '#92400E',
  },
});
