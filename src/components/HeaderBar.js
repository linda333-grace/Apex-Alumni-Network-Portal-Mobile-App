import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Modal, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

export default function HeaderBar({ title, subtitle, onOpenSwitcher, navigation }) {
  const insets = useSafeAreaInsets();
  const navHook = useNavigation();
  const nav = navigation || navHook;
  const {
    user,
    isAlumni,
    notifications,
    unreadNotifCount,
    markAllNotificationsRead,
    markNotificationRead,
    clearAllNotifications,
  } = useAuth();
  const [notifModalVisible, setNotifModalVisible] = useState(false);

  const handlePressNotification = (item) => {
    if (!item.is_read && markNotificationRead) {
      markNotificationRead(item.id);
    }
    setNotifModalVisible(false);
    if (!nav) return;

    if (item.type === 'mentorship') {
      if (isAlumni) {
        nav.navigate('ManageApplications', { tab: 'mentorship' });
      } else {
        nav.navigate('StudentApplications', { tab: 'mentorship' });
      }
    } else if (item.type === 'internship') {
      if (isAlumni) {
        nav.navigate('ManageApplications', { tab: 'internship' });
      } else {
        nav.navigate('StudentApplications', { tab: 'internship' });
      }
    } else if (item.type === 'message') {
      nav.navigate('Messages');
    } else if (item.type === 'like' || item.type === 'comment') {
      nav.navigate(isAlumni ? 'AlumniFeed' : 'Feed');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets?.top || 0, 12) + 6 }]}>
      <View style={styles.topRow}>
        <View style={styles.titleArea}>
          <Text style={styles.brandSubtitle}>APEX VOCATIONAL INSTITUTE</Text>
          <Text style={styles.portalTitle}>{title || (isAlumni ? 'Alumni Portal' : 'Student Portal')}</Text>
        </View>

        <View style={styles.actionRow}>
          {/* Notification Bell */}
          <TouchableOpacity
            style={styles.bellBtn}
            onPress={() => setNotifModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications-outline" size={20} color={COLORS.textPrimary} />
            {unreadNotifCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>
                  {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Quick Role Switcher Button */}
          <TouchableOpacity
            style={[styles.rolePill, isAlumni ? styles.alumniPill : styles.studentPill]}
            onPress={onOpenSwitcher}
            activeOpacity={0.8}
          >
            <View style={[styles.roleDot, { backgroundColor: isAlumni ? COLORS.accent : COLORS.secondary }]} />
            <Text style={[styles.roleText, { color: isAlumni ? '#92400E' : '#1E40AF' }]}>
              {isAlumni ? 'Alumni' : 'Student'}
            </Text>
            <Ionicons name="swap-horizontal" size={14} color={isAlumni ? '#92400E' : '#1E40AF'} style={{ marginLeft: 3 }} />
          </TouchableOpacity>

          {/* User Avatar */}
          {user?.avatar && (
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
          )}
        </View>
      </View>

      {/* Notifications Modal */}
      <Modal
        visible={notifModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setNotifModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="notifications" size={20} color={COLORS.accent} style={{ marginRight: 8 }} />
                <Text style={styles.modalTitle}>Activity & Notifications</Text>
              </View>
              <TouchableOpacity onPress={() => setNotifModalVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalSubHeader}>
              <Text style={styles.modalSubText}>
                {notifications.length} recent activity alerts
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                {unreadNotifCount > 0 && (
                  <TouchableOpacity onPress={markAllNotificationsRead}>
                    <Text style={styles.markReadText}>Mark all as read</Text>
                  </TouchableOpacity>
                )}
                {notifications.length > 0 && (
                  <TouchableOpacity onPress={clearAllNotifications}>
                    <Text style={[styles.markReadText, { color: '#EF4444' }]}>Clear</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <ScrollView style={styles.notifList} showsVerticalScrollIndicator={false}>
              {notifications.length === 0 ? (
                <View style={styles.emptyNotifs}>
                  <Ionicons name="notifications-off-outline" size={40} color={COLORS.textTertiary} />
                  <Text style={styles.emptyNotifText}>No notifications yet</Text>
                </View>
              ) : (
                notifications.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.notifItem, item.is_read ? styles.notifRead : styles.notifUnread]}
                    onPress={() => handlePressNotification(item)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.notifIconBox}>
                      <Ionicons
                        name={
                          item.type === 'mentorship'
                            ? 'ribbon-outline'
                            : item.type === 'internship'
                            ? 'briefcase-outline'
                            : item.type === 'message'
                            ? 'chatbubble-outline'
                            : 'information-circle-outline'
                        }
                        size={18}
                        color={COLORS.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.notifTitleText}>{item.title}</Text>
                      <Text style={styles.notifBodyText}>{item.message}</Text>
                      <Text style={styles.notifDateText}>{item.created_at}</Text>
                    </View>
                    {!item.is_read && <View style={styles.unreadDot} />}
                    <Ionicons name="chevron-forward" size={14} color={COLORS.textTertiary} style={{ marginLeft: 6 }} />
                  </TouchableOpacity>
                ))
              )}
              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    paddingTop: 14,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleArea: {
    flex: 1,
  },
  brandSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  portalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 1,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notifBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
  },
  alumniPill: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  studentPill: {
    backgroundColor: '#DBEAFE',
    borderColor: '#BFDBFE',
  },
  roleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '75%',
    padding: 20,
    ...SHADOWS.card,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  closeBtn: {
    padding: 4,
  },
  modalSubHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  modalSubText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  markReadText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '700',
  },
  notifList: {
    marginTop: 6,
  },
  notifItem: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  notifUnread: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  notifRead: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  notifIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  notifTitleText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  notifBodyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  notifDateText: {
    fontSize: 11,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.secondary,
    marginLeft: 8,
    marginTop: 6,
  },
  emptyNotifs: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyNotifText: {
    marginTop: 10,
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});
