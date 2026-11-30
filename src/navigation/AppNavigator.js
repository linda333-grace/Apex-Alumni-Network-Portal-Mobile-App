// src/navigation/AppNavigator.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { View, ActivityIndicator } from 'react-native';
import { COLORS } from '../theme/colors';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// Portals
import AlumniTabNavigator from './AlumniTabNavigator';
import StudentTabNavigator from './StudentTabNavigator';

// Shared Modal Screens
import PostDetailScreen from '../screens/shared/PostDetailScreen';
import ChatScreen from '../screens/shared/ChatScreen';
import CreatePostScreen from '../screens/alumni/CreatePostScreen';
import CreateMentorshipScreen from '../screens/alumni/CreateMentorshipScreen';
import CreateInternshipScreen from '../screens/alumni/CreateInternshipScreen';
import ManageApplicationsScreen from '../screens/alumni/ManageApplicationsScreen';
import StudentFeedScreen from '../screens/student/StudentFeedScreen';
import MentorshipListScreen from '../screens/student/MentorshipListScreen';
import InternshipListScreen from '../screens/student/InternshipListScreen';
import AlumniDirectoryScreen from '../screens/student/AlumniDirectoryScreen';
import StudentApplicationsScreen from '../screens/student/StudentApplicationsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { user, isAlumni, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        // Auth Stack
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </>
      ) : (
        // Main Portals Stack
        <>
          {isAlumni ? (
            <Stack.Screen name="AlumniMain" component={AlumniTabNavigator} />
          ) : (
            <Stack.Screen name="StudentMain" component={StudentTabNavigator} />
          )}

          {/* Shared Action & Detail Screens */}
          <Stack.Screen name="PostDetail" component={PostDetailScreen} />
          <Stack.Screen name="Chat" component={ChatScreen} />
          <Stack.Screen name="CreatePost" component={CreatePostScreen} />
          <Stack.Screen name="CreateMentorship" component={CreateMentorshipScreen} />
          <Stack.Screen name="CreateInternship" component={CreateInternshipScreen} />
          <Stack.Screen name="ManageApplications" component={ManageApplicationsScreen} />
          <Stack.Screen name="AlumniFeed" component={StudentFeedScreen} />
          <Stack.Screen name="Mentorships" component={MentorshipListScreen} />
          <Stack.Screen name="Internships" component={InternshipListScreen} />
          <Stack.Screen name="AlumniDirectory" component={AlumniDirectoryScreen} />
          <Stack.Screen name="StudentApplications" component={StudentApplicationsScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
