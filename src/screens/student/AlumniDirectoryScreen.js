// src/screens/student/AlumniDirectoryScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import HeaderBar from '../../components/HeaderBar';
import AlumniMentorCard from '../../components/AlumniMentorCard';
import QuickAccountSelector from '../../components/QuickAccountSelector';

export default function AlumniDirectoryScreen({ navigation }) {
  const { user } = useAuth();
  const [alumni, setAlumni] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [switcherVisible, setSwitcherVisible] = useState(false);

  const loadCourses = async () => {
    try {
      const res = await api.getCourses();
      if (res && res.success) setCourses(res.courses);
    } catch (err) {
      console.warn('Load courses error:', err);
    }
  };

  const loadAlumni = useCallback(async () => {
    try {
      const params = {};
      if (selectedCourse !== 'All') params.course = selectedCourse;
      if (search.trim()) params.search = search.trim();
      const res = await api.getAlumni(params);
      if (res && res.success) setAlumni(res.alumni);
    } catch (err) {
      console.warn('Load alumni directory error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCourse, search]);

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    setLoading(true);
    const timeout = setTimeout(() => {
      loadAlumni();
    }, 200);
    return () => clearTimeout(timeout);
  }, [loadAlumni]);

  const onRefresh = () => {
    setRefreshing(true);
    loadAlumni();
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Alumni Directory"
        onOpenSwitcher={() => setSwitcherVisible(true)}
        navigation={navigation}
      />

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by mentor name, company, or skills..."
            placeholderTextColor={COLORS.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Course Filter */}
      <View style={styles.filterWrap}>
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
      </View>

      {/* Directory List */}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.secondary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={alumni}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.secondary]} />}
          renderItem={({ item }) => (
            <AlumniMentorCard
              alumni={item}
              onOpenChat={(partner) => navigation.navigate('Chat', { partner })}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="people-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No Alumni Found</Text>
              <Text style={styles.emptySub}>Try searching for another keyword or selecting All Courses.</Text>
            </View>
          }
        />
      )}

      {/* Account Switcher */}
      <QuickAccountSelector
        visible={switcherVisible}
        onClose={() => {
          setSwitcherVisible(false);
          loadAlumni();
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
  searchWrap: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  filterWrap: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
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
    backgroundColor: '#EFF6FF',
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
