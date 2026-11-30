// src/screens/alumni/AlumniDashboardScreen.js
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

export default function AlumniDashboardScreen({ navigation }) {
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
        api.getStats(user.id, 'alumni'),
        api.getPosts({ current_user_id: user.id }),
      ]);
      if (statsRes && statsRes.success) setStats(statsRes.stats);
      if (postsRes && postsRes.success) setPosts(postsRes.posts);
    } catch (err) {
      console.warn('Load alumni dashboard error:', err);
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
        title="Alumni Portal"
        onOpenSwitcher={() => setSwitcherVisible(true)}
        navigation={navigation}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.accent]} />}
      >
        {/* Welcome Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.welcomeLabel}>WELCOME BACK,</Text>
              <Text style={styles.alumniName}>{user?.name || 'Alumni'}</Text>
              <Text style={styles.alumniJob}>
                {user?.job_title ? `${user.job_title}` : 'Vocational Graduate'}
                {user?.company ? ` • ${user.company}` : ''}
              </Text>
            </View>
          </View>
          <View style={styles.bannerBadgeRow}>
            <CourseBadge course={user?.course} />
            {user?.grad_year && (
              <View style={styles.gradBadge}>
                <Ionicons name="calendar-outline" size={12} color="#92400E" style={{ marginRight: 4 }} />
                <Text style={styles.gradText}>Class of {user.grad_year}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Metric Cards Grid */}
        <View style={styles.statsGrid}>
          <TouchableOpacity
            style={styles.statCard}
            onPress={() => navigation.navigate('ManageApplications')}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="people" size={18} color="#D97706" />
            </View>
            <Text style={styles.statNumber}>{stats?.total_applicants || 0}</Text>
            <Text style={styles.statLabel}>Student Applicants</Text>
            {stats?.pending_applicants > 0 && (
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingText}>{stats.pending_applicants} Pending</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => navigation.navigate('Mentorships')}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="book" size={18} color="#2563EB" />
            </View>
            <Text style={styles.statNumber}>{stats?.my_programs || 0}</Text>
            <Text style={styles.statLabel}>Mentorship Programs</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => navigation.navigate('Internships')}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="briefcase" size={18} color="#059669" />
            </View>
            <Text style={styles.statNumber}>{stats?.posted_internships || 0}</Text>
            <Text style={styles.statLabel}>Internships Posted</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => navigation.navigate('AlumniFeed')}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#F3E8FF' }]}>
              <Ionicons name="newspaper" size={18} color="#7C3AED" />
            </View>
            <Text style={styles.statNumber}>{stats?.my_posts || 0}</Text>
            <Text style={styles.statLabel}>Stories Shared</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions Panel */}
        <Text style={styles.sectionHeader}>ALUMNI ACTION HUB</Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CreatePost')}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="create-outline" size={20} color="#D97706" />
            </View>
            <Text style={styles.actionCardTitle}>Share Experience</Text>
            <Text style={styles.actionCardSub}>Post industry advice & practical tips</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CreateMentorship')}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="ribbon-outline" size={20} color="#2563EB" />
            </View>
            <Text style={styles.actionCardTitle}>Offer Mentorship</Text>
            <Text style={styles.actionCardSub}>Host 1-on-1 or practical coaching</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CreateInternship')}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="business-outline" size={20} color="#059669" />
            </View>
            <Text style={styles.actionCardTitle}>Post Internship</Text>
            <Text style={styles.actionCardSub}>Offer industrial attachment roles</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('ManageApplications')}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: '#FCE7F3' }]}>
              <Ionicons name="list-outline" size={20} color="#DB2777" />
            </View>
            <Text style={styles.actionCardTitle}>Review Applicants</Text>
            <Text style={styles.actionCardSub}>Accept/decline student trainees</Text>
          </TouchableOpacity>
        </View>

        {/* Community Feed Preview */}
        <View style={styles.feedHeaderRow}>
          <Text style={styles.sectionHeader}>COMMUNITY EXPERIENCES</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AlumniFeed')}>
            <Text style={styles.viewAllLink}>View All ({posts.length})</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.accent} style={{ marginVertical: 30 }} />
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

      {/* Account Switcher Modal */}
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
    backgroundColor: COLORS.primary,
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
    color: COLORS.accent,
    letterSpacing: 1.2,
  },
  alumniName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 2,
  },
  alumniJob: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
  },
  bannerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  gradBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  gradText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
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
  pendingBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 6,
  },
  pendingText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#D97706',
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  actionCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  actionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  actionCardSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 15,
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
    color: COLORS.accent,
  },
});
