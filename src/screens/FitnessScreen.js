import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ToastAndroid,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native'; // Refreshes screen when you return to it
import { COLORS, SIZES } from '../constants/theme';
import {
  seedExercises,
  getExercises,
  addLog,
  getTodayStats,
} from '../api/fitness';

const FitnessScreen = () => {
  const [exercises, setExercises] = useState([]);
  const [todayStats, setTodayStats] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [repsInput, setRepsInput] = useState('');
  const [noteInput, setNoteInput] = useState('');

  // Initial Load
  useEffect(() => {
    seedExercises(); // Ensure DB has data
  }, []);

  // Reload data every time the screen is focused
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, []),
  );

  const loadData = () => {
    getExercises(data => setExercises(data));
    getTodayStats(data => setTodayStats(data));
  };

  const handleOpenLog = exercise => {
    setSelectedExercise(exercise);
    setRepsInput(''); // Reset input
    setNoteInput('');
    setModalVisible(true);
  };

  const handleSaveLog = () => {
    if (!repsInput) return;

    addLog(selectedExercise.id, parseInt(repsInput), noteInput, success => {
      if (success) {
        ToastAndroid.show('Workout Saved! 💪', ToastAndroid.SHORT); // Android Toast
        setModalVisible(false);
        loadData(); // Refresh stats
      }
    });
  };

  // Render the "Today's Summary" Card
  const renderHeader = () => (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>Today's Effort 🔥</Text>
      {todayStats.length === 0 ? (
        <Text style={styles.emptyText}>No workout yet. Let's go!</Text>
      ) : (
        <View style={styles.statsRow}>
          {todayStats.map((item, index) => (
            <View key={index} style={styles.statBadge}>
              <Text style={styles.statText}>
                {item.name}: {item.total}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Fitness Tracker</Text>

      {renderHeader()}

      <Text style={styles.sectionTitle}>Exercises</Text>
      <FlatList
        data={exercises}
        keyExtractor={item => item.id.toString()}
        numColumns={2} // Grid Layout
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.exerciseCard}
            onPress={() => handleOpenLog(item)}
          >
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons
                name={item.icon}
                size={32}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.exerciseName}>{item.name}</Text>
            <Text style={styles.exerciseGoal}>Goal: {item.goal}/day</Text>
            <View style={styles.addBtn}>
              <Text style={styles.addBtnText}>+ LOG</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Log Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Log {selectedExercise?.name}</Text>

            <Text style={styles.label}>Reps / Sets</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="e.g. 20"
              placeholderTextColor="#555"
              value={repsInput}
              onChangeText={setRepsInput}
              autoFocus
            />

            <Text style={styles.label}>Note (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Felt strong, added weight"
              placeholderTextColor="#555"
              value={noteInput}
              onChangeText={setNoteInput}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveLog}>
                <Text
                  style={[
                    styles.btnText,
                    { color: '#000', fontWeight: 'bold' },
                  ]}
                >
                  SAVE
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SIZES.padding,
  },
  screenTitle: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  // Summary Card
  summaryCard: {
    backgroundColor: '#1E1E1E',
    padding: 20,
    borderRadius: SIZES.radius,
    marginBottom: 25,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  summaryTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  emptyText: { color: COLORS.textDim, fontStyle: 'italic' },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap' },
  statBadge: {
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginRight: 10,
    marginBottom: 5,
  },
  statText: { color: COLORS.primary, fontWeight: 'bold' },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  // Grid Card
  exerciseCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    margin: 8,
    padding: 15,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 140,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  exerciseName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  exerciseGoal: { color: COLORS.textDim, fontSize: 12, marginBottom: 10 },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 20,
  },
  addBtnText: { color: '#000', fontWeight: 'bold', fontSize: 12 },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 25,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: { color: COLORS.textDim, marginBottom: 8 },
  input: {
    backgroundColor: '#000',
    color: COLORS.text,
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333',
    fontSize: 18,
  },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  cancelBtn: { flex: 1, padding: 15, alignItems: 'center' },
  saveBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    padding: 15,
    alignItems: 'center',
    borderRadius: 8,
  },
  btnText: { color: COLORS.text, fontSize: 16 },
});

export default FitnessScreen;
