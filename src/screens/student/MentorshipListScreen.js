// src/screens/student/MentorshipListScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import HeaderBar from '../../components/HeaderBar';
import MentorshipCard from '../../components/MentorshipCard';
import QuickAccountSelector from '../../components/QuickAccountSelector';

export default function MentorshipListScreen({ navigation }) {
  const { user } = useAuth();
  const [programs, setPrograms] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [switcherVisible, setSwitcherVisible] = useState(false);

  // Application Modal
  const [applyModalVisible, setApplyModalVisible] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [statement, setStatement] = useState('');
  const [goals, setGoals] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  const loadCourses = async () => {
    try {
      const res = await api.getCourses();
      if (res && res.success) setCourses(res.courses);
    } catch (err) {
      console.warn('Load courses error:', err);
    }
  };

  const loadPrograms = useCallback(async () => {
    try {
      const params = { student_id: user?.id };
      if (selectedCourse !== 'All') params.course = selectedCourse;
      const res = await api.getMentorshipPrograms(params);
      if (res && res.success) setPrograms(res.programs);
    } catch (err) {
      console.warn('Load mentorship programs error:', err);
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
    loadPrograms();
  }, [loadPrograms]);

  const onRefresh = () => {
    setRefreshing(true);
    loadPrograms();
  };

  const handleOpenApply = (prog) => {
    setSelectedProgram(prog);
    setStatement(
      `I am a passionate ${user?.course || 'vocational'} trainee seeking to sharpen my practical competencies under your guidance.`
    );
    setGoals('Prepare for my upcoming industrial assessment and master commercial site standards.');
    setApplyModalVisible(true);
  };

  const handleSubmitApplication = async () => {
    if (!statement.trim()) {
      Alert.alert('Missing Info', 'Please enter your statement or motivation for joining.');
      return;
    }

    setIsApplying(true);
    try {
      const res = await api.applyMentorship({
        program_id: selectedProgram.id,
        student_id: user.id,
        mentor_id: selectedProgram.mentor_id,
        message: statement.trim(),
        year_of_study: user?.current_level || 'Year 2 - Advanced',
        goals: goals.trim(),
      });

      setIsApplying(false);
      if (res && res.success) {
        setApplyModalVisible(false);
        Alert.alert('Application Submitted!', 'Your mentor has been notified. You can also reach out to them directly on WhatsApp or DM.');
        loadPrograms();
      } else {
        Alert.alert('Error', res?.error || 'Could not submit application.');
      }
    } catch (err) {
      setIsApplying(false);
      Alert.alert('Error', err.message);
    }
  };

  const handleDeleteProgram = (prog) => {
    Alert.alert(
      'Delete Program',
      `Are you sure you want to delete "${prog.title}"? All applicant records will also be removed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await api.deleteMentorshipProgram(prog.id);
              if (res && res.success) {
                Alert.alert('Deleted', 'Mentorship program has been removed.');
                loadPrograms();
              } else {
                Alert.alert('Error', res?.error || 'Could not delete program.');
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
        title="Mentorship Programs"
        onOpenSwitcher={() => setSwitcherVisible(true)}
        navigation={navigation}
      />

      {/* Course Filter Pills & Post Button for Alumni */}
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
              style={styles.createBtn}
              onPress={() => navigation.navigate('CreateMentorship')}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.createBtnText}>Post Program</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Program List */}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.accent} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={programs}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.accent]} />}
          renderItem={({ item }) => (
            <MentorshipCard
              program={item}
              onApply={handleOpenApply}
              onViewApplications={(prog) =>
                navigation.navigate('ManageApplications', { tab: 'mentorship', programId: prog.id })
              }
              onOpenChat={(partner) => navigation.navigate('Chat', { partner })}
              onDeleteProgram={handleDeleteProgram}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="ribbon-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No Programs for this Course</Text>
              <Text style={styles.emptySub}>Alumni mentors will post structured guidance programs here.</Text>
            </View>
          }
        />
      )}

      {/* Apply Modal */}
      <Modal visible={applyModalVisible} transparent animationType="slide" onRequestClose={() => setApplyModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Apply for Mentorship</Text>
              <TouchableOpacity onPress={() => setApplyModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            {selectedProgram && (
              <View style={styles.programRef}>
                <Text style={styles.refTitle}>{selectedProgram.title}</Text>
                <Text style={styles.refMentor}>Mentor: {selectedProgram.mentor_name} • {selectedProgram.mentor_company}</Text>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Why do you want to join this program? *</Text>
              <TextInput
                style={[styles.modalInput, { height: 85, textAlignVertical: 'top' }]}
                value={statement}
                onChangeText={setStatement}
                multiline
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Specific Vocational Goals</Text>
              <TextInput
                style={[styles.modalInput, { height: 65, textAlignVertical: 'top' }]}
                value={goals}
                onChangeText={setGoals}
                multiline
              />
            </View>

            <TouchableOpacity
              style={styles.modalSubmitBtn}
              onPress={handleSubmitApplication}
              disabled={isApplying}
              activeOpacity={0.8}
            >
              {isApplying ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.modalSubmitBtnText}>Submit Application</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Account Switcher */}
      <QuickAccountSelector
        visible={switcherVisible}
        onClose={() => {
          setSwitcherVisible(false);
          loadPrograms();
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
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
    marginLeft: 6,
  },
  createBtnText: {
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
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: '#92400E',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    ...SHADOWS.modal,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  programRef: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  refTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  refMentor: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    color: COLORS.textPrimary,
    backgroundColor: '#F8FAFC',
  },
  modalSubmitBtn: {
    backgroundColor: COLORS.accent,
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  modalSubmitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
