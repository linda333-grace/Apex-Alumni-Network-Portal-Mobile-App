// src/screens/alumni/CreatePostScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const CATEGORIES = [
  'Field Experience',
  'Career Journey & Field Insight',
  'Technical Expertise & Practical Tips',
  'Workshop Standards & Safety',
  'Industrial Attachment Advice',
];

export default function CreatePostScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [course, setCourse] = useState(user?.course || '');
  const [courses, setCourses] = useState([]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [imageUrl, setImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCoursePicker, setShowCoursePicker] = useState(false);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const res = await api.getCourses();
      if (res && res.success && res.courses) {
        setCourses(res.courses);
        if (!course && res.courses.length > 0) {
          setCourse(res.courses[0].name);
        }
      }
    } catch (err) {
      console.warn('Load courses error:', err);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim() || !course) {
      Alert.alert('Missing Fields', 'Please provide a title, experience story, and select the related vocational course.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.createPost({
        user_id: user.id,
        title: title.trim(),
        content: content.trim(),
        course,
        category,
        image_url: imageUrl.trim() || null,
      });

      setIsSubmitting(false);
      if (res && res.success) {
        Alert.alert('Published!', 'Your vocational experience post has been shared with students and fellow alumni.');
        navigation.goBack();
      } else {
        Alert.alert('Error', res?.error || 'Failed to publish post.');
      }
    } catch (err) {
      setIsSubmitting(false);
      Alert.alert('Error', err.message || 'An error occurred.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <View style={[styles.header, { paddingTop: Math.max(insets?.top || 0, 16) + 4 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Share Alumni Experience</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.tipBox}>
            <Ionicons name="bulb-outline" size={18} color="#D97706" style={{ marginTop: 1, marginRight: 8 }} />
            <Text style={styles.tipText}>
              Share your journey from institute workshops to real industry projects. Practical advice on tools, certifications, and workplace expectations inspires current trainees!
            </Text>
          </View>

          {/* Post Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Post Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Navigating My First 3-Phase Industrial Commissioning"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Related Course */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Vocational Course *</Text>
            <TouchableOpacity
              style={styles.pickerTrigger}
              onPress={() => setShowCoursePicker(!showCoursePicker)}
              activeOpacity={0.8}
            >
              <Ionicons name="book-outline" size={16} color={COLORS.accent} style={{ marginRight: 8 }} />
              <Text style={styles.pickerText} numberOfLines={1}>{course || 'Select Course'}</Text>
              <Ionicons name={showCoursePicker ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>

            {showCoursePicker && (
              <View style={styles.dropdownList}>
                {courses.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.dropdownItem, course === c.name && styles.dropdownItemActive]}
                    onPress={() => {
                      setCourse(c.name);
                      setShowCoursePicker(false);
                    }}
                  >
                    <Text style={[styles.dropdownItemText, course === c.name && styles.dropdownItemTextActive]}>
                      {c.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Category Pills */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catChip, category === cat && styles.catChipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.catChipText, category === cat && styles.catChipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Experience Story */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Your Story & Practical Advice *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Share details of the project, challenges faced, tips for passing exams, and key skills demanded by employers..."
              value={content}
              onChangeText={setContent}
              multiline
            />
          </View>

          {/* Optional Photo URL */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Project Photo URL (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. https://images.unsplash.com/..."
              value={imageUrl}
              onChangeText={setImageUrl}
              autoCapitalize="none"
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSubmit}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons name="paper-plane-outline" size={18} color="#FFFFFF" />
                <Text style={styles.submitBtnText}>Publish Experience Post</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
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
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    lineHeight: 18,
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: '#F8FAFC',
  },
  textArea: {
    height: 130,
    textAlignVertical: 'top',
  },
  pickerTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: '#F8FAFC',
  },
  pickerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    marginTop: 6,
    maxHeight: 180,
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownItemActive: {
    backgroundColor: '#FFFBEB',
  },
  dropdownItemText: {
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  dropdownItemTextActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  catScroll: {
    flexDirection: 'row',
    marginTop: 4,
  },
  catChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
  },
  catChipActive: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  catChipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  catChipTextActive: {
    color: '#92400E',
    fontWeight: '700',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 8,
    gap: 8,
    marginTop: 10,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
