// src/screens/student/StudentFeedScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import HeaderBar from '../../components/HeaderBar';
import PostCard from '../../components/PostCard';
import QuickAccountSelector from '../../components/QuickAccountSelector';

export default function StudentFeedScreen({ navigation }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [switcherVisible, setSwitcherVisible] = useState(false);

  const loadCourses = async () => {
    try {
      const res = await api.getCourses();
      if (res && res.success && res.courses) {
        setCourses(res.courses);
      }
    } catch (err) {
      console.warn('Load courses error:', err);
    }
  };

  const loadPosts = useCallback(async () => {
    try {
      const params = { current_user_id: user?.id };
      if (selectedCourse !== 'All') {
        params.course = selectedCourse;
      }
      const res = await api.getPosts(params);
      if (res && res.success) {
        setPosts(res.posts);
      }
    } catch (err) {
      console.warn('Load posts error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, selectedCourse]);

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    setLoading(true);
    loadPosts();
  }, [loadPosts]);

  const onRefresh = () => {
    setRefreshing(true);
    loadPosts();
  };

  const handleDeletePost = (post) => {
    Alert.alert(
      'Delete Story',
      'Are you sure you want to delete this story? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await api.deletePost(post.id);
              if (res && res.success) {
                Alert.alert('Deleted', 'Post removed.');
                loadPosts();
              } else {
                Alert.alert('Error', res?.error || 'Could not delete post.');
              }
            } catch (err) {
              Alert.alert('Error', err.message);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Alumni Experiences"
        onOpenSwitcher={() => setSwitcherVisible(true)}
        navigation={navigation}
      />

      {/* Course Filter Pills & Share Story for Alumni */}
      <View style={styles.filterWrap}>
        <View style={styles.filterHeaderRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            <TouchableOpacity
              style={[styles.filterChip, selectedCourse === 'All' && styles.filterChipActive]}
              onPress={() => setSelectedCourse('All')}
            >
              <Text style={[styles.filterChipText, selectedCourse === 'All' && styles.filterChipTextActive]}>
                All Courses
              </Text>
            </TouchableOpacity>

            {courses.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={[styles.filterChip, selectedCourse === c.name && styles.filterChipActive]}
                onPress={() => setSelectedCourse(c.name)}
              >
                <Text style={[styles.filterChipText, selectedCourse === c.name && styles.filterChipTextActive]}>
                  {c.name.split('&')[0].trim()}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {user?.role === 'alumni' && (
            <TouchableOpacity
              style={styles.shareBtn}
              onPress={() => navigation.navigate('CreatePost')}
              activeOpacity={0.8}
            >
              <Ionicons name="create-outline" size={16} color="#FFFFFF" />
              <Text style={styles.shareBtnText}>Share Story</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Post List */}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.secondary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.secondary]} />}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onPressComments={(post) => navigation.navigate('PostDetail', { post })}
              onOpenChat={(partner) => navigation.navigate('Chat', { partner })}
              onDeletePost={handleDeletePost}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="newspaper-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No Stories for this Course</Text>
              <Text style={styles.emptySub}>Alumni will post practical tips and field stories here.</Text>
            </View>
          }
        />
      )}

      {/* Account Switcher Modal */}
      <QuickAccountSelector
        visible={switcherVisible}
        onClose={() => {
          setSwitcherVisible(false);
          loadPosts();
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
  filterWrap: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
  },
  filterHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: 14,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
    marginLeft: 6,
  },
  shareBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: '#DBEAFE',
    borderColor: '#93C5FD',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: '#1D4ED8',
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 30,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 60,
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
    marginTop: 4,
  },
});
