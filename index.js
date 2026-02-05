const express = require("express");
const cors = require("cors");
const dns = require("dns");
const bodyParser = require("body-parser");

const app = express();

// Enable CORS
app.use(cors({ optionsSuccessStatus: 200 }));

// Body parser middleware
app.use(bodyParser.urlencoded({ extended: false }));

// Serve static files
app.use(express.static("public"));

// Homepage
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

// In-memory database
let urlDatabase = [];
let shortId = 1;

/*
 POST /api/shorturl
*/
app.post("/api/shorturl", (req, res) => {
  const originalUrl = req.body.url;

  let parsedUrl;
  try {
    parsedUrl = new URL(originalUrl);
  } catch (err) {
    return res.json({ error: "invalid url" });
  }

  dns.lookup(parsedUrl.hostname, (err) => {
    if (err) {
      return res.json({ error: "invalid url" });
    }

    const short_url = shortId++;

    urlDatabase.push({
      original_url: parsedUrl.href, // ✅ IMPORTANT FIX
      short_url: short_url
    });

    res.json({
      original_url: parsedUrl.href,
      short_url: short_url
    });
  });
});


/*
 GET /api/shorturl/:short_url
*/
app.get("/api/shorturl/:short_url", (req, res) => {
  const shortUrl = Number(req.params.short_url);
  const found = urlDatabase.find(
    item => item.short_url === shortUrl
  );

  if (!found) {
    return res.json({ error: "invalid url" });
  }

  // ✅ IMPORTANT: no status code here (FCC requirement)
  res.redirect(found.original_url);
});

// Start server only if this file is run directly (prevents tests from reopening the port)
if (require.main === module) {
  const listener = app.listen(process.env.PORT || 3000, () => {
    console.log("Your app is listening on port " + listener.address().port);
  });
}

// Export app for testing/importing without starting the listener
module.exports = app;
