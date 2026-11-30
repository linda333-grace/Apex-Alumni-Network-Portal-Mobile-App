// src/components/PostCard.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Share, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme/colors';
import CourseBadge from './CourseBadge';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function PostCard({ post, onPressComments, onOpenChat, onDeletePost }) {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(post.is_liked_by_me);
  const [likesCount, setLikesCount] = useState(post.likes_count || 0);
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (!user || isLiking) return;
    setIsLiking(true);
    // Optimistic update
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
      // Revert on error
      setIsLiked(!nextLiked);
      setLikesCount((prev) => (!nextLiked ? prev + 1 : Math.max(0, prev - 1)));
    } finally {
      setIsLiking(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        title: post.title,
        message: `[Apex Vocational Alumni Story]\n"${post.title}"\nBy ${post.author_name} (${post.course})\n\n${post.content}\n\nShared from Apex Vocational Alumni Portal`,
      });
    } catch (error) {
      console.warn('Share error:', error);
    }
  };

  const handleWhatsApp = () => {
    if (!post.author_whatsapp) {
      Alert.alert('No WhatsApp', 'This alumni has not provided a WhatsApp contact.');
      return;
    }
    const cleanNum = post.author_whatsapp.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello ${post.author_name}, I am a student at Apex Vocational Institute. I read your post "${post.title}" on the Alumni Portal and would love to connect!`
    );
    Linking.openURL(`https://wa.me/${cleanNum}?text=${text}`).catch(() => {
      Alert.alert('Error', 'Unable to open WhatsApp.');
    });
  };

  return (
    <View style={styles.card}>
      {/* Author Header */}
      <View style={styles.header}>
        <Image
          source={{ uri: post.author_avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400' }}
          style={styles.avatar}
        />
        <View style={styles.authorInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.authorName}>{post.author_name}</Text>
            {post.author_role === 'alumni' && (
              <View style={styles.alumniBadge}>
                <Ionicons name="checkmark-circle" size={12} color="#059669" />
                <Text style={styles.alumniBadgeText}>Alumni</Text>
              </View>
            )}
          </View>
          <Text style={styles.authorRole}>
            {post.author_job_title
              ? `${post.author_job_title}${post.author_company ? ` at ${post.author_company}` : ''}`
              : 'Vocational Graduate'}
          </Text>
          <View style={styles.metaRow}>
            <CourseBadge course={post.course} size="small" />
            <Text style={styles.dot}>•</Text>
            <Text style={styles.categoryTag}>{post.category || 'Experience'}</Text>
          </View>
        </View>

        {/* WhatsApp Quick Connect if alumni */}
        {post.author_whatsapp && post.author_role === 'alumni' && user?.id !== post.user_id && (
          <TouchableOpacity style={styles.whatsappBtn} onPress={handleWhatsApp} activeOpacity={0.8}>
            <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Post Content */}
      <View style={styles.contentArea}>
        <Text style={styles.title}>{post.title}</Text>
        <Text style={styles.content}>{post.content}</Text>
      </View>

      {/* Optional Attached Media */}
      {post.image_url ? (
        <Image source={{ uri: post.image_url }} style={styles.mediaImage} resizeMode="cover" />
      ) : null}

      {/* Action Footer: Like, Comment, Share, DM */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleLike} activeOpacity={0.7}>
          <Ionicons
            name={isLiked ? 'heart' : 'heart-outline'}
            size={19}
            color={isLiked ? '#EF4444' : COLORS.textSecondary}
          />
          <Text style={[styles.actionText, isLiked && styles.likedText]}>
            {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={() => onPressComments && onPressComments(post)} activeOpacity={0.7}>
          <Ionicons name="chatbubble-ellipses-outline" size={18} color={COLORS.textSecondary} />
          <Text style={styles.actionText}>
            {post.comments_count || 0} Comments
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={handleShare} activeOpacity={0.7}>
          <Ionicons name="share-social-outline" size={18} color={COLORS.textSecondary} />
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>

        {user?.id !== post.user_id && onOpenChat && (
          <TouchableOpacity
            style={[styles.actionBtn, styles.dmBtn]}
            onPress={() =>
              onOpenChat({
                id: post.user_id,
                name: post.author_name,
                avatar: post.author_avatar,
                course: post.course,
                role: post.author_role || 'alumni',
                whatsapp: post.author_whatsapp,
              })
            }
            activeOpacity={0.7}
          >
            <Ionicons name="paper-plane-outline" size={17} color={COLORS.primary} />
            <Text style={[styles.actionText, { color: COLORS.primary, fontWeight: '700' }]}>DM</Text>
          </TouchableOpacity>
        )}

        {user?.id === post.user_id && onDeletePost && (
          <TouchableOpacity
            style={[styles.actionBtn, { marginLeft: 'auto' }]}
            onPress={() => onDeletePost(post)}
            activeOpacity={0.7}
          >
            <Ionicons name="trash-outline" size={16} color="#DC2626" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  authorInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  alumniBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    gap: 2,
  },
  alumniBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  authorRole: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
    marginBottom: 5,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },
  categoryTag: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  whatsappBtn: {
    backgroundColor: COLORS.whatsapp,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  contentArea: {
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 22,
    marginBottom: 6,
  },
  content: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 21,
  },
  mediaImage: {
    width: '100%',
    height: 190,
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: '#F1F5F9',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  dmBtn: {
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  likedText: {
    color: '#EF4444',
  },
});
