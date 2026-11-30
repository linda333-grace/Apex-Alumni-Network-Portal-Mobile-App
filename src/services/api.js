// src/services/api.js
import { Platform, NativeModules } from 'react-native';
import { storage, STORAGE_KEYS } from './storage';

export const ACTIVE_MACHINE_IP = '10.180.185.101';
export const BLACKLISTED_HOSTS = ['undefined', 'null', ''];

const isValidHost = (h) => {
  if (!h || typeof h !== 'string') return false;
  const clean = h.trim().toLowerCase();
  if (!clean || clean === 'undefined' || clean === 'null') return false;
  if (clean === 'localhost' || clean === '127.0.0.1' || clean === '::1' || clean === '[::1]') {
    return true;
  }
  return !BLACKLISTED_HOSTS.includes(clean) && !clean.startsWith('http://') && !clean.startsWith('https://');
};

const getInitialHost = () => {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname) {
    return window.location.hostname;
  }

  try {
    const scriptURL = NativeModules?.SourceCode?.scriptURL;
    if (scriptURL) {
      const match = scriptURL.match(/^(?:https?|exp|exps):\/\/([^:/]+)/);
      if (match && match[1] && isValidHost(match[1])) {
        return match[1];
      }
    }
  } catch (e) {
    // Ignore and continue to fallback host list
  }

  return ACTIVE_MACHINE_IP;
};

const INITIAL_HOST = getInitialHost();

const getCandidateHosts = (preferredHost = currentHost) => {
  const hosts = [];
  if (preferredHost && isValidHost(preferredHost)) hosts.push(preferredHost);
  if (INITIAL_HOST && isValidHost(INITIAL_HOST) && !hosts.includes(INITIAL_HOST)) {
    hosts.push(INITIAL_HOST);
  }
  if (isValidHost(ACTIVE_MACHINE_IP) && !hosts.includes(ACTIVE_MACHINE_IP)) {
    hosts.push(ACTIVE_MACHINE_IP);
  }
  return hosts;
};

let currentHost = INITIAL_HOST;

export const setApiHost = (host) => {
  if (host && typeof host === 'string') {
    const clean = host.trim();
    if (isValidHost(clean)) {
      currentHost = clean;
    } else {
      currentHost = ACTIVE_MACHINE_IP;
    }
  }
};

export const getApiHost = () => (isValidHost(currentHost) ? currentHost : ACTIVE_MACHINE_IP);

export const getBaseUrl = (host = currentHost) => {
  const targetHost = isValidHost(host) ? host : ACTIVE_MACHINE_IP;
  return `http://${targetHost}/alumni%20network%20portal%20app/mobile-app/api`;
};

// Helper: fetch with timeout so unreachable hosts don't block
const fetchWithTimeout = async (url, options = {}, timeoutMs = 4000) => {
  if (typeof AbortController === 'undefined') {
    return fetch(url, options);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
};

const isTechnicalApiError = (message, status) =>
  status >= 500 || /database|sql|pdo|apache|xampp|backend|server|http\s*\d{3}|exception/i.test(String(message || ''));

const request = async (endpoint, options = {}) => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options.headers,
    },
    ...options,
  };

  let lastError = null;

  for (const host of getCandidateHosts(currentHost)) {
    const url = `${getBaseUrl(host)}/${endpoint}`;
    try {
      const res = await fetchWithTimeout(url, config, 4500);
      const responseText = await res.text();
      currentHost = host;
      let data;
      try {
        data = responseText ? JSON.parse(responseText) : null;
      } catch {
        data = null;
      }

      if (data && typeof data === 'object') {
        if (data.success === false && isTechnicalApiError(data.error, res.status)) {
          return {
            ...data,
            error: 'We could not complete that request. Please try again shortly.',
          };
        }
        return data;
      }

      if (!res.ok) {
        return {
          success: false,
          error: isTechnicalApiError('', res.status)
            ? 'We could not complete that request. Please try again shortly.'
            : 'We could not complete that request. Please try again.',
        };
      }

      return {
        success: false,
        error: 'We could not complete that request. Please try again.',
      };
    } catch (err) {
      lastError = err;
      console.warn(`API host attempt failed for ${host}:`, err?.message || err);
    }
  }

  console.warn(`API Error [${endpoint}]:`, lastError?.message || lastError);
  return {
    success: false,
    error: "We're having trouble connecting right now. Check your internet connection and try again.",
  };
};

