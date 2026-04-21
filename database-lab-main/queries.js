/**
 * Database lab — queries.js
 * ---------------------
 * Standalone script: connect to the same DB, run example aggregate SELECTs.
 * Run after you have submitted at least one CV via the web form:
 * node queries.js
 * npm run queries
 */

const { connectDb, getPool } = require('./db');

async function runQueries() {
  await connectDb();
  const pool = getPool();

  // —— QUERY 1: COUNT — how many courses per person
  console.log('\n── QUERY 1: Number of courses per person ──');
  const [courseCounts] = await pool.query(`
    SELECT p.fName, p.lName, COUNT(c.idcourse) AS courseCount
    FROM person p
    LEFT JOIN course c ON c.person_idperson = p.idperson
    GROUP BY p.idperson
    ORDER BY courseCount DESC
  `);
  courseCounts.forEach(row => console.log(`   ${row.fName} ${row.lName} → ${row.courseCount} course(s)`));

  // —— QUERY 2: only persons with more than 1 project
  console.log('\n── QUERY 2: Persons with more than 1 project ──');
  const [topPerson] = await pool.query(`
    SELECT p.fName, p.lName, COUNT(pr.idproject) AS projectCount
    FROM person p
    INNER JOIN project pr ON pr.person_idperson = p.idperson
    GROUP BY p.idperson
    HAVING projectCount > 1
    ORDER BY projectCount DESC
  `);
  topPerson.forEach(t => console.log(`   ${t.fName} ${t.lName} — ${t.projectCount} project(s)`));

  // —— QUERY 3: DISTINCT — list unique countries
  console.log('\n── QUERY 3: Unique countries ──');
  const [distinctCountries] = await pool.query('SELECT DISTINCT country FROM person ORDER BY country ASC');
  distinctCountries.forEach(row => console.log(`   ${row.country || 'N/A'}`));

  // —— QUERY 4: DELETE — remove persons with no city set
  console.log('\n── QUERY 4: Delete persons with no city ──');
  // Disable foreign key checks to allow deletion
  await pool.query('SET FOREIGN_KEY_CHECKS = 0');
  const [deleteResult] = await pool.query("DELETE FROM person WHERE city IS NULL OR city = ''");
  await pool.query('SET FOREIGN_KEY_CHECKS = 1');
  console.log(`   Deleted ${deleteResult.affectedRows} person(s) with no city.`);

  // —— QUERY 5: UPDATE — update email for person with id = 1
  console.log('\n── QUERY 5: Update email for person with id = 1 ──');
  const [updateResult] = await pool.query("UPDATE person SET email = 'test@updated.com' WHERE idperson = 1");
  console.log(`   Updated ${updateResult.affectedRows} person(s) email(s).`);


// ======================================== TASK =============================================================

  // 1- Show persons who are enrolled in more than 2 courses
  console.log('\n── TASK 1 ──');
  const [task1] = await pool.query(`
    SELECT CONCAT(p.fName, ' ', p.lName) AS fullName, COUNT(c.idcourse) AS courseCount
    FROM person p
    JOIN course c ON c.person_idperson = p.idperson
    GROUP BY p.idperson
    HAVING courseCount > 2
  `);
  task1.forEach(r => console.log(`   ${r.fullName}: ${r.courseCount} course(s)`));

  // 2- list countries with more than 2 persons
  console.log('\n── TASK 2 ──');
  const [task2] = await pool.query(`
    SELECT country, COUNT(idperson) AS personCount
    FROM person
    GROUP BY country
    HAVING personCount > 2
  `);
  task2.forEach(r => console.log(`   ${r.country}: ${r.personCount} person(s)`));

  // 3- Update email for persons with at least one project
  console.log('\n── TASK 3 ──');
  const [task3] = await pool.query(`
    UPDATE person p
    SET p.email = CONCAT(LOWER(p.fName), LOWER(p.lName), '@company.com')
    WHERE EXISTS (SELECT 1 FROM project pr WHERE pr.person_idperson = p.idperson)
  `);
  console.log(`   Task 3: Updated ${task3.affectedRows} emails.`);

  // 4- Delete all courses belonging to persons from 'Egypt'
  console.log('\n── TASK 4 ──');
  const [task4] = await pool.query(`
    DELETE FROM course 
    WHERE person_idperson IN (SELECT idperson FROM person WHERE country = 'Egypt')
  `);
  console.log(`   Task 4: Deleted ${task4.affectedRows} courses.`);

  // 5- Average languages spoken per country (> 1)
  console.log('\n── TASK 5 ──');
  const [task5] = await pool.query(`
    SELECT p.country, AVG(langCount.lCount) AS avgLanguages
    FROM person p
    JOIN (
      SELECT person_idperson, COUNT(idlanguage) AS lCount
      FROM language 
      GROUP BY person_idperson
    ) AS langCount ON p.idperson = langCount.person_idperson
    GROUP BY p.country
    HAVING avgLanguages > 1
  `);
  task5.forEach(r => console.log(`   ${r.country}: Avg languages ${parseFloat(r.avgLanguages).toFixed(2)}`));

  await pool.end();
}

runQueries().catch(err => console.error('Error:', err.message));