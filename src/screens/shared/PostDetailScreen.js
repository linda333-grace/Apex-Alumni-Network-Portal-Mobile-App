// src/screens/shared/PostDetailScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import CourseBadge from '../../components/CourseBadge';

export default function PostDetailScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { post } = route.params;
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes_count || 0);
  const [isLiked, setIsLiked] = useState(post.is_liked_by_me);

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = async () => {
    try {
      const res = await api.getComments(post.id);
      if (res && res.success) {
        setComments(res.comments);
      }
    } catch (err) {
      console.warn('Load comments error:', err);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleLike = async () => {
    if (!user) return;
    const nextLiked = !isLiked;
    setIsLiked(nextLiked);
    setLikesCount((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));

    try {
      const res = await api.toggleLike(post.id, user.id);
      if (res && res.success) {
        setIsLiked(res.is_liked);
        setLikesCount(res.likes_count);
      }
    } catch (err) {
      setIsLiked(!nextLiked);
      setLikesCount((prev) => (!nextLiked ? prev + 1 : Math.max(0, prev - 1)));
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    setIsSubmitting(true);

    try {
      const res = await api.addComment(post.id, user.id, commentText.trim());
      setIsSubmitting(false);
      if (res && res.success) {
        setComments((prev) => [...prev, res.comment]);
        setCommentText('');
      } else {
        Alert.alert('Error', res?.error || 'Could not post comment.');
      }
    } catch (err) {
      setIsSubmitting(false);
      Alert.alert('Error', err.message);
    }
  };

  const handleWhatsApp = () => {
    if (!post.author_whatsapp) {
      Alert.alert('No WhatsApp', 'This alumni has not added a WhatsApp contact.');
      return;
    }
    const cleanNum = post.author_whatsapp.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello ${post.author_name}, I read your post "${post.title}" on the Apex Vocational Alumni Portal and would love to connect!`
    );
    Linking.openURL(`https://wa.me/${cleanNum}?text=${text}`).catch(() => {
      Alert.alert('Error', 'Unable to open WhatsApp.');
    });
  };

  const handleDeletePost = () => {
    Alert.alert('Delete Post', 'Are you sure you want to remove this experience post from the community feed?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await api.deletePost(post.id, user.id);
            if (res && res.success) {
              Alert.alert('Deleted', 'Post removed successfully.');
              navigation.goBack();
            } else {
              Alert.alert('Error', res?.error || 'Could not delete post.');
            }
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  };

  const isAuthor = user?.id === post.user_id;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets?.top || 0, 16) + 4 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Alumni Story & Discussion</Text>

        {isAuthor && (
          <TouchableOpacity onPress={handleDeletePost} style={{ padding: 6 }}>
            <Ionicons name="trash-outline" size={20} color="#DC2626" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Post Card Details */}
        <View style={styles.card}>
          <View style={styles.authorRow}>
            <Image
              source={{ uri: post.author_avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400' }}
              style={styles.avatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.authorName}>{post.author_name}</Text>
              <Text style={styles.authorRole}>
                {post.author_job_title} {post.author_company ? `• ${post.author_company}` : ''}
              </Text>
              <CourseBadge course={post.course} size="small" style={{ marginTop: 4 }} />
            </View>

            {/* Quick Actions in Author Row */}
            {!isAuthor && (
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                {post.author_whatsapp && (
                  <TouchableOpacity style={styles.waIconBtn} onPress={handleWhatsApp} activeOpacity={0.8}>
                    <Ionicons name="logo-whatsapp" size={17} color="#FFFFFF" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.dmIconBtn}
                  onPress={() =>
                    navigation.navigate('Chat', {
                      partner: {
                        id: post.user_id,
                        name: post.author_name,
                        avatar: post.author_avatar,
                        course: post.course,
                        role: post.author_role || 'alumni',
                        whatsapp: post.author_whatsapp,
                      },
                    })
                  }
                  activeOpacity={0.8}
                >
                  <Ionicons name="chatbubble-outline" size={16} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            )}
          </View>

          <Text style={styles.title}>{post.title}</Text>
          <Text style={styles.content}>{post.content}</Text>

          {post.image_url ? (
            <Image source={{ uri: post.image_url }} style={styles.postImage} resizeMode="cover" />
          ) : null}

          {/* Like button in post */}
          <View style={styles.statsBar}>
            <TouchableOpacity style={styles.likeBtn} onPress={handleLike} activeOpacity={0.7}>
              <Ionicons
                name={isLiked ? 'heart' : 'heart-outline'}
                size={20}
                color={isLiked ? '#EF4444' : COLORS.textSecondary}
              />
              <Text style={[styles.likeText, isLiked && { color: '#EF4444' }]}>
                {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.commentCountText}>{comments.length} Comments</Text>
          </View>
        </View>

        {/* Comments Section */}
        <Text style={styles.commentsSectionTitle}>COMMUNITY DISCUSSION</Text>

        {loadingComments ? (
          <ActivityIndicator size="small" color={COLORS.accent} style={{ marginTop: 20 }} />
        ) : comments.length === 0 ? (
          <View style={styles.emptyComments}>
            <Text style={styles.emptyCommentsText}>No comments yet. Be the first to ask a question or leave feedback!</Text>
          </View>
        ) : (
          comments.map((c) => (
            <View key={c.id} style={styles.commentCard}>
              <Image source={{ uri: c.author_avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400' }} style={styles.commentAvatar} />
              <View style={styles.commentContent}>
                <View style={styles.commentAuthorRow}>
                  <Text style={styles.commentAuthorName}>{c.author_name}</Text>
                  <View style={[styles.roleTag, c.author_role === 'alumni' ? styles.alumniTag : styles.studentTag]}>
                    <Text style={[styles.roleTagText, c.author_role === 'alumni' ? styles.alumniTagText : styles.studentTagText]}>
                      {c.author_role === 'alumni' ? 'Alumni' : 'Student'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.commentText}>{c.comment_text}</Text>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Input Bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.commentInput}
          placeholder="Write a comment or ask a question..."
          placeholderTextColor={COLORS.textTertiary}
          value={commentText}
          onChangeText={setCommentText}
        />
        <TouchableOpacity
          style={[styles.sendBtn, !commentText.trim() && styles.sendBtnDisabled]}
          onPress={handleAddComment}
          disabled={!commentText.trim() || isSubmitting}
          activeOpacity={0.8}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Ionicons name="send" size={16} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  scroll: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
    ...SHADOWS.card,
  },
  authorRow: {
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
  authorName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  authorRole: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  waIconBtn: {
    backgroundColor: COLORS.whatsapp,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dmIconBtn: {
    backgroundColor: '#F1F5F9',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 23,
    marginBottom: 8,
  },
  content: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 22,
    marginBottom: 12,
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 14,
    backgroundColor: '#F1F5F9',
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  likeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  likeText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  commentCountText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  commentsSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  commentCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  commentAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 10,
  },
  commentContent: {
    flex: 1,
  },
  commentAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  commentAuthorName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  roleTag: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  alumniTag: { backgroundColor: '#FEF3C7' },
  studentTag: { backgroundColor: '#DBEAFE' },
  roleTagText: { fontSize: 9, fontWeight: '700' },
  alumniTagText: { color: '#92400E' },
  studentTagText: { color: '#1E40AF' },
  commentText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  emptyComments: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyCommentsText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 13,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#CBD5E1',
  },
});
