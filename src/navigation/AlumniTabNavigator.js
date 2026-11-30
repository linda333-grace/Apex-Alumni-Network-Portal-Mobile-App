// src/navigation/AlumniTabNavigator.js
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

import AlumniDashboardScreen from '../screens/alumni/AlumniDashboardScreen';
import ManageApplicationsScreen from '../screens/alumni/ManageApplicationsScreen';
import CreateInternshipScreen from '../screens/alumni/CreateInternshipScreen';
import MessagesListScreen from '../screens/shared/MessagesListScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';

const Tab = createBottomTabNavigator();

export default function AlumniTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.accent,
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
          fontSize: 11,
          fontWeight: '700',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'AlumniDashboard') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'Applicants') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'PostInternship') {
            iconName = focused ? 'briefcase' : 'briefcase-outline';
          } else if (route.name === 'Messages') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="AlumniDashboard"
        component={AlumniDashboardScreen}
        options={{ tabBarLabel: 'Dashboard' }}
      />
      <Tab.Screen
        name="Applicants"
        component={ManageApplicationsScreen}
        options={{ tabBarLabel: 'Applicants' }}
      />
      <Tab.Screen
        name="PostInternship"
        component={CreateInternshipScreen}
        options={{ tabBarLabel: 'Post Role' }}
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
