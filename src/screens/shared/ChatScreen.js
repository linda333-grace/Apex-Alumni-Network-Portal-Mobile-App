// src/screens/shared/ChatScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Linking,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export default function ChatScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { partner } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [otherUser, setOtherUser] = useState(partner || {});
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const flatListRef = useRef(null);

  useEffect(() => {
    loadThread();
    const interval = setInterval(loadThread, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadThread = async () => {
    if (!user || !partner?.id) return;
    try {
      const res = await api.getThread(user.id, partner.id);
      if (res && res.success) {
        setMessages(res.messages);
        if (res.other_user) setOtherUser(res.other_user);
      }
    } catch (err) {
      console.warn('Load thread error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    const msgContent = text.trim();
    setText('');
    setSending(true);

    // Optimistic message
    const tempMsg = {
      id: Date.now(),
      sender_id: user.id,
      receiver_id: partner.id,
      message: msgContent,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMsg]);

    try {
      const res = await api.sendMessage(user.id, partner.id, msgContent);
      if (!res || !res.success) {
        Alert.alert('Message Failed', 'Could not deliver message.');
      } else {
        loadThread();
      }
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSending(false);
    }
  };

  const handleWhatsApp = () => {
    if (!otherUser?.whatsapp && !otherUser?.phone) {
      Alert.alert('No WhatsApp', 'No WhatsApp number available for this contact.');
      return;
    }
    const rawNum = otherUser.whatsapp || otherUser.phone;
    const clean = rawNum.replace(/[^0-9]/g, '');
    const defaultText = encodeURIComponent(
      `Hello ${otherUser.name}, connecting from Apex Vocational Alumni Portal.`
    );
    Linking.openURL(`https://wa.me/${clean}?text=${defaultText}`).catch(() => {
      Alert.alert('Error', 'Could not launch WhatsApp.');
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      style={styles.container}
    >
      {/* Chat Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets?.top || 0, 14) + 6 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <Image
          source={{ uri: otherUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400' }}
          style={styles.avatar}
        />

        <View style={styles.headerInfo}>
          <Text style={styles.headerName} numberOfLines={1}>{otherUser?.name || 'Contact'}</Text>
          <Text style={styles.headerRole} numberOfLines={1}>
            {otherUser?.role === 'alumni'
              ? (otherUser?.job_title ? `${otherUser.job_title}${otherUser.company ? ` @ ${otherUser.company}` : ''}` : 'Alumni Mentor')
              : (otherUser?.current_level ? `${otherUser.current_level} Trainee` : 'Current Student')}
            {otherUser?.course ? ` • ${otherUser.course.split('&')[0].trim()}` : ''}
          </Text>
        </View>

        {/* WhatsApp Direct Shortcut */}
        {(otherUser?.whatsapp || otherUser?.phone) && (
          <TouchableOpacity style={styles.whatsappBtn} onPress={handleWhatsApp} activeOpacity={0.8}>
            <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Messages Feed */}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => {
            const isMe = item.sender_id === user?.id;
            return (
              <View style={[styles.bubbleWrap, isMe ? styles.bubbleRight : styles.bubbleLeft]}>
                <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
                  <Text style={[styles.msgText, isMe ? styles.msgTextMe : styles.msgTextThem]}>
                    {item.message}
                  </Text>
                  <Text style={[styles.timeText, isMe ? styles.timeMe : styles.timeThem]}>
                    {item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </Text>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons name="chatbubbles-outline" size={44} color={COLORS.textTertiary} />
              <Text style={styles.emptyText}>Start a direct message conversation with {otherUser?.name}!</Text>
            </View>
          }
        />
      )}

      {/* Message Input */}
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.textInput}
          placeholder={`Message ${otherUser?.name || ''}...`}
          placeholderTextColor={COLORS.textTertiary}
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity
          style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!text.trim() || sending}
          activeOpacity={0.8}
        >
          <Ionicons name="send" size={16} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: 6,
    marginRight: 6,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 10,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  headerRole: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  whatsappBtn: {
    backgroundColor: COLORS.whatsapp,
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  messageList: {
    padding: 16,
    paddingBottom: 24,
  },
  bubbleWrap: {
    marginVertical: 4,
    flexDirection: 'row',
  },
  bubbleRight: {
    justifyContent: 'flex-end',
  },
  bubbleLeft: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 16,
  },
  bubbleMe: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  msgText: {
    fontSize: 14,
    lineHeight: 19,
  },
  msgTextMe: {
    color: '#FFFFFF',
  },
  msgTextThem: {
    color: COLORS.textPrimary,
  },
  timeText: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  timeMe: {
    color: '#94A3B8',
  },
  timeThem: {
    color: COLORS.textTertiary,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#CBD5E1',
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 40,
  },
});
