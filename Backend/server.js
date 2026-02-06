require("dotenv").config();
var express = require("express");
var cors = require("cors");
var bodyParser = require("body-parser");
const fetch = (...args) =>
    import("node-fetch").then(({ default: fetch }) => fetch(...args));

const ClientID = process.env.ClientID
const ClientSecret = process.env.ClientSecret;

var accessToken = "";
var app = express(); 

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.json({ type: "text/*" }));
app.use(bodyParser.urlencoded({ extended: false }));

// Enabled Access-Control-Allow-Origin", "*" in the header so as to by-pass the CORS error.
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  next();
});

app.get('/getAccessToken', async function (req, res) {
    console.log(req.query.code);
    const params = "?client_id=" + ClientID + "&client_secret=" + ClientSecret + "&code=" + req.query.code;
    await fetch("https://github.com/login/oauth/access_token" + params, {
        method: "POST",
        headers: {
            "Accept": "application/json"
        }
    }).then(response => response.json())
        .then(data => {
            console.log(data);
            res.json(data);
            accessToken = data.access_token;
        })
        .catch(error => {
            console.error("Error fetching access token:", error);
            res.status(500).json({ error: "Failed to fetch access token" });
        });
})

app.get('/getUserData', async function (req, res) {
    req.get("Authorization"); //Bearer AccessToken
    await fetch("https://api.github.com/user", {
        method: "GET",
        headers: {
            "Authorization": req.get("Authorization")
        }
    }).then(response => response.json())
        .then(data => {
            console.log(data);
            res.json(data);
        })
        .catch(error => {
            console.error("Error fetching user data:", error);
            res.status(500).json({ error: "Failed to fetch user data" });
        });
})  

app.get('/getUserRepos', async (req, res) => {
  
console.log("Access Token in getUserRepos:", accessToken);
  try {
    const response = await fetch('https://api.github.com/user/repos?sort=updated&per_page=20', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch repos' });
  }
});

app.listen(4000, function () {
    console.log("Server is running on port 4000")
})