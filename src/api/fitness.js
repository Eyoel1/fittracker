// src/api/fitness.js
import db from './database';

/**
 * 1. Seed Default Exercises
 * Checks if the table is empty and adds the basics.
 */
export const seedExercises = () => {
  db.transaction(tx => {
    tx.executeSql('SELECT * FROM exercises', [], (tx, results) => {
      if (results.rows.length === 0) {
        const defaults = [
          ['Push-ups', 'arm-flex', 100, 'Chest'],
          ['Squats', 'human-handsdown', 100, 'Legs'],
          ['Sit-ups', 'human-handsup', 100, 'Core'],
          ['Pull-ups', 'human-greeting', 50, 'Back'],
          ['Plank (Sec)', 'yoga', 60, 'Core'],
          ['Running (Km)', 'run', 5, 'Cardio'],
          ['Dips', 'arm-flex-outline', 50, 'Arms'],
        ];

        defaults.forEach(ex => {
          tx.executeSql(
            'INSERT INTO exercises (name, icon, goal, category) VALUES (?, ?, ?, ?)',
            ex,
          );
        });
        console.log('Default exercises seeded successfully.');
      }
    });
  });
};

/**
 * 2. Get All Exercises
 * Used to populate the Fitness Screen grid.
 */
export const getExercises = callback => {
  db.transaction(tx => {
    tx.executeSql('SELECT * FROM exercises', [], (tx, results) => {
      let temp = [];
      for (let i = 0; i < results.rows.length; ++i)
        temp.push(results.rows.item(i));
      callback(temp);
    });
  });
};

/**
 * 3. Add a Workout Log
 * Saves the reps/sets to the database with a timestamp.
 */
export const addLog = (exerciseId, reps, note, callback) => {
  db.transaction(tx => {
    tx.executeSql(
      'INSERT INTO fitness_logs (exercise_id, reps, note) VALUES (?, ?, ?)',
      [exerciseId, reps, note],
      (tx, results) => {
        if (results.rowsAffected > 0) callback(true);
        else callback(false);
      },
      error => console.log('Add Log Error: ', error),
    );
  });
};

/**
 * 4. Get Today's Fitness Stats
 * Aggregates logs from the current day to show totals (e.g., "Pushups: 50").
 */
export const getTodayStats = callback => {
  db.transaction(tx => {
    tx.executeSql(
      `SELECT e.name, SUM(l.reps) as total 
       FROM fitness_logs l 
       JOIN exercises e ON l.exercise_id = e.id 
       WHERE date(l.timestamp, 'localtime') = date('now', 'localtime')
       GROUP BY e.name`,
      [],
      (tx, results) => {
        let temp = [];
        for (let i = 0; i < results.rows.length; ++i)
          temp.push(results.rows.item(i));
        callback(temp);
      },
    );
  });
};

/**
 * 5. Get Combined User Stats (Body & Mind)
 * Calculates Level and XP based on total reps + total chapters completed.
 */
export const getUserStats = callback => {
  db.transaction(tx => {
    // A. Get Total Fitness Reps (All time)
    tx.executeSql(
      'SELECT SUM(reps) as totalReps FROM fitness_logs',
      [],
      (tx, res1) => {
        const totalReps = res1.rows.item(0).totalReps || 0;

        // B. Get Total Chapters Completed (All time)
        tx.executeSql(
          'SELECT COUNT(*) as totalChapters FROM chapters WHERE is_done = 1',
          [],
          (tx, res2) => {
            const totalChapters = res2.rows.item(0).totalChapters || 0;

            // CALCULATION LOGIC:
            // 1 Rep = 1 XP
            // 1 Coding Chapter = 50 XP
            const xp = totalReps + totalChapters * 50;

            // Level Logic: Level up every 1000 XP
            const level = Math.floor(xp / 1000) + 1;

            // Progress towards next level (0.0 to 1.0)
            const currentLevelBase = (level - 1) * 1000;
            const nextLevelXp = level * 1000;
            const progress = (xp - currentLevelBase) / 1000;

            callback({
              xp,
              level,
              progress: progress,
              nextLevelXp,
              totalReps,
              totalChapters,
            });
          },
        );
      },
    );
  });
};
