import SQLite from 'react-native-sqlite-storage';

const db = SQLite.openDatabase(
  { name: 'fittrack.db', location: 'default' },
  () => {},
  error => console.log('Database Error: ', error),
);

export const initDatabase = () => {
  db.transaction(tx => {
    // 1. Table for Fitness Exercises (Push-ups, etc.)
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS exercises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        icon TEXT,
        goal INTEGER,
        category TEXT
      );`,
    );

    // 2. Table for Daily Fitness Logs
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS fitness_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        exercise_id INTEGER,
        reps INTEGER,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        note TEXT
      );`,
    );

    // 3. Table for fCC Courses
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        total_chapters INTEGER,
        is_completed INTEGER DEFAULT 0
      );`,
    );

    // 4. Table for fCC Chapters (Sub-sections)
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS chapters (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        course_id INTEGER,
        title TEXT,
        is_project INTEGER DEFAULT 0, 
        is_done INTEGER DEFAULT 0,
        completion_date DATETIME
      );`,
    );

    // 5. Table for User XP and Stats
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS user_stats (
        id INTEGER PRIMARY KEY,
        xp INTEGER DEFAULT 0,
        level INTEGER DEFAULT 1,
        streak INTEGER DEFAULT 0,
        last_active DATE
      );`,
    );
  });
};

export default db;
