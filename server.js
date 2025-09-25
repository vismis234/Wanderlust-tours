const express = require("express");
const fs = require("fs");
const path = require("path");
const session = require("express-session");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.use(session({
  secret: process.env.SESSION_SECRET || "wanderlust-secret",
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 30 * 60 * 1000 }
}));

const DATA_DIR = path.join(__dirname, "data");
const TOURS_FILE = path.join(DATA_DIR, "tours.json");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");

function read(filePath) {
  try { return JSON.parse(fs.readFileSync(filePath, "utf8") || "[]"); }
  catch (e) { return []; }
}
function write(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

if (!fs.existsSync(TOURS_FILE)) write(TOURS_FILE, []);
if (!fs.existsSync(BOOKINGS_FILE)) write(BOOKINGS_FILE, []);

app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.get("/about", (req, res) => res.sendFile(path.join(__dirname, "public", "about.html")));
app.get("/contact", (req, res) => res.sendFile(path.join(__dirname, "public", "contact.html")));
app.get("/booking", (req, res) => res.sendFile(path.join(__dirname, "public", "booking.html")));
app.get("/booking-confirmation", (req, res) => res.sendFile(path.join(__dirname, "public", "booking-confirmation.html")));
app.get("/admin-login", (req, res) => res.sendFile(path.join(__dirname, "public", "admin-login.html")));
app.get("/admin", (req, res) => {
  if (!req.session || !req.session.admin) return res.redirect('/admin-login');
  return res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.get("/api/tours", (req, res) => res.json(read(TOURS_FILE)));

app.post("/api/booking", (req, res) => {
  const { destination, checkIn, checkOut, guests, name, email, phone, tourId, nights } = req.body;
  if (!destination || !checkIn || !checkOut || !guests || !name || !email) {
    return res.status(400).json({ success: false, error: "Missing required fields" });
  }
  const bookings = read(BOOKINGS_FILE);
  const id = Date.now();
  const bookingReference = "WL" + id;
  const computedNights = nights ? Number(nights) : Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / (1000*60*60*24)));
  const newBooking = { id, bookingReference, tourId: tourId||null, destination, checkIn, checkOut, guests:Number(guests), nights: computedNights, name, email, phone, status: "Pending", createdAt: new Date().toISOString() };
  bookings.push(newBooking);
  write(BOOKINGS_FILE, bookings);
  res.json({ success: true, booking: newBooking });
});

app.post("/api/admin-login", (req, res) => {
  const { username, password } = req.body;
  const ADMIN_USER = process.env.ADMIN_USER || "admin";
  const ADMIN_PASS = process.env.ADMIN_PASS || "password123";
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    req.session.admin = true;
    return res.json({ success: true });
  }
  return res.status(401).json({ success: false, message: "Invalid credentials" });
});

app.post("/api/admin-logout", (req, res) => {
  req.session.destroy(()=> res.json({ success: true }));
});

function requireAdmin(req, res, next) {
  if (req.session && req.session.admin) return next();
  return res.status(401).json({ error: "Unauthorized" });
}

app.get("/api/bookings", requireAdmin, (req, res) => res.json(read(BOOKINGS_FILE)));

app.patch("/api/bookings/:id/status", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;
  if (!["Pending","Approved","Cancelled"].includes(status)) return res.status(400).json({ error: "Invalid status" });
  const bookings = read(BOOKINGS_FILE);
  const idx = bookings.findIndex(b => Number(b.id) === id);
  if (idx === -1) return res.status(404).json({ error: "Booking not found" });
  bookings[idx].status = status;
  bookings[idx].updatedAt = new Date().toISOString();
  write(BOOKINGS_FILE, bookings);
  res.json({ success: true, booking: bookings[idx] });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
