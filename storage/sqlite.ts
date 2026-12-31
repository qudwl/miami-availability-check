import * as SQLite from "expo-sqlite";
import Course from "../model/Course";
import Schedule from "../model/Schedule";

const coursesDB = SQLite.openDatabaseSync("courses.db");

const init = async () => {
  coursesDB.execSync(`CREATE TABLE IF NOT EXISTS courses (
    crn INTEGER PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    cid INTEGER NOT NULL,
    section TEXT NOT NULL,
    credits INTEGER NOT NULL);`);
  coursesDB.execSync(`CREATE TABLE IF NOT EXISTS schedules (
    crn INTEGER PRIMARY KEY NOT NULL,
    start INTEGER NOT NULL,
    end INTEGER NOT NULL,
    day INTEGER NOT NULL,
    buildingName TEXT NOT NULL,
    buildingCode TEXT NOT NULL);`);
};

const insertCourse = (course: Course) => {
  coursesDB.runSync(
    `INSERT INTO courses (crn, title, subject, description, cid, section, credits) VALUES (?, ?, ?, ?, ?, ?, ?);`,
    [
      course.crn,
      course.title,
      course.subject,
      course.description,
      course.cid,
      course.section,
      course.credits,
    ]
  );
  for (const schedule of course.times) {
    coursesDB.runSync(
      `INSERT INTO schedules (crn, start, end, day, buildingName, buildingCode) VALUES (?, ?, ?, ?, ?, ?);`,
      [
        course.crn,
        schedule.start,
        schedule.end,
        schedule.day,
        schedule.buildingName,
        schedule.buildingCode,
      ]
    );
  }
};

const getDBClasses = async () => {
  const courses = coursesDB.getAllSync<any>(`SELECT * FROM courses;`, []);
  const schedules = coursesDB.getAllSync<any>(`SELECT * FROM schedules;`, []);

  courses.forEach((course: any) => {
    course.times = [];
    schedules.forEach((schedule: any) => {
      if (course.crn === schedule.crn) {
        course.times.push(
          new Schedule(
            schedule.start,
            schedule.end,
            schedule.day,
            schedule.buildingName,
            schedule.buildingCode
          )
        );
      }
    });
  });

  console.log(courses);
  return courses;
};

const getSavedCourses = async () => {
  return coursesDB.getAllSync<any>(`SELECT * FROM courses;`, []);
};

const deleteCourse = (crn: number) => {
  coursesDB.runSync(`DELETE FROM courses WHERE crn = ?;`, [crn]);
};

const deleteAll = () => {
  coursesDB.runSync(`DELETE FROM courses;`);
  coursesDB.runSync(`DELETE FROM schedules;`);
};

const seeIfCourseIsSaved = async (crn: number) => {
  const course = coursesDB.getAllSync<any>(
    `SELECT * FROM courses WHERE crn = ?;`,
    [crn]
  );

  return course.length > 0;
};

export {
  init,
  insertCourse,
  getSavedCourses,
  deleteCourse,
  deleteAll,
  getDBClasses,
  seeIfCourseIsSaved,
};
