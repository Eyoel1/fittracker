import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SIZES } from '../constants/theme';
import { FCC_COURSES } from '../constants/curriculum';
import CourseCard from '../components/CourseCard';

const LearningScreen = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // State for tracking which chapters are done (Example data for now)
  // format: { 101: true, 102: false } (Chapter ID : isDone)
  const [completedChapters, setCompletedChapters] = useState({});

  const openCourse = course => {
    setSelectedCourse(course);
    setModalVisible(true);
  };

  const toggleChapter = chapterId => {
    // This function will eventually update SQLite
    setCompletedChapters(prev => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  const calculateProgress = course => {
    // Count how many chapters of this course are done
    const doneCount = course.chapters.filter(
      ch => completedChapters[ch.id],
    ).length;
    return Math.round((doneCount / course.chapters.length) * 100);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Learning Lab 🧠</Text>

      <FlatList
        data={FCC_COURSES}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={{ padding: SIZES.padding }}
        renderItem={({ item }) => (
          <CourseCard
            course={item}
            progress={calculateProgress(item)}
            onPress={() => openCourse(item)}
          />
        )}
      />

      {/* Chapter Detail Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedCourse?.title}</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <MaterialCommunityIcons
                name="close-circle"
                size={30}
                color={COLORS.error}
              />
            </TouchableOpacity>
          </View>

          {/* Chapter List */}
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            {selectedCourse?.chapters.map(chapter => {
              const isDone = completedChapters[chapter.id];
              return (
                <TouchableOpacity
                  key={chapter.id}
                  style={[styles.chapterItem, isDone && styles.chapterItemDone]}
                  onPress={() => toggleChapter(chapter.id)}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MaterialCommunityIcons
                      name={
                        isDone
                          ? 'checkbox-marked-circle'
                          : 'checkbox-blank-circle-outline'
                      }
                      size={24}
                      color={isDone ? COLORS.secondary : COLORS.textDim}
                    />
                    <Text
                      style={[
                        styles.chapterText,
                        isDone && styles.chapterTextDone,
                      ]}
                    >
                      {chapter.title}
                    </Text>
                  </View>
                  {chapter.is_project === 1 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>PROJECT</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerTitle: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: 'bold',
    paddingHorizontal: SIZES.padding,
    paddingTop: 20,
  },
  modalContainer: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    maxWidth: '85%',
  },
  chapterItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  chapterItemDone: { backgroundColor: 'rgba(41, 121, 255, 0.05)' },
  chapterText: { color: COLORS.text, fontSize: 16, marginLeft: 15 },
  chapterTextDone: {
    color: COLORS.textDim,
    textDecorationLine: 'line-through',
  },
  badge: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: { color: '#000', fontSize: 10, fontWeight: 'bold' },
});

export default LearningScreen;
