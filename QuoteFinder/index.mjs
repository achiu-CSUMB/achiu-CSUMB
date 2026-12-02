import 'dotenv/config';
import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    waitForConnections: true,
    ssl: 'Amazon RDS'
});

//routes
app.get('/', async (req, res) => {
    let authorSql = `SELECT authorId, firstName, lastName
                     FROM q_authors
                     ORDER BY lastName`;
    const [authors] = await pool.query(authorSql);

    let categorySql = `SELECT DISTINCT category
                       FROM q_quotes
                       ORDER BY category`;
    const [categories] = await pool.query(categorySql);

    res.render('index', { authors, categories });
});

app.get('/searchByKeyword', async (req, res) => {
    let keyword = req.query.keyword;
    let sql = `SELECT authorId, firstName, lastName, quote, category, likes
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE quote LIKE ?`;
    let sqlParams = [`%${keyword}%`];
    const [rows] = await pool.query(sql, sqlParams);
    res.render('results', { quotes: rows, searchLabel: `Keyword: "${keyword}"` });
});

app.get('/searchByAuthor', async (req, res) => {
    let authorId = req.query.authorId;
    let sql = `SELECT authorId, firstName, lastName, quote, category, likes
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE authorId = ?`;
    const [rows] = await pool.query(sql, [authorId]);
    res.render('results', { quotes: rows, searchLabel: 'Author' });
});

app.get('/searchByCategory', async (req, res) => {
    let category = req.query.category;
    let sql = `SELECT authorId, firstName, lastName, quote, category, likes
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE category = ?`;
    const [rows] = await pool.query(sql, [category]);
    res.render('results', { quotes: rows, searchLabel: `Category: ${category}` });
});

app.get('/searchByLikes', async (req, res) => {
    // Empty boxes default to "no limit"
    let minLikes = req.query.minLikes === '' ? 0 : Number(req.query.minLikes);
    let maxLikes = req.query.maxLikes === '' ? Number.MAX_SAFE_INTEGER : Number(req.query.maxLikes);

    let sql = `SELECT authorId, firstName, lastName, quote, category, likes
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE likes BETWEEN ? AND ?
               ORDER BY likes DESC`;
    const [rows] = await pool.query(sql, [minLikes, maxLikes]);
    res.render('results', { quotes: rows, searchLabel: `Likes: ${req.query.minLikes || 0} to ${req.query.maxLikes || 'any'}` });
});

// Local Web API: all info for one author
app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;
    let sql = `SELECT *
               FROM q_authors
               WHERE authorId = ?`;
    let [rows] = await pool.query(sql, [authorId]);
    res.send(rows);
});

app.get("/dbTest", async(req, res) => {
    try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

/*//for local
app.listen(3000, ()=>{
    console.log("Express server running")
})*/

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Express server running on port ${PORT}`);
});