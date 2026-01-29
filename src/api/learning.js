import db from './database';

// Toggle a chapter's status
export const toggleChapterStatus = (chapterId, isDone, callback) => {
  const date = isDone ? new Date().toISOString() : null; // Save timestamp if done

  db.transaction(tx => {
    tx.executeSql(
      'UPDATE chapters SET is_done = ?, completion_date = ? WHERE id = ?',
      [isDone ? 1 : 0, date, chapterId],
      (tx, results) => {
        if (results.rowsAffected > 0) callback(true);
      },
      error => console.log(error),
    );
  });
};

// Get all completed chapters (for loading the checklist)
export const getCompletedChapters = callback => {
  db.transaction(tx => {
    tx.executeSql(
      'SELECT id FROM chapters WHERE is_done = 1',
      [],
      (tx, results) => {
        let doneMap = {};
        for (let i = 0; i < results.rows.length; ++i) {
          doneMap[results.rows.item(i).id] = true;
        }
        callback(doneMap);
      },
    );
  });
};
