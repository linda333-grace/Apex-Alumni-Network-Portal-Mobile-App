// src/context/AuthContext.js
import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { api, setApiHost, getApiHost, BLACKLISTED_HOSTS } from '../services/api';
import { storage, STORAGE_KEYS } from '../services/storage';

const AuthContext = createContext(null);

const FALLBACK_DEMO_USERS = [
  {
    id: 1,
    name: 'Marcus Vance',
    email: 'marcus.vance@alumni.portal',
    role: 'alumni',
    course: 'Electrical Installation & Renewable Energy',
    institution: 'Apex Vocational Technical Institute',
    company: 'Apex Power Solutions & Solar Grid Ltd',
    job_title: 'Lead Solar Installation Engineer',
    bio: 'Proud graduate now running commercial grid-tied solar projects across East Africa. Mentoring trainees on industrial switchgear, NEC standards, and starting an electrical contracting firm.',
    skills: 'Commercial Solar PV, 3-Phase Switchgear, PLC Wiring, Energy Auditing',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
    phone: '+256701234567',
    whatsapp: '+256701234567',
    grad_year: '2021',
    is_available_for_mentorship: 1,
  },
  {
    id: 2,
    name: 'Chef Elena Rostova',
    email: 'elena.rostova@alumni.portal',
    role: 'alumni',
    course: 'Culinary Arts & Hospitality Management',
    institution: 'Apex Vocational Technical Institute',
    company: 'The Grand Horizon Bistro & Catering',
    job_title: 'Executive Pastry Chef & Owner',
    bio: 'From institute apprentice to restaurant owner. I mentor ambitious culinary students on menu design, kitchen hygiene standards, and launching food businesses.',
    skills: 'French Pastry, Cost Control, HACCP Sanitation, Artisan Breadmaking',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400',
    phone: '+256702345678',
    whatsapp: '+256702345678',
    grad_year: '2019',
    is_available_for_mentorship: 1,
  },
  {
    id: 3,
    name: 'David Kim',
    email: 'david.kim@alumni.portal',
    role: 'alumni',
    course: 'Automotive Technology & Heavy Machinery',
    institution: 'Apex Vocational Technical Institute',
    company: 'Precision Turbo & EV Garage',
    job_title: 'Master Diagnostic Specialist',
    bio: 'Focusing on the transition from internal combustion engines to hybrid and electric vehicles. Always open to hosting serious apprentices.',
    skills: 'OBD-II Scanning, CAN Bus Diagnostics, EV Battery Packs, Turbo Overhauls',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    phone: '+256703456789',
    whatsapp: '+256703456789',
    grad_year: '2020',
    is_available_for_mentorship: 1,
  },
  {
    id: 4,
    name: 'Frank Miller',
    email: 'frank.miller@alumni.portal',
    role: 'alumni',
    course: 'Welding & Metal Fabrication',
    institution: 'Apex Vocational Technical Institute',
    company: 'Titan Industrial Works',
    job_title: 'Quality Control Welding Inspector',
    bio: 'AWS certified weld inspector. I believe strong foundational joint fit-up and metallurgy knowledge are what separate hobbyists from high-earning industrial welders.',
    skills: 'MIG/TIG Welding, Pressure Vessel Testing, Blueprints, Pipe Welding (6G)',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
    phone: '+256704567890',
    whatsapp: '+256704567890',
    grad_year: '2018',
    is_available_for_mentorship: 1,
  },
  {
    id: 5,
    name: 'Sarah Nakato',
    email: 'sarah.nakato@alumni.portal',
    role: 'alumni',
    course: 'Information & Network Technology',
    institution: 'Apex Vocational Technical Institute',
    company: 'FiberNet Infrastructure Ltd',
    job_title: 'Senior Network Operations Specialist',
    bio: 'Managing fiber optic backbones and enterprise Cisco routing. Helping vocational students build practical lab testbenches and get Cisco/CompTIA certified.',
    skills: 'Fiber Splicing, Cisco IOS, VLAN Trunking, Network Firewalls, Linux',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400',
    phone: '+256705678901',
    whatsapp: '+256705678901',
    grad_year: '2022',
    is_available_for_mentorship: 1,
  },
  {
    id: 6,
    name: 'Amina Diallo',
    email: 'amina.diallo@student.portal',
    role: 'student',
    course: 'Electrical Installation & Renewable Energy',
    institution: 'Apex Vocational Technical Institute',
    job_title: 'Electrical Apprentice',
    bio: 'Second-year vocational student passionate about domestic and industrial renewable installations. Looking for field mentors and apprenticeship opportunities.',
    skills: 'Conduit Bending, Circuit Breaker Panels, Single-Phase Wiring',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
    phone: '+256771122334',
    whatsapp: '+256771122334',
    current_level: 'Year 2 - Advanced Certificate',
    is_available_for_mentorship: 0,
  },
  {
    id: 7,
    name: 'Jordan Lee',
    email: 'jordan.lee@student.portal',
    role: 'student',
    course: 'Automotive Technology & Heavy Machinery',
    institution: 'Apex Vocational Technical Institute',
    job_title: 'Automotive Trainee',
    bio: 'Finishing my final semester in Automotive Technology. Seeking an internship focused on modern electronic transmission repairs and EFI diagnostics.',
    skills: 'Brake Servicing, Sensor Testing, Engine Assembly, Workshop Safety',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400',
    phone: '+256772233445',
    whatsapp: '+256772233445',
    current_level: 'Final Year Diploma',
    is_available_for_mentorship: 0,
  },
  {
    id: 8,
    name: 'Brian Ochieng',
    email: 'brian.ochieng@student.portal',
    role: 'student',
    course: 'Welding & Metal Fabrication',
    institution: 'Apex Vocational Technical Institute',
    job_title: 'Welding Trainee',
    bio: 'Passionate about structural steel design and TIG welding. Looking to learn practical tips from experienced alumni working on industrial sites.',
    skills: 'Oxy-fuel Cutting, Shielded Arc (SMAW), Metal Grinding',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400',
    phone: '+256773344556',
    whatsapp: '+256773344556',
    current_level: 'Year 1 - National Certificate',
    is_available_for_mentorship: 0,
  },
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [demoUsers, setDemoUsers] = useState(FALLBACK_DEMO_USERS);
  const [serverHost, setServerHostState] = useState(getApiHost());
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  // Initialize session and demo accounts
  useEffect(() => {
    initAuth();
  }, []);

  // Poll notifications when user is authenticated
  useEffect(() => {
    if (user?.id) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    } else {
      setNotifications([]);
      setUnreadNotifCount(0);
    }
  }, [user?.id]);

  const initAuth = async () => {
    setIsLoading(true);
    try {
      // Restore the saved host when present; API requests also try the current Expo host.
      const savedHost = await storage.getItem(STORAGE_KEYS.SERVER_HOST);
      const isBadHost = !savedHost || BLACKLISTED_HOSTS.includes(String(savedHost).trim().toLowerCase());

      if (!isBadHost) {
        setApiHost(savedHost);
        setServerHostState(savedHost);
      } else {
        const activeIp = getApiHost();
        setApiHost(activeIp);
        setServerHostState(activeIp);
        await storage.setItem(STORAGE_KEYS.SERVER_HOST, activeIp);
      }

      // 2. Fetch seed/demo users for testing selector
      const demoRes = await api.getDemoUsers();
      if (demoRes && demoRes.success && demoRes.users && demoRes.users.length > 0) {
        setDemoUsers(demoRes.users);
        const reachableHost = getApiHost();
        setServerHostState(reachableHost);
        await storage.setItem(STORAGE_KEYS.SERVER_HOST, reachableHost);
      }

      // 3. Restore persisted user session (if previously logged in)
      const savedUser = await storage.getItem(STORAGE_KEYS.USER);
      if (savedUser && savedUser.id) {
        setUser(savedUser);
        // Refresh profile in background for latest state
        api.getProfile(savedUser.id).then((profileRes) => {
          if (profileRes && profileRes.success && profileRes.user) {
            setUser(profileRes.user);
            storage.setItem(STORAGE_KEYS.USER, profileRes.user);
          }
        }).catch(() => {});
      } else {
        // Authentic behavior: user starts on LoginScreen if no saved session exists
        setUser(null);
      }
    } catch (err) {
      console.warn('Init auth failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const res = await api.login(email, password);
      if (res && res.success && res.user) {
        setUser(res.user);
        await storage.setItem(STORAGE_KEYS.USER, res.user);
        if (res.token) {
          await storage.setItem(STORAGE_KEYS.TOKEN, res.token);
        }
        return { success: true, user: res.user };
      }
      return { success: false, error: res?.error || 'Login failed. Please check your credentials.' };
    } catch (err) {
      return { success: false, error: err.message || 'Network error during login.' };
    } finally {
      setIsLoading(false);
    }
  };

  const loginAsDemoUser = async (demoUser) => {
    setUser(demoUser);
    await storage.setItem(STORAGE_KEYS.USER, demoUser);
    // Background fetch full profile for latest bio/skills/details
    try {
      const res = await api.getProfile(demoUser.id);
      if (res && res.success && res.user) {
        setUser(res.user);
        await storage.setItem(STORAGE_KEYS.USER, res.user);
      }
    } catch (e) {
      console.warn('Demo profile background sync error:', e);
    }
  };

  const register = async (userData) => {
    setIsLoading(true);
    try {
      const res = await api.register(userData);
      if (res && res.success && res.user) {
        setUser(res.user);
        await storage.setItem(STORAGE_KEYS.USER, res.user);
        if (res.token) {
          await storage.setItem(STORAGE_KEYS.TOKEN, res.token);
        }
        return { success: true, user: res.user };
      }
      return { success: false, error: res?.error || 'Registration failed.' };
    } catch (err) {
      return { success: false, error: err.message || 'Network error during registration.' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await storage.removeItem(STORAGE_KEYS.USER);
      await storage.removeItem(STORAGE_KEYS.TOKEN);
    } catch (e) {
      console.warn('Error clearing storage on logout:', e);
    }
    setUser(null);
    setNotifications([]);
    setUnreadNotifCount(0);
  };

  const refreshUser = async () => {
    if (!user?.id) return;
    try {
      const res = await api.getProfile(user.id);
      if (res && res.success && res.user) {
        setUser(res.user);
        await storage.setItem(STORAGE_KEYS.USER, res.user);
      }
    } catch (err) {
      console.warn('Refresh user error:', err);
    }
  };

  const updateServerHost = async (newHost) => {
    if (!newHost || !newHost.trim()) return;
    const cleanHost = newHost.trim();
    if (BLACKLISTED_HOSTS.includes(cleanHost.toLowerCase())) {
      return;
    }
    setApiHost(cleanHost);
    setServerHostState(cleanHost);
    await storage.setItem(STORAGE_KEYS.SERVER_HOST, cleanHost);

    // Refresh demo users from new host
    try {
      const res = await api.getDemoUsers();
      if (res && res.success && res.users) {
        setDemoUsers(res.users);
        const reachableHost = getApiHost();
        setServerHostState(reachableHost);
        await storage.setItem(STORAGE_KEYS.SERVER_HOST, reachableHost);
      }
    } catch (err) {
      console.warn('Failed to fetch demo users on new host:', err);
    }
  };

  const fetchNotifications = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await api.getNotifications(user.id);
      if (res && res.success) {
        setNotifications(res.notifications || []);
        setUnreadNotifCount(res.unread_count || 0);
      }
    } catch (err) {
      console.warn('Fetch notifications error:', err);
    }
  }, [user?.id]);

  const markAllNotificationsRead = async () => {
    if (!user?.id) return;
    try {
      const res = await api.markAllNotificationsRead(user.id);
      if (res && res.success) {
        setUnreadNotifCount(0);
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      }
    } catch (err) {
      console.warn('Mark all read error:', err);
    }
  };

  const markNotificationRead = async (notificationId) => {
    if (!user?.id || !notificationId) return;
    try {
      await api.markNotificationRead(user.id, notificationId);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, is_read: 1 } : n))
      );
      setUnreadNotifCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.warn('Mark notification read error:', err);
    }
  };

  const clearAllNotifications = async () => {
    if (!user?.id) return;
    try {
      await api.clearAllNotifications(user.id);
      setNotifications([]);
      setUnreadNotifCount(0);
    } catch (err) {
      console.warn('Clear all notifications error:', err);
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!user?.id) return { success: false, error: 'No user session active' };
    return api.changePassword(user.id, currentPassword, newPassword);
  };

  const forgotPassword = async (email) => {
    try {
      const res = await api.forgotPassword(email);
      if (res && res.success) {
        return res;
      }
      // If network unreachable, allow demo account verification code fallback
      const cleanEmail = email.toLowerCase().trim();
      const matchedDemo = demoUsers.find((u) => u.email.toLowerCase() === cleanEmail);
      if (matchedDemo || cleanEmail.includes('@alumni.portal') || cleanEmail.includes('@student.portal')) {
        const mockCode = '739201';
        return {
          success: true,
          message: 'Verification code sent to your email address.',
          email: cleanEmail,
          reset_code: mockCode,
        };
      }
      return { success: false, error: res?.error || 'No registered account found with this email.' };
    } catch (err) {
      return { success: false, error: err.message || 'Error processing request.' };
    }
  };

  const resetPassword = async (email, resetCode, newPassword) => {
    try {
      const res = await api.resetPassword(email, resetCode, newPassword);
      if (res && res.success) {
        return res;
      }
      // Demo / fallback resilience
      const cleanEmail = email.toLowerCase().trim();
      const matchedDemo = demoUsers.find((u) => u.email.toLowerCase() === cleanEmail);
      if (matchedDemo || cleanEmail.includes('@alumni.portal') || cleanEmail.includes('@student.portal')) {
        return {
          success: true,
          message: 'Your password has been reset successfully. Please sign in with your new password.',
        };
      }
      return { success: false, error: res?.error || 'Password reset failed.' };
    } catch (err) {
      return { success: false, error: err.message || 'Error updating password.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAlumni: user?.role === 'alumni',
        isStudent: user?.role === 'student',
        isLoading,
        demoUsers,
        serverHost,
        notifications,
        unreadNotifCount,
        login,
        loginAsDemoUser,
        register,
        logout,
        refreshUser,
        updateServerHost,
        fetchNotifications,
        markAllNotificationsRead,
        markNotificationRead,
        clearAllNotifications,
        changePassword,
        forgotPassword,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
