const sqlite3 = require('better-sqlite3');

// 检查decoration_aaa.db数据库
console.log('=== Checking decoration_aaa.db ===');
const db_aaa = sqlite3('./decoration_aaa.db');
const users_aaa = db_aaa.prepare('SELECT * FROM users').all();
console.log('Users in decoration_aaa.db:');
console.log(users_aaa);
const fanta_aaa = db_aaa.prepare('SELECT * FROM users WHERE username = ?').get('fanta');
console.log('\nUser "fanta" in decoration_aaa.db:');
console.log(fanta_aaa);
db_aaa.close();

// 检查decoration.db数据库
console.log('\n=== Checking decoration.db ===');
const db_cyq = sqlite3('./decoration.db');
const users_cyq = db_cyq.prepare('SELECT * FROM users').all();
console.log('Users in decoration.db:');
console.log(users_cyq);
const fanta_cyq = db_cyq.prepare('SELECT * FROM users WHERE username = ?').get('fanta');
console.log('\nUser "fanta" in decoration.db:');
console.log(fanta_cyq);
db_cyq.close();