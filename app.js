const express = require('express');
const app = express();
const port = 3000;
const path = require('path');
const session = require('express-session');
const { QueryTypes } = require('sequelize');

require('dotenv').config();
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const db = require('./models');
const clientRoutes = require('./routes/client');
const adminRoutes = require('./routes/admin');
const apiRoutes = require('./routes/api');
const authRoutes = require("./routes/auth.route");

app.use(session({
  secret: 'onthitracnghiem_secret',
  resave: false,
  saveUninitialized: false, 
  cookie: {
    maxAge: 1000 * 60 * 60 
  }
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true })); 

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});


app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');
app.use(express.static(path.join(__dirname, 'public'))); 
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/admin', express.static(path.join(__dirname, 'public/admin'))); 

app.use('/', clientRoutes);
app.use('/admin', adminRoutes); 
app.use('/api', apiRoutes);
app.use(authRoutes); 


app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).send('Logout failed');
    }
    res.redirect('/');
  });
});
 
app.get("/cookie", (req, res) => { 
  console.log("SESSION:", req.session);
  console.log("USER:", req.session.user);
  console.log("COOKIE:", req.headers.cookie);
  res.json({ session: req.session, user: req.session.user, cookie: req.headers.cookie });
}); 

const listEndpoints = require("express-list-endpoints");
app.get("/api-docs", (req, res) => {
  const endpoints = [
    ...listEndpoints(app),
    ...listEndpoints(apiRoutes)
  ];
  let html = `<h1>API Documentation</h1><ul>`;
  endpoints.forEach(e => {
    html += `<li><b>${e.methods.join(",")}</b> ${e.path}</li>`;
  });
  html += `</ul>`;
  res.send(html);
});

 




app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
 