export const api = {
  // Auth & Profile
  login: (email, password) =>
    request('auth.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'login', email, password }),
    }),

  register: (userData) =>
    request('auth.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'register', ...userData }),
    }),

  getProfile: (userId) => request(`auth.php?user_id=${userId}`),

  updateProfile: (profileData) =>
    request('auth.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'update_profile', ...profileData }),
    }),

  changePassword: (userId, currentPassword, newPassword) =>
    request('auth.php', {
      method: 'POST',
      body: JSON.stringify({
        action: 'change_password',
        user_id: userId,
        current_password: currentPassword,
        new_password: newPassword,
      }),
    }),

  forgotPassword: (email) =>
    request('auth.php', {
      method: 'POST',
      body: JSON.stringify({
        action: 'forgot_password',
        email,
      }),
    }),

  resetPassword: (email, resetCode, newPassword) =>
    request('auth.php', {
      method: 'POST',
      body: JSON.stringify({
        action: 'reset_password',
        email,
        reset_code: resetCode,
        new_password: newPassword,
      }),
    }),

  getDemoUsers: () => request('auth.php?action=demo_users'),

  // Courses
  getCourses: () => request('courses.php'),

  // Posts / Experience Stories
  getPosts: (params = {}) => {
    const query = new URLSearchParams();
    if (params.course) query.append('course', params.course);
    if (params.category) query.append('category', params.category);
    if (params.user_id) query.append('user_id', params.user_id);
    if (params.current_user_id) query.append('current_user_id', params.current_user_id);
    return request(`posts.php?${query.toString()}`);
  },

  getPost: (postId, currentUserId = 0) =>
    request(`posts.php?action=single&post_id=${postId}&current_user_id=${currentUserId}`),

  createPost: (postData) =>
    request('posts.php', {
      method: 'POST',
      body: JSON.stringify(postData),
    }),

  deletePost: (postId, userId) =>
    request('posts.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'delete', post_id: postId, user_id: userId }),
    }),

  toggleLike: (postId, userId) =>
    request('posts.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'like', post_id: postId, user_id: userId }),
    }),

  getComments: (postId) => request(`posts.php?action=comments&post_id=${postId}`),

  addComment: (postId, userId, commentText) =>
    request('posts.php', {
      method: 'POST',
      body: JSON.stringify({
        action: 'comment',
        post_id: postId,
        user_id: userId,
        comment_text: commentText,
      }),
    }),

  // Mentorship Programs & Applications
  getMentorshipPrograms: (params = {}) => {
    const query = new URLSearchParams();
    if (params.course) query.append('course', params.course);
    if (params.mentor_id) query.append('mentor_id', params.mentor_id);
    if (params.student_id) query.append('student_id', params.student_id);
    return request(`mentorship.php?${query.toString()}`);
  },

  createMentorshipProgram: (programData) =>
    request('mentorship.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'create', ...programData }),
    }),

  deleteMentorshipProgram: (programId, mentorId) =>
    request('mentorship.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'delete', program_id: programId, mentor_id: mentorId }),
    }),

  applyMentorship: (applicationData) =>
    request('mentorship.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'apply', ...applicationData }),
    }),

  getMentorshipApplications: (userId, role) =>
    request(`mentorship.php?action=applications&user_id=${userId}&role=${role}`),

  updateMentorshipStatus: (applicationId, status, feedbackNote = '') =>
    request('mentorship.php', {
      method: 'POST',
      body: JSON.stringify({
        action: 'update_status',
        application_id: applicationId,
        status,
        feedback_note: feedbackNote,
      }),
    }),

  // Internships & Applications
  getInternships: (params = {}) => {
    const query = new URLSearchParams();
    if (params.course) query.append('course', params.course);
    if (params.poster_id) query.append('poster_id', params.poster_id);
    if (params.student_id) query.append('student_id', params.student_id);
    return request(`internships.php?${query.toString()}`);
  },

  createInternship: (internshipData) =>
    request('internships.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'create', ...internshipData }),
    }),

  deleteInternship: (internshipId, posterId) =>
    request('internships.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'delete', internship_id: internshipId, poster_id: posterId }),
    }),

  toggleInternshipStatus: (internshipId, posterId, status) =>
    request('internships.php', {
      method: 'POST',
      body: JSON.stringify({
        action: 'toggle_status',
        internship_id: internshipId,
        poster_id: posterId,
        status,
      }),
    }),

  applyInternship: (applicationData) =>
    request('internships.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'apply', ...applicationData }),
    }),

  getInternshipApplications: (params = {}) => {
    const query = new URLSearchParams();
    query.append('action', 'applications');
    if (params.internship_id) query.append('internship_id', params.internship_id);
    if (params.applicant_id) query.append('applicant_id', params.applicant_id);
    if (params.poster_id) query.append('poster_id', params.poster_id);
    return request(`internships.php?${query.toString()}`);
  },

  updateInternshipStatus: (applicationId, status) =>
    request('internships.php', {
      method: 'POST',
      body: JSON.stringify({
        action: 'update_status',
        application_id: applicationId,
        status,
      }),
    }),

  // Direct Messaging
  getConversations: (userId) => request(`messages.php?user_id=${userId}`),

  getThread: (userId, otherUserId) =>
    request(`messages.php?action=thread&user_id=${userId}&other_user_id=${otherUserId}`),

  sendMessage: (senderId, receiverId, message) =>
    request('messages.php', {
      method: 'POST',
      body: JSON.stringify({
        sender_id: senderId,
        receiver_id: receiverId,
        message,
      }),
    }),

  // Alumni Directory
  getAlumni: (params = {}) => {
    const query = new URLSearchParams();
    if (params.course) query.append('course', params.course);
    if (params.search) query.append('search', params.search);
    if (params.available_only) query.append('available_only', '1');
    return request(`alumni.php?${query.toString()}`);
  },

  // Notifications
  getNotifications: (userId, limit = 20) =>
    request(`notifications.php?user_id=${userId}&limit=${limit}`),

  markNotificationRead: (userId, notificationId) =>
    request('notifications.php', {
      method: 'POST',
      body: JSON.stringify({
        action: 'mark_read',
        user_id: userId,
        notification_id: notificationId,
      }),
    }),

  markAllNotificationsRead: (userId) =>
    request('notifications.php', {
      method: 'POST',
      body: JSON.stringify({
        action: 'mark_all_read',
        user_id: userId,
      }),
    }),

  deleteNotification: (userId, notificationId) =>
    request('notifications.php', {
      method: 'POST',
      body: JSON.stringify({
        action: 'delete',
        user_id: userId,
        notification_id: notificationId,
      }),
    }),

  clearAllNotifications: (userId) =>
    request('notifications.php', {
      method: 'POST',
      body: JSON.stringify({
        action: 'clear_all',
        user_id: userId,
      }),
    }),

  // Stats
  getStats: (userId, role) => request(`stats.php?user_id=${userId}&role=${role}`),
};
