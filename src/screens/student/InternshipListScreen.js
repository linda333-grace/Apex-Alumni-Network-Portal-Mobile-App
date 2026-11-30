// src/screens/student/InternshipListScreen.js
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
import InternshipCard from '../../components/InternshipCard';
import QuickAccountSelector from '../../components/QuickAccountSelector';

export default function InternshipListScreen({ navigation }) {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [switcherVisible, setSwitcherVisible] = useState(false);

  // Apply Modal
  const [applyModalVisible, setApplyModalVisible] = useState(false);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [phone, setPhone] = useState(user?.phone || user?.whatsapp || '');
  const [isApplying, setIsApplying] = useState(false);

  const loadCourses = async () => {
    try {
      const res = await api.getCourses();
      if (res && res.success) setCourses(res.courses);
    } catch (err) {
      console.warn('Load courses error:', err);
    }
  };

  const loadInternships = useCallback(async () => {
    try {
      const params = { student_id: user?.id };
      if (selectedCourse !== 'All') params.course = selectedCourse;
      const res = await api.getInternships(params);
      if (res && res.success) setInternships(res.internships);
    } catch (err) {
      console.warn('Load internships error:', err);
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
    loadInternships();
  }, [loadInternships]);

  const onRefresh = () => {
    setRefreshing(true);
    loadInternships();
  };

  const handleOpenApply = (intern) => {
    setSelectedInternship(intern);
    setCoverLetter(
      `I am applying for the ${intern.title} role at ${intern.company_name}. I have practical workshop experience in ${intern.course} and I am eager to contribute effectively on-site.`
    );
    setPhone(user?.phone || user?.whatsapp || '');
    setApplyModalVisible(true);
  };

  const handleSubmitApplication = async () => {
    if (!selectedInternship || !user) return;
    setIsApplying(true);
    try {
      const res = await api.applyInternship({
        internship_id: selectedInternship.id,
        applicant_id: user.id,
        student_name: user.name,
        student_email: user.email,
        cover_letter: coverLetter.trim(),
        phone: phone.trim(),
      });

      setIsApplying(false);
      if (res && res.success) {
        setApplyModalVisible(false);
        Alert.alert('Application Submitted!', `Your application for ${selectedInternship.title} has been forwarded to the alumni poster.`);
        loadInternships();
      } else {
        Alert.alert('Error', res?.error || 'Could not submit application.');
      }
    } catch (err) {
      setIsApplying(false);
      Alert.alert('Error', err.message);
    }
  };

  const handleDeleteInternship = (intern) => {
    Alert.alert(
      'Delete Listing',
      `Are you sure you want to remove "${intern.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await api.deleteInternship(intern.id);
              if (res && res.success) {
                Alert.alert('Deleted', 'Opportunity listing has been removed.');
                loadInternships();
              } else {
                Alert.alert('Error', res?.error || 'Could not delete listing.');
              }
            } catch (err) {
              Alert.alert('Error', err.message);
            }
          },
        },
      ]
    );
  };

  const handleToggleStatus = async (intern) => {
    const newStatus = intern.status === 'active' ? 'closed' : 'active';
    try {
      const res = await api.toggleInternshipStatus(intern.id, newStatus);
      if (res && res.success) {
        loadInternships();
      } else {
        Alert.alert('Error', res?.error || 'Could not update status.');
      }
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Internships & Attachments"
        onOpenSwitcher={() => setSwitcherVisible(true)}
        navigation={navigation}
      />

      {/* Course Filter & Alumni Post Button */}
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
              onPress={() => navigation.navigate('CreateInternship')}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.createBtnText}>Post Listing</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Internship List */}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.secondary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={internships}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.secondary]} />}
          renderItem={({ item }) => (
            <InternshipCard
              internship={item}
              onApply={handleOpenApply}
              onViewApplications={(intern) =>
                navigation.navigate('ManageApplications', { tab: 'internship', internshipId: intern.id })
              }
              onOpenChat={(partner) => navigation.navigate('Chat', { partner })}
              onDeleteInternship={handleDeleteInternship}
              onToggleStatus={handleToggleStatus}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="briefcase-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No Internships for this Course</Text>
              <Text style={styles.emptySub}>Alumni will post attachment positions and apprenticeships here.</Text>
            </View>
          }
        />
      )}

      {/* Application Modal */}
      <Modal visible={applyModalVisible} transparent animationType="slide" onRequestClose={() => setApplyModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Apply for Opportunity</Text>
              <TouchableOpacity onPress={() => setApplyModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            {selectedInternship && (
              <View style={styles.programRef}>
                <Text style={styles.refTitle}>{selectedInternship.title}</Text>
                <Text style={styles.refCompany}>{selectedInternship.company_name} • {selectedInternship.location}</Text>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Contact Phone / WhatsApp *</Text>
              <TextInput
                style={styles.modalInput}
                value={phone}
                onChangeText={setPhone}
                placeholder="e.g. +256771122334"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Cover Note / Practical Skills *</Text>
              <TextInput
                style={[styles.modalInput, { height: 90, textAlignVertical: 'top' }]}
                value={coverLetter}
                onChangeText={setCoverLetter}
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
          loadInternships();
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
    backgroundColor: COLORS.secondary,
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
    backgroundColor: '#D1FAE5',
    borderColor: '#6EE7B7',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: '#065F46',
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
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  refCompany: {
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
    backgroundColor: COLORS.primary,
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
