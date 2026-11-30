// src/screens/student/StudentApplicationsScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Linking,
  Alert,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import CourseBadge from '../../components/CourseBadge';

export default function StudentApplicationsScreen({ navigation, route }) {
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
        api.getMentorshipApplications(user.id, 'student'),
        api.getInternshipApplications({ applicant_id: user.id }),
      ]);
      if (mRes && mRes.success) setMentorshipApps(mRes.applications || []);
      if (iRes && iRes.success) setInternshipApps(iRes.applications || []);
    } catch (err) {
      console.warn('Load student applications error:', err);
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

  const handleWhatsApp = (phone, contactName, contextTitle) => {
    if (!phone) {
      Alert.alert('No WhatsApp', 'No phone number available for this contact.');
      return;
    }
    const clean = phone.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello ${contactName}, I am ${user?.name} from Apex Vocational Institute regarding my application for "${contextTitle}".`
    );
    Linking.openURL(`https://wa.me/${clean}?text=${text}`).catch(() => {
      Alert.alert('Error', 'Could not open WhatsApp.');
    });
  };

  const renderStatusBadge = (status) => {
    let bg = '#F1F5F9';
    let text = '#475569';
    let icon = 'time-outline';

    if (status === 'accepted') {
      bg = '#DCFCE7';
      text = '#15803D';
      icon = 'checkmark-circle';
    } else if (status === 'shortlisted') {
      bg = '#FEF3C7';
      text = '#B45309';
      icon = 'star';
    } else if (status === 'declined' || status === 'rejected') {
      bg = '#FEE2E2';
      text = '#B91C1C';
      icon = 'close-circle';
    } else if (status === 'completed') {
      bg = '#DBEAFE';
      text = '#1D4ED8';
      icon = 'ribbon';
    } else if (status === 'reviewed') {
      bg = '#F3E8FF';
      text = '#7E22CE';
      icon = 'eye-outline';
    }

    return (
      <View style={[styles.statusBadge, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={13} color={text} style={{ marginRight: 4 }} />
        <Text style={[styles.statusText, { color: text }]}>{status?.toUpperCase()}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets?.top || 0, 16) + 4 }]}>
        <TouchableOpacity
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('StudentHome');
            }
          }}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Applications Tracker</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsWrap}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'mentorship' && styles.tabBtnActive]}
          onPress={() => setActiveTab('mentorship')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="ribbon-outline"
            size={16}
            color={activeTab === 'mentorship' ? COLORS.primary : COLORS.textSecondary}
          />
          <Text style={[styles.tabText, activeTab === 'mentorship' && styles.tabTextActive]}>
            Mentorship ({mentorshipApps.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'internship' && styles.tabBtnActive]}
          onPress={() => setActiveTab('internship')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="briefcase-outline"
            size={16}
            color={activeTab === 'internship' ? COLORS.primary : COLORS.textSecondary}
          />
          <Text style={[styles.tabText, activeTab === 'internship' && styles.tabTextActive]}>
            Internships ({internshipApps.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.secondary]} />}
      >
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.secondary} style={{ marginTop: 40 }} />
        ) : activeTab === 'mentorship' ? (
          /* Mentorship Applications Tab */
          mentorshipApps.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="ribbon-outline" size={54} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No Mentorship Applications</Text>
              <Text style={styles.emptySub}>
                You haven't applied for any vocational mentorship programs yet.
              </Text>
              <TouchableOpacity
                style={styles.exploreBtn}
                onPress={() => navigation.navigate('Mentorships')}
                activeOpacity={0.8}
              >
                <Ionicons name="search" size={16} color="#FFFFFF" />
                <Text style={styles.exploreBtnText}>Browse Mentorship Programs</Text>
              </TouchableOpacity>
            </View>
          ) : (
            mentorshipApps.map((app) => (
              <View key={app.id} style={styles.card}>
                {/* Top Info */}
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.programTitle}>{app.program_title}</Text>
                    <CourseBadge course={app.program_course} size="small" style={{ marginTop: 4 }} />
                  </View>
                  {renderStatusBadge(app.status)}
                </View>

                {/* Mentor Card Row */}
                <View style={styles.mentorRow}>
                  <Image
                    source={{
                      uri: app.mentor_avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
                    }}
                    style={styles.avatar}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.mentorName}>{app.mentor_name}</Text>
                    <Text style={styles.mentorJob}>
                      {app.mentor_job_title} {app.mentor_company ? `• ${app.mentor_company}` : ''}
                    </Text>
                  </View>
                </View>

                {/* Program Meta Chips */}
                <View style={styles.metaRow}>
                  {app.program_duration ? (
                    <View style={styles.chip}>
                      <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
                      <Text style={styles.chipText}>{app.program_duration}</Text>
                    </View>
                  ) : null}
                  {app.program_format ? (
                    <View style={styles.chip}>
                      <Ionicons name="laptop-outline" size={12} color={COLORS.textSecondary} />
                      <Text style={styles.chipText}>{app.program_format}</Text>
                    </View>
                  ) : null}
                </View>

                {/* Feedback Note from Mentor */}
                {app.feedback_note ? (
                  <View style={styles.feedbackBox}>
                    <View style={styles.feedbackHeader}>
                      <Ionicons name="chatbubble-ellipses" size={15} color={COLORS.accent} />
                      <Text style={styles.feedbackTitle}>Feedback from {app.mentor_name}:</Text>
                    </View>
                    <Text style={styles.feedbackText}>{app.feedback_note}</Text>
                  </View>
                ) : null}

                {/* Statement preview */}
                <View style={styles.statementBox}>
                  <Text style={styles.statementLabel}>YOUR STATEMENT:</Text>
                  <Text style={styles.statementText} numberOfLines={2}>
                    {app.message}
                  </Text>
                  {app.goals ? (
                    <Text style={[styles.statementText, { marginTop: 4, fontStyle: 'italic', color: '#64748B' }]} numberOfLines={2}>
                      Goals: {app.goals}
                    </Text>
                  ) : null}
                </View>

                {/* Actions */}
                <View style={styles.actionRow}>
                  {(app.mentor_whatsapp || app.mentor_phone) && (
                    <TouchableOpacity
                      style={styles.waBtn}
                      onPress={() =>
                        handleWhatsApp(
                          app.mentor_whatsapp || app.mentor_phone,
                          app.mentor_name,
                          app.program_title
                        )
                      }
                      activeOpacity={0.8}
                    >
                      <Ionicons name="logo-whatsapp" size={15} color="#FFFFFF" />
                      <Text style={styles.waBtnText}>WhatsApp Mentor</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.dmBtn}
                    onPress={() =>
                      navigation.navigate('Chat', {
                        partner: {
                          id: app.mentor_id,
                          name: app.mentor_name,
                          avatar: app.mentor_avatar,
                          course: app.program_course,
                          role: 'alumni',
                          whatsapp: app.mentor_whatsapp || app.mentor_phone,
                        },
                      })
                    }
                    activeOpacity={0.8}
                  >
                    <Ionicons name="chatbubble-outline" size={15} color={COLORS.primary} />
                    <Text style={styles.dmBtnText}>In-App DM</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )
        ) : (
          /* Internship Applications Tab */
          internshipApps.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="briefcase-outline" size={54} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No Internship Applications</Text>
              <Text style={styles.emptySub}>
                You haven't applied for any industrial attachments or apprenticeships yet.
              </Text>
              <TouchableOpacity
                style={styles.exploreBtn}
                onPress={() => navigation.navigate('Internships')}
                activeOpacity={0.8}
              >
                <Ionicons name="search" size={16} color="#FFFFFF" />
                <Text style={styles.exploreBtnText}>Browse Available Internships</Text>
              </TouchableOpacity>
            </View>
          ) : (
            internshipApps.map((app) => (
              <View key={app.id} style={styles.card}>
                {/* Top Info */}
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.programTitle}>{app.internship_title}</Text>
                    <Text style={styles.companySub}>{app.company_name} • {app.location}</Text>
                    <CourseBadge course={app.internship_course} size="small" style={{ marginTop: 4 }} />
                  </View>
                  {renderStatusBadge(app.status)}
                </View>

                {/* Stipend & Applied Date */}
                <View style={styles.metaRow}>
                  {app.stipend ? (
                    <View style={styles.chip}>
                      <Ionicons name="cash-outline" size={12} color="#059669" />
                      <Text style={[styles.chipText, { color: '#059669', fontWeight: '700' }]}>
                        {app.stipend}
                      </Text>
                    </View>
                  ) : null}
                  {app.applied_at ? (
                    <View style={styles.chip}>
                      <Ionicons name="calendar-outline" size={12} color={COLORS.textSecondary} />
                      <Text style={styles.chipText}>
                        Applied: {new Date(app.applied_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Cover Note */}
                {app.cover_letter ? (
                  <View style={styles.statementBox}>
                    <Text style={styles.statementLabel}>YOUR COVER NOTE:</Text>
                    <Text style={styles.statementText} numberOfLines={3}>
                      {app.cover_letter}
                    </Text>
                  </View>
                ) : null}

                {/* Actions */}
                <View style={styles.actionRow}>
                  {app.poster_whatsapp && (
                    <TouchableOpacity
                      style={styles.waBtn}
                      onPress={() =>
                        handleWhatsApp(
                          app.poster_whatsapp,
                          app.poster_name || app.company_name,
                          app.internship_title
                        )
                      }
                      activeOpacity={0.8}
                    >
                      <Ionicons name="logo-whatsapp" size={15} color="#FFFFFF" />
                      <Text style={styles.waBtnText}>WhatsApp Employer</Text>
                    </TouchableOpacity>
                  )}

                  {app.poster_name && (
                    <TouchableOpacity
                      style={styles.dmBtn}
                      onPress={() =>
                        navigation.navigate('Chat', {
                          partner: {
                            id: app.poster_id,
                            name: app.poster_name,
                            company: app.company_name,
                            role: 'alumni',
                            whatsapp: app.poster_whatsapp,
                          },
                        })
                      }
                      activeOpacity={0.8}
                    >
                      <Ionicons name="chatbubble-outline" size={15} color={COLORS.primary} />
                      <Text style={styles.dmBtnText}>Message Recruiter</Text>
                    </TouchableOpacity>
                  )}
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
    paddingBottom: 14,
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
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    gap: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tabBtnActive: {
    backgroundColor: '#EEF2FF',
    borderColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  scroll: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  programTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  companySub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  mentorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  mentorName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  mentorJob: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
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
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  feedbackBox: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  feedbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  feedbackTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#92400E',
  },
  feedbackText: {
    fontSize: 12,
    color: '#78350F',
    lineHeight: 18,
  },
  statementBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statementLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 3,
    letterSpacing: 0.5,
  },
  statementText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 17,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  waBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.whatsapp,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  waBtnText: {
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
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  dmBtnText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 14,
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
  },
  exploreBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
