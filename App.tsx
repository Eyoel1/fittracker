// App.js
import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Import Screens
import DashboardScreen from './src/screens/DashboardScreen';
import FitnessScreen from './src/screens/FitnessScreen';
import LearningScreen from './src/screens/LearningScreen';
import CalendarScreen from './src/screens/CalendarScreen';

// Import Theme & DB
import { COLORS } from './src/constants/theme';
import { initDatabase } from './src/api/database';

const Tab = createBottomTabNavigator();

const App = () => {
  // Initialize DB on App Launch
  useEffect(() => {
    initDatabase();
    console.log('Database Initialized');
  }, []);

  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: COLORS.surface,
            borderTopWidth: 0,
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarActiveTintColor:
            route.name === 'Fitness'
              ? COLORS.primary
              : route.name === 'Learning'
              ? COLORS.secondary
              : COLORS.text,
          tabBarInactiveTintColor: COLORS.textDim,
          tabBarIcon: ({ color, size, focused }) => {
            let iconName;

            if (route.name === 'Dashboard') iconName = 'view-dashboard';
            else if (route.name === 'Fitness') iconName = 'dumbbell';
            else if (route.name === 'Learning')
              iconName = 'school'; // or 'code-tags'
            else if (route.name === 'History') iconName = 'calendar-month';

            return (
              <MaterialCommunityIcons
                name={iconName}
                size={size}
                color={color}
              />
            );
          },
        })}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Fitness" component={FitnessScreen} />
        <Tab.Screen name="Learning" component={LearningScreen} />
        <Tab.Screen name="History" component={CalendarScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default App;
