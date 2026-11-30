// src/services/storage.js
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// In-memory fallback if storage is unavailable
const memoryStore = {};

export const storage = {
  async getItem(key) {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
        const val = window.localStorage.getItem(key);
        return val ? JSON.parse(val) : null;
      }
      const val = await AsyncStorage.getItem(key);
      return val ? JSON.parse(val) : null;
    } catch (e) {
      const val = memoryStore[key];
      return val ? JSON.parse(val) : null;
    }
  },

  async setItem(key, value) {
    try {
      const str = JSON.stringify(value);
      memoryStore[key] = str;
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, str);
        return;
      }
      await AsyncStorage.setItem(key, str);
    } catch (e) {
      memoryStore[key] = JSON.stringify(value);
    }
  },

  async removeItem(key) {
    try {
      delete memoryStore[key];
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
        return;
      }
      await AsyncStorage.removeItem(key);
    } catch (e) {
      delete memoryStore[key];
    }
  },
};

export const STORAGE_KEYS = {
  USER: 'alumni_portal_user',
  TOKEN: 'alumni_portal_token',
  SERVER_HOST: 'alumni_portal_server_host',
};
