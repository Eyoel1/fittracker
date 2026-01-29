import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ImageBackground,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SIZES } from '../constants/theme';
import { getTodayStats, getUserStats } from '../api/fitness';

const DashboardScreen = () => {
  const [stats, setStats] = useState({ xp: 0, level: 1, progress: 0 });
  const [fitnessToday, setFitnessToday] = useState(0); // Total Reps Today
  const [codingToday, setCodingToday] = useState(0); // Chapters Today (Mocked for now)
  const [refreshing, setRefreshing] = useState(false);
  const [quote, setQuote] = useState(
    "Discipline is doing what needs to be done, even if you don't want to do it.",
  );

  const loadDashboardData = () => {
    // 1. Get Fitness Data
    getTodayStats(data => {
      // data is an array of {name: 'Pushups', total: 20}
      const totalReps = data.reduce((acc, item) => acc + item.total, 0);
      setFitnessToday(totalReps);
    });

    // 2. Get User Level/XP
    getUserStats(userStats => {
      setStats(userStats);
    });

    // 3. Mock Coding Data (Since we haven't wired up Learning SQL fully yet)
    setCodingToday(0);

    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, []),
  );

  const onRefresh = () => {
    setRefreshing(true);
    // Randomize Quote on Refresh
    const quotes = [
      'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
      'The body achieves what the mind believes.',
      'Code is poetry. Fitness is sculpture.',
      "Don't stop when you're tired. Stop when you're done.",
    ];
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
    loadDashboardData();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View>
            <Text style={styles.date}>{new Date().toDateString()}</Text>
            <Text style={styles.greeting}>Welcome back, Dev.</Text>
          </View>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account" size={30} color="#FFF" />
          </View>
        </View>

        {/* Level / XP Card */}
        <View style={styles.xpCard}>
          <View style={styles.xpHeader}>
            <Text style={styles.levelText}>LEVEL {stats.level}</Text>
            <Text style={styles.xpText}>
              {stats.xp} / {stats.level * 1000} XP
            </Text>
          </View>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${stats.progress * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.xpSub}>
            Keep pushing to reach Level {stats.level + 1}!
          </Text>
        </View>

        {/* The Dual Core: Body & Mind */}
        <View style={styles.row}>
          {/* Fitness Card */}
          <View style={[styles.statCard, { borderColor: COLORS.primary }]}>
            <View style={styles.iconBox}>
              <MaterialCommunityIcons
                name="dumbbell"
                size={24}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.statNumber}>{fitnessToday}</Text>
            <Text style={styles.statLabel}>Reps Today</Text>
            <Text style={styles.statSub}>Physical Output</Text>
          </View>

          {/* Coding Card */}
          <View style={[styles.statCard, { borderColor: COLORS.secondary }]}>
            <View
              style={[
                styles.iconBox,
                { backgroundColor: 'rgba(41, 121, 255, 0.2)' },
              ]}
            >
              <MaterialCommunityIcons
                name="xml"
                size={24}
                color={COLORS.secondary}
              />
            </View>
            <Text style={[styles.statNumber, { color: COLORS.secondary }]}>
              {codingToday}
            </Text>
            <Text style={styles.statLabel}>Chapters</Text>
            <Text style={styles.statSub}>Mental Growth</Text>
          </View>
        </View>

        {/* Streak & Motivation */}
        <View style={styles.streakCard}>
          <View style={styles.fireRow}>
            <MaterialCommunityIcons
              name="fire"
              size={30}
              color={COLORS.error}
            />
            <Text style={styles.streakCount}>0 Day Streak</Text>
          </View>
          <Text style={styles.quote}>"{quote}"</Text>
        </View>

        {/* Activity Heatmap Placeholder (Visual only for now) */}
        <Text style={styles.sectionTitle}>Activity Log</Text>
        <View style={styles.activityGraph}>
          <Text style={{ color: COLORS.textDim, fontSize: 12 }}>
            Graph/Heatmap loading...
          </Text>
          {/* We will add the GiftedChart here later */}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SIZES.padding,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  date: {
    color: COLORS.textDim,
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  greeting: { color: COLORS.text, fontSize: 24, fontWeight: 'bold' },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // XP Card
  xpCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 20,
    marginBottom: 20,
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  levelText: { color: COLORS.gold, fontWeight: 'bold', fontSize: 18 },
  xpText: { color: COLORS.textDim, fontSize: 14 },
  progressBarBg: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: { height: '100%', backgroundColor: COLORS.gold },
  xpSub: { color: COLORS.textDim, fontSize: 12, fontStyle: 'italic' },

  // Dual Row
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    flex: 0.48,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 15,
    borderTopWidth: 4,
    alignItems: 'center',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 230, 118, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statNumber: { color: COLORS.primary, fontSize: 32, fontWeight: 'bold' },
  statLabel: { color: COLORS.text, fontWeight: 'bold', fontSize: 14 },
  statSub: { color: COLORS.textDim, fontSize: 12 },

  // Streak
  streakCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: SIZES.radius,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  fireRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  streakCount: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  quote: { color: COLORS.textDim, fontStyle: 'italic', lineHeight: 20 },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  activityGraph: {
    height: 150,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
});

export default DashboardScreen;
