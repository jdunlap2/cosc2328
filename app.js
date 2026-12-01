// IC1 – COSC 2328 – Professor McCurry
// Implemented by: Jessica Dunlap

require('dotenv').config();                              // NEW — IC19: read .env and load values into process.env
const express = require("express");                      // load the Express web framework
const path    = require("path");                         // built-in Node module for working with file paths
const app     = express();                               // create the Express application
const PORT    = process.env.PORT || 3000; // NEW — IC19: use PORT from .env, fall back to 3000

const cookieParser = require('cookie-parser');     // ADD — IC24
const session      = require('express-session');   // ADD — IC24

// ic20
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());                           // ADD — IC24
app.use(session({                                  // ADD — IC24
  secret: 'cosc2328-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 }
}));

// IC19 — mission status route
app.get('/ic19/status', (req, res) => {                  // NEW — IC19: GET route, responds with plain text
  res.send(`Mission Zone: ${process.env.MISSION_ZONE} | Alert Level: ${process.env.ALERT_LEVEL}`);
});

// IC19 — config route (returns JSON)
app.get('/ic19/config', (req, res) => {                  // NEW — IC19: GET route, responds with JSON
  res.json({
    zone:       process.env.MISSION_ZONE,
    alert:      process.env.ALERT_LEVEL,
    port:       PORT,
    serverTime: new Date().toISOString(),
  });
});

// ic20

app.use("/ic20", require("./routes/ic20-routes"));

//hw 9
app.use('/hw9', require('./routes/hw9-routes'));  // NEW — HW9: mount hw9 router

//ic22
app.use("/ic22", require("./routes/ic22-routes"));

//ic23
app.use("/ic23", require("./routes/ic23-routes"));

app.use("/ic24", require("./routes/ic24-routes"));  // NEW — IC24: mount ic24 router

app.use('/api/hw11', require('./routes/hw11-routes'));  // NEW — HW11


app.listen(PORT, "0.0.0.0", () =>                        // 0.0.0.0 makes the server reachable from the droplet
  console.log(`Running on http://localhost:${PORT}`)
);
