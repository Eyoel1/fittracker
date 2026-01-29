import db from './database';
import { COLORS } from '../constants/theme';

export const getCalendarData = callback => {
  let markedDates = {};

  db.transaction(tx => {
    // 1. Get Fitness Dates
    tx.executeSql('SELECT timestamp FROM fitness_logs', [], (tx, fitRes) => {
      for (let i = 0; i < fitRes.rows.length; ++i) {
        // Extract YYYY-MM-DD
        const date = fitRes.rows.item(i).timestamp.split(' ')[0]; // assuming "2023-10-27 14:00:00"

        if (!markedDates[date]) markedDates[date] = { dots: [] };

        // Add Green Dot if not exists
        if (!markedDates[date].dots.find(d => d.key === 'fitness')) {
          markedDates[date].dots.push({
            key: 'fitness',
            color: COLORS.primary,
          });
        }
      }

      // 2. Get Learning Dates
      tx.executeSql(
        'SELECT completion_date FROM chapters WHERE is_done = 1',
        [],
        (tx, learnRes) => {
          for (let i = 0; i < learnRes.rows.length; ++i) {
            const rawDate = learnRes.rows.item(i).completion_date;
            if (!rawDate) continue;
            const date = rawDate.split('T')[0]; // ISO string might have T

            if (!markedDates[date]) markedDates[date] = { dots: [] };

            // Add Blue Dot if not exists
            if (!markedDates[date].dots.find(d => d.key === 'learning')) {
              markedDates[date].dots.push({
                key: 'learning',
                color: COLORS.secondary,
              });
            }
          }

          // 3. Check for Perfect Days (Both dots present)
          Object.keys(markedDates).forEach(date => {
            const dots = markedDates[date].dots;
            if (dots.length === 2) {
              // Both Fitness and Learning done!
              markedDates[date].selected = true;
              markedDates[date].selectedColor = 'rgba(255, 215, 0, 0.2)'; // Gold background highlight
            }
          });

          callback(markedDates);
        },
      );
    });
  });
};

// Fetch specific details for a clicked date
export const getDayDetails = (dateStr, callback) => {
  // dateStr is "2023-10-27"
  db.transaction(tx => {
    // Get Exercises
    tx.executeSql(
      `SELECT e.name, l.reps FROM fitness_logs l 
       JOIN exercises e ON l.exercise_id = e.id 
       WHERE date(l.timestamp) = ?`,
      [dateStr],
      (tx, fitRes) => {
        let fitness = [];
        for (let i = 0; i < fitRes.rows.length; ++i)
          fitness.push(fitRes.rows.item(i));

        // Get Chapters
        tx.executeSql(
          `SELECT title FROM chapters WHERE date(completion_date) = ?`,
          [dateStr], // Note: SQLite date string matching needs to be precise based on your saving format
          (tx, learnRes) => {
            let learning = [];
            for (let i = 0; i < learnRes.rows.length; ++i)
              learning.push(learnRes.rows.item(i));

            callback({ fitness, learning });
          },
        );
      },
    );
  });
};
