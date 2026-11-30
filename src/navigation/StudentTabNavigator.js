// src/navigation/StudentTabNavigator.js
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

import StudentDashboardScreen from '../screens/student/StudentDashboardScreen';
import StudentFeedScreen from '../screens/student/StudentFeedScreen';
import MentorshipListScreen from '../screens/student/MentorshipListScreen';
import InternshipListScreen from '../screens/student/InternshipListScreen';
import AlumniDirectoryScreen from '../screens/student/AlumniDirectoryScreen';
import MessagesListScreen from '../screens/shared/MessagesListScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';

const Tab = createBottomTabNavigator();

export default function StudentTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.secondary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'StudentHome') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Feed') {
            iconName = focused ? 'newspaper' : 'newspaper-outline';
          } else if (route.name === 'Mentorships') {
            iconName = focused ? 'ribbon' : 'ribbon-outline';
          } else if (route.name === 'Internships') {
            iconName = focused ? 'briefcase' : 'briefcase-outline';
          } else if (route.name === 'Directory') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Messages') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={21} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="StudentHome"
        component={StudentDashboardScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Feed"
        component={StudentFeedScreen}
        options={{ tabBarLabel: 'Feed' }}
      />
      <Tab.Screen
        name="Mentorships"
        component={MentorshipListScreen}
        options={{ tabBarLabel: 'Mentors' }}
      />
      <Tab.Screen
        name="Internships"
        component={InternshipListScreen}
        options={{ tabBarLabel: 'Jobs' }}
      />
      <Tab.Screen
        name="Directory"
        component={AlumniDirectoryScreen}
        options={{ tabBarLabel: 'Alumni' }}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesListScreen}
        options={{ tabBarLabel: 'Messages' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
