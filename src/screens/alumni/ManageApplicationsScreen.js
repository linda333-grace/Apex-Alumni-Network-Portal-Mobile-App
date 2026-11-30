// src/screens/alumni/ManageApplicationsScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Linking,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import CourseBadge from '../../components/CourseBadge';

export default function ManageApplicationsScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(route?.params?.tab || 'mentorship'); // 'mentorship' or 'internship'
  const [mentorshipApps, setMentorshipApps] = useState([]);
  const [internshipApps, setInternshipApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadApplications = useCallback(async () => {
    if (!user) return;
    try {
      const [mRes, iRes] = await Promise.all([
        api.getMentorshipApplications(user.id, 'alumni'),
        api.getInternshipApplications({ poster_id: user.id }),
      ]);
      if (mRes && mRes.success) setMentorshipApps(mRes.applications);
      if (iRes && iRes.success) setInternshipApps(iRes.applications);
    } catch (err) {
      console.warn('Load applications error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const onRefresh = () => {
    setRefreshing(true);
    loadApplications();
  };

  const handleUpdateMentorship = async (applicationId, status, feedbackNote = '') => {
    try {
      const res = await api.updateMentorshipStatus(applicationId, status, feedbackNote);
      if (res && res.success) {
        Alert.alert('Updated', `Application marked as ${status}.`);
        loadApplications();
      }
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const handleUpdateInternship = async (applicationId, status) => {
    try {
      const res = await api.updateInternshipStatus(applicationId, status);
      if (res && res.success) {
        Alert.alert('Updated', `Application marked as ${status}.`);
        loadApplications();
      }
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const handleWhatsApp = (phone, studentName, title) => {
    if (!phone) {
      Alert.alert('No WhatsApp', 'This student has not provided a phone number.');
      return;
    }
    const clean = phone.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello ${studentName}, this is ${user?.name} from Apex Vocational Alumni Portal regarding your application for "${title}".`
    );
    Linking.openURL(`https://wa.me/${clean}?text=${text}`).catch(() => {
      Alert.alert('Error', 'Could not open WhatsApp.');
    });
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets?.top || 0, 16) + 4 }]}>
        <TouchableOpacity
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('AlumniDashboard');
            }
          }}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Review Trainee Applicants</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsWrap}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'mentorship' && styles.tabBtnActive]}
          onPress={() => setActiveTab('mentorship')}
        >
          <Text style={[styles.tabText, activeTab === 'mentorship' && styles.tabTextActive]}>
            Mentorship ({mentorshipApps.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'internship' && styles.tabBtnActive]}
          onPress={() => setActiveTab('internship')}
        >
          <Text style={[styles.tabText, activeTab === 'internship' && styles.tabTextActive]}>
            Internship ({internshipApps.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.accent]} />}
      >
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.accent} style={{ marginTop: 40 }} />
        ) : activeTab === 'mentorship' ? (
          /* Mentorship Applications */
          mentorshipApps.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="people-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No Mentorship Applications Yet</Text>
              <Text style={styles.emptySub}>When students apply for your offered programs, they will appear here.</Text>
            </View>
          ) : (
            mentorshipApps.map((app) => (
              <View key={app.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <Image source={{ uri: app.student_avatar }} style={styles.avatar} />
                  <View style={styles.applicantInfo}>
                    <Text style={styles.studentName}>{app.student_name}</Text>
                    <Text style={styles.studentLevel}>{app.student_level || 'Vocational Trainee'}</Text>
                    <CourseBadge course={app.program_course} size="small" style={{ marginTop: 3 }} />
                  </View>

                  <View style={[styles.statusTag, styles[`status_${app.status}`]]}>
                    <Text style={[styles.statusText, styles[`statusText_${app.status}`]]}>
                      {app.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.programRefBox}>
                  <Text style={styles.refLabel}>APPLIED FOR PROGRAM:</Text>
                  <Text style={styles.refTitle}>{app.program_title}</Text>
                </View>

                <Text style={styles.bodyLabel}>Statement & Goals:</Text>
                <Text style={styles.bodyText}>{app.message}</Text>
                {app.goals ? (
                  <Text style={[styles.bodyText, { marginTop: 4, fontStyle: 'italic', color: '#64748B' }]}>
                    Goals: {app.goals}
                  </Text>
                ) : null}

                {/* Actions */}
                <View style={styles.actionRow}>
                  {app.status === 'pending' && (
                    <>
                      <TouchableOpacity
                        style={styles.acceptBtn}
                        onPress={() => handleUpdateMentorship(app.id, 'accepted', 'Welcome aboard! Excited to start our mentorship sessions.')}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                        <Text style={styles.acceptBtnText}>Accept Mentee</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.declineBtn}
                        onPress={() => handleUpdateMentorship(app.id, 'declined', 'Thank you for your interest. Current slots are full, but keep up the great effort!')}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="close-circle" size={16} color="#DC2626" />
                        <Text style={styles.declineBtnText}>Decline</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {app.status === 'accepted' && (
                    <TouchableOpacity
                      style={[styles.acceptBtn, { backgroundColor: '#2563EB' }]}
                      onPress={() => handleUpdateMentorship(app.id, 'completed', 'Successfully completed the vocational mentorship program!')}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="ribbon" size={15} color="#FFFFFF" />
                      <Text style={styles.acceptBtnText}>Mark Completed</Text>
                    </TouchableOpacity>
                  )}

                  {app.student_phone && (
                    <TouchableOpacity
                      style={styles.waBtn}
                      onPress={() => handleWhatsApp(app.student_phone, app.student_name, app.program_title)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="logo-whatsapp" size={16} color="#FFFFFF" />
                      <Text style={styles.waBtnText}>WhatsApp</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.dmBtn}
                    onPress={() =>
                      navigation.navigate('Chat', {
                        partner: {
                          id: app.student_id,
                          name: app.student_name,
                          avatar: app.student_avatar,
                          course: app.program_course,
                          role: 'student',
                          phone: app.student_phone,
                          whatsapp: app.student_whatsapp || app.student_phone,
                        },
                      })
                    }
                    activeOpacity={0.8}
                  >
                    <Ionicons name="chatbubble-outline" size={15} color={COLORS.primary} />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )
        ) : (
          /* Internship Applications */
          internshipApps.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="briefcase-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No Internship Applications Yet</Text>
              <Text style={styles.emptySub}>Applications submitted by students for your attachments will show here.</Text>
            </View>
          ) : (
            internshipApps.map((app) => (
              <View key={app.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <Image source={{ uri: app.student_avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400' }} style={styles.avatar} />
                  <View style={styles.applicantInfo}>
                    <Text style={styles.studentName}>{app.student_name}</Text>
                    <Text style={styles.studentLevel}>{app.student_level || 'Vocational Student'}</Text>
                    <CourseBadge course={app.student_course} size="small" style={{ marginTop: 3 }} />
                  </View>

                  <View style={[styles.statusTag, styles[`status_${app.status}`]]}>
                    <Text style={[styles.statusText, styles[`statusText_${app.status}`]]}>
                      {app.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.programRefBox}>
                  <Text style={styles.refLabel}>APPLIED FOR POSITION:</Text>
                  <Text style={styles.refTitle}>{app.internship_title}</Text>
                </View>

                {app.cover_letter ? (
                  <>
                    <Text style={styles.bodyLabel}>Cover Note / Qualifications:</Text>
                    <Text style={styles.bodyText}>{app.cover_letter}</Text>
                  </>
                ) : null}

                {/* Actions */}
                <View style={styles.actionRow}>
                  {app.status === 'submitted' && (
                    <>
                      <TouchableOpacity
                        style={styles.shortlistBtn}
                        onPress={() => handleUpdateInternship(app.id, 'shortlisted')}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="star" size={15} color="#FFFFFF" />
                        <Text style={styles.acceptBtnText}>Shortlist</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.acceptBtn}
                        onPress={() => handleUpdateInternship(app.id, 'accepted')}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="checkmark-circle" size={15} color="#FFFFFF" />
                        <Text style={styles.acceptBtnText}>Accept</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.declineBtn}
                        onPress={() => handleUpdateInternship(app.id, 'rejected')}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="close-circle" size={15} color="#DC2626" />
                        <Text style={styles.declineBtnText}>Decline</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {app.status === 'shortlisted' && (
                    <>
                      <TouchableOpacity
                        style={styles.acceptBtn}
                        onPress={() => handleUpdateInternship(app.id, 'accepted')}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="checkmark-circle" size={15} color="#FFFFFF" />
                        <Text style={styles.acceptBtnText}>Accept</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.declineBtn}
                        onPress={() => handleUpdateInternship(app.id, 'rejected')}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="close-circle" size={15} color="#DC2626" />
                        <Text style={styles.declineBtnText}>Decline</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {app.phone && (
                    <TouchableOpacity
                      style={styles.waBtn}
                      onPress={() => handleWhatsApp(app.phone, app.student_name, app.internship_title)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="logo-whatsapp" size={16} color="#FFFFFF" />
                      <Text style={styles.waBtnText}>WhatsApp</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.dmBtn}
                    onPress={() =>
                      navigation.navigate('Chat', {
                        partner: {
                          id: app.applicant_id,
                          name: app.student_name,
                          avatar: app.student_avatar,
                          course: app.student_course,
                          role: 'student',
                          phone: app.phone,
                          whatsapp: app.phone,
                        },
                      })
                    }
                    activeOpacity={0.8}
                  >
                    <Ionicons name="chatbubble-outline" size={15} color={COLORS.primary} />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: 6,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  tabsWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: {
    borderBottomColor: COLORS.accent,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.accent,
    fontWeight: '800',
  },
  scroll: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  applicantInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  studentLevel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  status_accepted: { backgroundColor: '#D1FAE5' },
  status_pending: { backgroundColor: '#FEF3C7' },
  status_declined: { backgroundColor: '#FEE2E2' },
  status_shortlisted: { backgroundColor: '#DBEAFE' },
  status_submitted: { backgroundColor: '#EFF6FF' },
  statusText: { fontSize: 10, fontWeight: '800' },
  statusText_accepted: { color: '#059669' },
  statusText_pending: { color: '#D97706' },
  statusText_declined: { color: '#DC2626' },
  statusText_shortlisted: { color: '#1D4ED8' },
  statusText_submitted: { color: '#2563EB' },
  programRefBox: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  refLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textSecondary,
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  refTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  bodyLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  bodyText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 5,
  },
  shortlistBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 5,
  },
  acceptBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  declineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4,
  },
  declineBtnText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '700',
  },
  waBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.whatsapp,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4,
  },
  waBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  dmBtn: {
    backgroundColor: '#F1F5F9',
    padding: 8,
    borderRadius: 6,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 12,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 20,
  },
});
