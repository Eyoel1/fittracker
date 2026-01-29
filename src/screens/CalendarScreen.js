import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SIZES } from '../constants/theme';
import { getCalendarData, getDayDetails } from '../api/history';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const CalendarScreen = () => {
  const [markedDates, setMarkedDates] = useState({});
  const [selectedDate, setSelectedDate] = useState('');
  const [dayDetails, setDayDetails] = useState({ fitness: [], learning: [] });

  useFocusEffect(
    useCallback(() => {
      getCalendarData(data => {
        setMarkedDates(data);
      });
    }, []),
  );

  const onDayPress = day => {
    setSelectedDate(day.dateString);
    getDayDetails(day.dateString, details => {
      setDayDetails(details);
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Unified History</Text>

      {/* Calendar Component */}
      <View style={styles.calendarContainer}>
        <Calendar
          theme={{
            backgroundColor: COLORS.surface,
            calendarBackground: COLORS.surface,
            textSectionTitleColor: COLORS.textDim,
            selectedDayBackgroundColor: COLORS.primary,
            selectedDayTextColor: '#ffffff',
            todayTextColor: COLORS.primary,
            dayTextColor: COLORS.text,
            textDisabledColor: '#333',
            monthTextColor: COLORS.text,
            arrowColor: COLORS.primary,
          }}
          markingType={'multi-dot'}
          markedDates={{
            ...markedDates,
            [selectedDate]: {
              ...markedDates[selectedDate],
              selected: true,
              selectedColor: COLORS.primary,
            },
          }}
          onDayPress={onDayPress}
        />
      </View>

      {/* Details Section */}
      <View style={styles.detailsContainer}>
        <Text style={styles.dateHeader}>
          {selectedDate
            ? new Date(selectedDate).toDateString()
            : 'Select a date'}
        </Text>

        <ScrollView>
          {/* Fitness List */}
          {dayDetails.fitness.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <MaterialCommunityIcons
                  name="dumbbell"
                  size={20}
                  color={COLORS.primary}
                />
                <Text style={styles.sectionTitle}>Fitness</Text>
              </View>
              {dayDetails.fitness.map((item, index) => (
                <View key={index} style={styles.logItem}>
                  <Text style={styles.logText}>{item.name}</Text>
                  <Text style={styles.logValue}>{item.reps} Reps</Text>
                </View>
              ))}
            </View>
          )}

          {/* Learning List */}
          {dayDetails.learning.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <MaterialCommunityIcons
                  name="school"
                  size={20}
                  color={COLORS.secondary}
                />
                <Text
                  style={[styles.sectionTitle, { color: COLORS.secondary }]}
                >
                  Learning
                </Text>
              </View>
              {dayDetails.learning.map((item, index) => (
                <View key={index} style={styles.logItem}>
                  <Text style={styles.logText}>{item.title}</Text>
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={16}
                    color={COLORS.secondary}
                  />
                </View>
              ))}
            </View>
          )}

          {/* Empty State */}
          {selectedDate &&
            dayDetails.fitness.length === 0 &&
            dayDetails.learning.length === 0 && (
              <Text style={styles.emptyText}>
                Rest Day (No activity recorded)
              </Text>
            )}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  screenTitle: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: 'bold',
    padding: SIZES.padding,
    paddingBottom: 10,
  },
  calendarContainer: {
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    marginHorizontal: SIZES.padding,
    marginBottom: 20,
  },
  detailsContainer: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SIZES.padding,
  },
  dateHeader: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: { marginBottom: 20 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  logItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  logText: { color: COLORS.text, fontSize: 14 },
  logValue: { color: COLORS.textDim, fontWeight: 'bold' },
  emptyText: {
    color: COLORS.textDim,
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
});

export default CalendarScreen;
