// src/screens/shared/MessagesListScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import HeaderBar from '../../components/HeaderBar';
import CourseBadge from '../../components/CourseBadge';
import QuickAccountSelector from '../../components/QuickAccountSelector';

export default function MessagesListScreen({ navigation }) {
  const { user, isAlumni } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [switcherVisible, setSwitcherVisible] = useState(false);

  // New Chat Modal state
  const [newChatModalVisible, setNewChatModalVisible] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [searchUserQuery, setSearchUserQuery] = useState('');

  const loadConversations = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.getConversations(user.id);
      if (res && res.success) {
        setConversations(res.conversations);
      }
    } catch (err) {
      console.warn('Load conversations error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadConversations();
    const interval = setInterval(loadConversations, 8000);
    return () => clearInterval(interval);
  }, [loadConversations]);

  const onRefresh = () => {
    setRefreshing(true);
    loadConversations();
  };

  const openNewChatModal = async () => {
    setNewChatModalVisible(true);
    setSearchUserQuery('');
    setLoadingUsers(true);
    try {
      const res = await api.getDemoUsers();
      if (res && res.success) {
        // Exclude current user
        setAvailableUsers(res.users.filter((u) => u.id !== user?.id));
      }
    } catch (err) {
      console.warn('Error loading users for chat:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const filteredUsers = availableUsers.filter((u) => {
    if (!searchUserQuery.trim()) return true;
    const q = searchUserQuery.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.course?.toLowerCase().includes(q) ||
      u.company?.toLowerCase().includes(q) ||
      u.job_title?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  });

  const handleStartChatWithUser = (targetUser) => {
    setNewChatModalVisible(false);
    navigation.navigate('Chat', { partner: targetUser });
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Direct Messages"
        onOpenSwitcher={() => setSwitcherVisible(true)}
        navigation={navigation}
      />

      {/* Top Action Bar */}
      <View style={styles.actionBar}>
        <Text style={styles.actionBarTitle}>
          {conversations.length} Active {conversations.length === 1 ? 'Conversation' : 'Conversations'}
        </Text>
        <TouchableOpacity
          style={styles.newChatBtn}
          onPress={openNewChatModal}
          activeOpacity={0.8}
        >
          <Ionicons name="chatbubble-ellipses" size={16} color="#FFFFFF" />
          <Text style={styles.newChatBtnText}>New Message</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={isAlumni ? COLORS.accent : COLORS.secondary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.chatRow}
              onPress={() => navigation.navigate('Chat', { partner: item })}
              activeOpacity={0.7}
            >
              <Image
                source={{ uri: item.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400' }}
                style={styles.avatar}
              />
              <View style={styles.chatInfo}>
                <View style={styles.rowTop}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.timeText}>
                    {item.last_message_time
                      ? new Date(item.last_message_time).toLocaleDateString([], { month: 'short', day: 'numeric' })
                      : ''}
                  </Text>
                </View>

                <View style={styles.roleWrap}>
                  <View style={[styles.rolePill, item.role === 'alumni' ? styles.alumniPill : styles.studentPill]}>
                    <Text style={[styles.roleText, item.role === 'alumni' ? styles.alumniText : styles.studentText]}>
                      {item.role === 'alumni' ? 'Alumni' : 'Student'}
                    </Text>
                  </View>
                  <CourseBadge course={item.course} size="small" />
                </View>

                <Text style={styles.lastMessage} numberOfLines={1}>
                  {item.last_message || 'Tap to chat'}
                </Text>
              </View>

              {item.unread_count > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{item.unread_count}</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="chatbubbles-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No Messages Yet</Text>
              <Text style={styles.emptySub}>
                Connect with mentors or students directly via in-app messaging or browse profiles.
              </Text>

              <View style={styles.emptyBtnRow}>
                <TouchableOpacity
                  style={styles.startChatPrimaryBtn}
                  onPress={openNewChatModal}
                  activeOpacity={0.8}
                >
                  <Ionicons name="chatbubble-ellipses" size={16} color="#FFFFFF" />
                  <Text style={styles.startChatPrimaryText}>Start New Chat</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.browseDirBtn}
                  onPress={() => navigation.navigate('AlumniDirectory')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="people-outline" size={16} color={COLORS.primary} />
                  <Text style={styles.browseDirText}>Browse Alumni</Text>
                </TouchableOpacity>
              </View>
            </View>
          }
        />
      )}

      {/* New Message Directory Picker Modal */}
      <Modal
        visible={newChatModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setNewChatModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>New Conversation</Text>
                <Text style={styles.modalSub}>Select a vocational trainee or alumni to message</Text>
              </View>
              <TouchableOpacity
                onPress={() => setNewChatModalVisible(false)}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Search Input */}
            <View style={styles.searchWrap}>
              <Ionicons name="search" size={18} color={COLORS.textTertiary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by name, course, company..."
                placeholderTextColor={COLORS.textTertiary}
                value={searchUserQuery}
                onChangeText={setSearchUserQuery}
                autoCorrect={false}
              />
              {searchUserQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchUserQuery('')}>
                  <Ionicons name="close-circle" size={18} color={COLORS.textTertiary} />
                </TouchableOpacity>
              )}
            </View>

            {loadingUsers ? (
              <ActivityIndicator size="large" color={COLORS.primary} style={{ marginVertical: 30 }} />
            ) : (
              <FlatList
                data={filteredUsers}
                keyExtractor={(u) => u.id.toString()}
                contentContainerStyle={{ paddingBottom: 20 }}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.userPickRow}
                    onPress={() => handleStartChatWithUser(item)}
                    activeOpacity={0.7}
                  >
                    <Image
                      source={{ uri: item.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400' }}
                      style={styles.pickAvatar}
                    />
                    <View style={styles.pickInfo}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={styles.pickName}>{item.name}</Text>
                        <View style={[styles.rolePill, item.role === 'alumni' ? styles.alumniPill : styles.studentPill]}>
                          <Text style={[styles.roleText, item.role === 'alumni' ? styles.alumniText : styles.studentText]}>
                            {item.role === 'alumni' ? 'Alumni' : 'Student'}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.pickSub} numberOfLines={1}>
                        {item.role === 'alumni'
                          ? (item.job_title ? `${item.job_title}${item.company ? ` at ${item.company}` : ''}` : 'Vocational Alumni')
                          : (item.current_level ? `${item.current_level} Trainee` : 'Vocational Student')}
                      </Text>
                      <CourseBadge course={item.course} size="small" style={{ marginTop: 3 }} />
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={COLORS.textTertiary} />
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View style={{ padding: 30, alignItems: 'center' }}>
                    <Ionicons name="people-outline" size={36} color={COLORS.textTertiary} />
                    <Text style={{ marginTop: 8, color: COLORS.textSecondary, fontSize: 13 }}>
                      No matching trainees or alumni found.
                    </Text>
                  </View>
                }
              />
            )}
          </View>
        </View>
      </Modal>

      {/* Account Switcher */}
      <QuickAccountSelector
        visible={switcherVisible}
        onClose={() => {
          setSwitcherVisible(false);
          loadConversations();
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
  listContent: {
    padding: 16,
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  chatInfo: {
    flex: 1,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  timeText: {
    fontSize: 11,
    color: COLORS.textTertiary,
  },
  roleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 3,
  },
  rolePill: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  alumniPill: { backgroundColor: '#FEF3C7' },
  studentPill: { backgroundColor: '#DBEAFE' },
  roleText: { fontSize: 10, fontWeight: '700' },
  alumniText: { color: '#92400E' },
  studentText: { color: '#1E40AF' },
  lastMessage: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  unreadBadge: {
    backgroundColor: COLORS.accent,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  unreadText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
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
    paddingHorizontal: 30,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  actionBarTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  newChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 6,
  },
  newChatBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
  },
  startChatPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  startChatPrimaryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  browseDirBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  browseDirText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  modalSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  userPickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  pickAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  pickInfo: {
    flex: 1,
  },
  pickName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  pickSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
});
