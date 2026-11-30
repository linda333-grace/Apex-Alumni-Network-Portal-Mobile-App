// src/screens/student/StudentDashboardScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import HeaderBar from '../../components/HeaderBar';
import CourseBadge from '../../components/CourseBadge';
import PostCard from '../../components/PostCard';
import QuickAccountSelector from '../../components/QuickAccountSelector';

export default function StudentDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [posts, setPosts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [switcherVisible, setSwitcherVisible] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [statsRes, postsRes] = await Promise.all([
        api.getStats(user.id, 'student'),
        api.getPosts({ current_user_id: user.id }),
      ]);
      if (statsRes && statsRes.success) setStats(statsRes.stats);
      if (postsRes && postsRes.success) setPosts(postsRes.posts);
    } catch (err) {
      console.warn('Load student dashboard error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Student Portal"
        onOpenSwitcher={() => setSwitcherVisible(true)}
        navigation={navigation}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.secondary]} />}
      >
        {/* Welcome Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.welcomeLabel}>CURRENT TRAINEE</Text>
              <Text style={styles.studentName}>{user?.name || 'Student'}</Text>
              <Text style={styles.studentLevel}>
                {user?.current_level || 'Vocational Student'} • Apex Vocational Institute
              </Text>
            </View>
          </View>
          <View style={styles.bannerBadgeRow}>
            <CourseBadge course={user?.course} />
          </View>
        </View>

        {/* Metric Cards Grid */}
        <View style={styles.statsGrid}>
          <TouchableOpacity
            style={styles.statCard}
            onPress={() => navigation.navigate('StudentApplications', { tab: 'mentorship' })}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="ribbon" size={18} color="#D97706" />
            </View>
            <Text style={styles.statNumber}>{stats?.applied_mentorships || 0}</Text>
            <Text style={styles.statLabel}>Mentorships Applied</Text>
            {stats?.accepted_mentorships > 0 && (
              <View style={styles.acceptedTag}>
                <Text style={styles.acceptedTagText}>{stats.accepted_mentorships} Accepted</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => navigation.navigate('StudentApplications', { tab: 'internship' })}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="briefcase" size={18} color="#059669" />
            </View>
            <Text style={styles.statNumber}>{stats?.applied_internships || 0}</Text>
            <Text style={styles.statLabel}>Internships Applied</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => navigation.navigate('AlumniDirectory')}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="people" size={18} color="#2563EB" />
            </View>
            <Text style={styles.statNumber}>{stats?.available_mentors || 0}</Text>
            <Text style={styles.statLabel}>Available Mentors</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => navigation.navigate('Internships')}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#F3E8FF' }]}>
              <Ionicons name="location" size={18} color="#7C3AED" />
            </View>
            <Text style={styles.statNumber}>{stats?.active_internships || 0}</Text>
            <Text style={styles.statLabel}>Active Attachments</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Discovery Navigation */}
        <Text style={styles.sectionHeader}>STUDENT OPPORTUNITY HUB</Text>

        {/* Application Status Tracker Card */}
        <TouchableOpacity
          style={[styles.fullNavCard, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0', marginBottom: 12 }]}
          onPress={() => navigation.navigate('StudentApplications')}
          activeOpacity={0.8}
        >
          <View style={[styles.navIconBox, { backgroundColor: '#DCFCE7' }]}>
            <Ionicons name="clipboard-outline" size={22} color="#15803D" />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[styles.navCardTitle, { color: '#166534' }]}>Application Tracker & Feedback</Text>
              {((stats?.applied_mentorships || 0) + (stats?.applied_internships || 0)) > 0 && (
                <View style={{ backgroundColor: '#16A34A', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10, marginLeft: 8 }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>
                    {(stats?.applied_mentorships || 0) + (stats?.applied_internships || 0)}
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.navCardSub, { color: '#15803D' }]}>
              Check acceptance status, interview calls & mentor feedback
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#15803D" />
        </TouchableOpacity>

        <View style={styles.navRow}>
          <TouchableOpacity
            style={styles.navCard}
            onPress={() => navigation.navigate('Mentorships')}
            activeOpacity={0.8}
          >
            <View style={[styles.navIconBox, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="ribbon-outline" size={20} color="#D97706" />
            </View>
            <Text style={styles.navCardTitle}>Mentorship Programs</Text>
            <Text style={styles.navCardSub}>Apply or connect via WhatsApp & DM</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navCard}
            onPress={() => navigation.navigate('Internships')}
            activeOpacity={0.8}
          >
            <View style={[styles.navIconBox, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="briefcase-outline" size={20} color="#059669" />
            </View>
            <Text style={styles.navCardTitle}>Internships & Attachments</Text>
            <Text style={styles.navCardSub}>Find paid placement opportunities</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.fullNavCard}
          onPress={() => navigation.navigate('AlumniDirectory')}
          activeOpacity={0.8}
        >
          <View style={[styles.navIconBox, { backgroundColor: '#EFF6FF' }]}>
            <Ionicons name="people-outline" size={22} color="#2563EB" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.navCardTitle}>Vocational Alumni Directory</Text>
            <Text style={styles.navCardSub}>Browse graduates in your course & connect on WhatsApp</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
        </TouchableOpacity>

        {/* Alumni Experience Stories Feed */}
        <View style={styles.feedHeaderRow}>
          <Text style={styles.sectionHeader}>ALUMNI EXPERIENCES & TIPS</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Feed')}>
            <Text style={styles.viewAllLink}>Browse All</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.secondary} style={{ marginVertical: 30 }} />
        ) : (
          posts.slice(0, 3).map((p) => (
            <PostCard
              key={p.id}
              post={p}
              onPressComments={(post) => navigation.navigate('PostDetail', { post })}
              onOpenChat={(partner) => navigation.navigate('Chat', { partner })}
            />
          ))
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Switcher Modal */}
      <QuickAccountSelector
        visible={switcherVisible}
        onClose={() => {
          setSwitcherVisible(false);
          loadData();
        }}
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
  banner: {
    backgroundColor: '#1E3A8A', // Deep navy for students
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    ...SHADOWS.card,
  },
  bannerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  welcomeLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#93C5FD',
    letterSpacing: 1.2,
  },
  studentName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 2,
  },
  studentLevel: {
    fontSize: 13,
    color: '#BFDBFE',
    marginTop: 2,
  },
  bannerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  statIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
    marginTop: 2,
  },
  acceptedTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 6,
  },
  acceptedTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  navRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  navCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  navIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  navCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  navCardSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 15,
  },
  fullNavCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
    gap: 12,
    ...SHADOWS.card,
  },
  feedHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  viewAllLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});
