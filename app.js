const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const session = require('express-session');

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use(session({
    secret: 'netflixsecret',
    resave: false,
    saveUninitialized: true
}));

app.set('view engine', 'ejs');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'netflix_data'
});

db.connect((err) => {
    if(err){
        console.log(err);
    }
    else{
        console.log("MySQL Connected...");
    }
});

function checkLogin(req,res,next){

    if(req.session.loggedIn){
        next();
    }
    else{
        res.redirect('/login');
    }
}

app.get('/login',(req,res)=>{
    res.render('login',{error:''});
});

app.post('/login',(req,res)=>{

    const { username,password } = req.body;

    if(username === 'admin' && password === '1234'){

        req.session.loggedIn = true;

        res.redirect('/');
    }
    else{

        res.render('login',{
            error:'Invalid Username or Password'
        });
    }
});

app.get('/logout',(req,res)=>{

    req.session.destroy(()=>{
        res.redirect('/login');
    });

});

app.get('/', checkLogin, (req, res) => {

    db.query("SELECT * FROM subscriptions", (err, results) => {

        if(err){
            console.log(err);
        }
        else{
            res.render('index', {
                subscriptions: results
            });
        }
    });

});

app.get('/add', checkLogin, (req,res)=>{
    res.render('add');
});

app.post('/save', checkLogin, (req,res)=>{

    const {
        plan_name,
        monthly_price,
        video_quality,
        screens_allowed,
        subscription_status
    } = req.body;

    const sql = `
        INSERT INTO subscriptions
        (plan_name, monthly_price, video_quality, screens_allowed, subscription_status)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            plan_name,
            monthly_price,
            video_quality,
            screens_allowed,
            subscription_status
        ],
        (err)=>{

            if(err){
                console.log(err);
            }
            else{
                res.redirect('/');
            }
        }
    );
});

app.get('/edit/:id', checkLogin, (req,res)=>{

    const sql =
    "SELECT * FROM subscriptions WHERE id=?";

    db.query(sql,[req.params.id],(err,results)=>{

        if(err){
            console.log(err);
            return res.send("Database Error");
        }

        if(results.length === 0){
            return res.send("Subscription Not Found");
        }

        res.render('edit',{
            subscription: results[0]
        });

    });
});

app.post('/update/:id', checkLogin, (req,res)=>{

    const {
        plan_name,
        monthly_price,
        video_quality,
        screens_allowed,
        subscription_status
    } = req.body;

    const sql = `
        UPDATE subscriptions
        SET
        plan_name=?,
        monthly_price=?,
        video_quality=?,
        screens_allowed=?,
        subscription_status=?
        WHERE id=?
    `;

    db.query(
        sql,
        [
            plan_name,
            monthly_price,
            video_quality,
            screens_allowed,
            subscription_status,
            req.params.id
        ],
        (err)=>{

            if(err){
                console.log(err);
            }
            else{
                res.redirect('/');
            }
        }
    );
});

app.get('/delete/:id', checkLogin, (req,res)=>{

    const sql =
    "DELETE FROM subscriptions WHERE id=?";

    db.query(sql,[req.params.id],(err)=>{

        if(err){
            console.log(err);
        }
        else{
            res.redirect('/');
        }

    });
});

app.listen(3000,()=>{
    console.log("Server started on port 3000");
});