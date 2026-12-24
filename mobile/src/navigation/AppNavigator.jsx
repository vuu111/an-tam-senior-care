import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import ShiftsScreen from '../screens/ShiftsScreen';
import LogsScreen from '../screens/LogsScreen';
import RequestsScreen from '../screens/RequestsScreen';
import ReportsScreen from '../screens/ReportsScreen';
import { colors } from '../theme/theme';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: '#FFFFFF' },
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: { borderTopColor: colors.border, height: 60, paddingBottom: 6, paddingTop: 4 },
          tabBarIcon: ({ color, size }) => {
            const icons = {
              Home: 'home-outline',
              Shifts: 'calendar-outline',
              Logs: 'document-text-outline',
              Requests: 'chatbubbles-outline',
              Reports: 'bar-chart-outline',
            };
            return <Ionicons name={icons[route.name] || 'ellipse-outline'} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Tổng quan' }} />
        <Tab.Screen name="Shifts" component={ShiftsScreen} options={{ title: 'Ca hỗ trợ' }} />
        <Tab.Screen name="Logs" component={LogsScreen} options={{ title: 'Nhật ký' }} />
        <Tab.Screen name="Requests" component={RequestsScreen} options={{ title: 'Yêu cầu' }} />
        <Tab.Screen name="Reports" component={ReportsScreen} options={{ title: 'Báo cáo' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
