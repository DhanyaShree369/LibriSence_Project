import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  category: { type: String, default: "General" },
  isbn: { type: String, default: "" },
  floor: { type: String, default: "1" },
  zone: { type: String, default: "A" },
  shelf: { type: String, default: "A1" },
  bay: { type: String, default: "1" },
  status: { type: String, enum: ["Available", "Issued"], default: "Available" },
  issuedTo: { type: String, default: "" },
  dueDate: { type: Date, default: null }
}, { timestamps: true });

const deskSchema = new mongoose.Schema({
  code: { type: String, unique: true, required: true },
  zone: { type: String, default: "Quiet Zone" },
  hasPower: { type: Boolean, default: false }
}, { timestamps: true });

const bookingSchema = new mongoose.Schema({
  deskCode: { type: String, required: true },
  studentName: { type: String, required: true },
  start: { type: Date, required: true },
  end: { type: Date, required: true },
  status: { type: String, enum: ["Booked", "Cancelled"], default: "Booked" }
}, { timestamps: true });

const reportSchema = new mongoose.Schema({
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
  bookTitle: { type: String, required: true },
  expectedLocation: { type: String, required: true },
  foundLocation: { type: String, required: true },
  reporter: { type: String, required: true },
  status: { type: String, enum: ["Open", "Resolved"], default: "Open" }
}, { timestamps: true });

const Book = mongoose.model("Book", bookSchema);
const Desk = mongoose.model("Desk", deskSchema);
const Booking = mongoose.model("Booking", bookingSchema);
const Report = mongoose.model("Report", reportSchema);

const locationText = (b) => `Floor ${b.floor}, Zone ${b.zone}, Shelf ${b.shelf}, Bay ${b.bay}`;

app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "LibriSense API" }));

app.post("/api/seed", async (_req, res) => {
  try {
    if (await Book.countDocuments() === 0) {
      await Book.insertMany([
        { title: "Database System Concepts", author: "Abraham Silberschatz", category: "Database", floor: "2", zone: "B", shelf: "B3", bay: "4" },
        { title: "Fundamentals of Database Systems", author: "Ramez Elmasri", category: "Database", floor: "2", zone: "B", shelf: "B3", bay: "2" },
        { title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Computer Science", floor: "1", zone: "A", shelf: "A2", bay: "1" },
        { title: "Clean Code", author: "Robert C. Martin", category: "Programming", floor: "1", zone: "C", shelf: "C1", bay: "3" },
        { title: "Artificial Intelligence: A Modern Approach", author: "Stuart Russell", category: "AI", floor: "3", zone: "A", shelf: "A4", bay: "2" }
      ]);
    }
    if (await Desk.countDocuments() === 0) {
      const desks = Array.from({ length: 12 }, (_, i) => ({
        code: `D${String(i + 1).padStart(2, "0")}`,
        zone: i < 6 ? "Quiet Zone" : "General Study",
        hasPower: [0, 2, 4, 6, 8, 10].includes(i)
      }));
      await Desk.insertMany(desks);
    }
    res.json({ message: "Demo data is ready." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get("/api/books", async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    const filter = q ? {
      $or: [
        { title: { $regex: q, $options: "i" } },
        { author: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } },
        { shelf: { $regex: q, $options: "i" } }
      ]
    } : {};
    res.json(await Book.find(filter).sort({ title: 1 }));
  } catch (error) { res.status(500).json({ message: error.message }); }
});

app.post("/api/books", async (req, res) => {
  try {
    const { title, author, category, floor, zone, shelf, bay, isbn } = req.body;
    if (!title || !author) return res.status(400).json({ message: "Book title and author are required." });
    const book = await Book.create({ title, author, category, floor, zone, shelf, bay, isbn });
    res.status(201).json(book);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

app.patch("/api/books/:id/checkout", async (req, res) => {
  try {
    const { studentName, dueDate } = req.body;
    if (!studentName) return res.status(400).json({ message: "Enter the student's name." });
    const book = await Book.findOneAndUpdate(
      { _id: req.params.id, status: "Available" },
      { status: "Issued", issuedTo: studentName, dueDate: dueDate ? new Date(dueDate) : null },
      { new: true }
    );
    if (!book) return res.status(409).json({ message: "Book is already issued or does not exist." });
    res.json(book);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

app.patch("/api/books/:id/return", async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { status: "Available", issuedTo: "", dueDate: null },
      { new: true }
    );
    if (!book) return res.status(404).json({ message: "Book not found." });
    res.json(book);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

app.get("/api/desks", async (req, res) => {
  try {
    const start = req.query.start ? new Date(req.query.start) : new Date();
    const end = req.query.end ? new Date(req.query.end) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: "Select a valid start and end time." });
    }
    const bookings = await Booking.find({
      status: "Booked",
      start: { $lt: end },
      end: { $gt: start }
    });
    const occupied = new Set(bookings.map(b => b.deskCode));
    const desks = await Desk.find().sort({ code: 1 });
    res.json(desks.map(d => ({
      ...d.toObject(),
      available: !occupied.has(d.code),
      booking: bookings.find(b => b.deskCode === d.code) || null
    })));
  } catch (error) { res.status(500).json({ message: error.message }); }
});

app.post("/api/bookings", async (req, res) => {
  try {
    const { deskCode, studentName, start, end } = req.body;
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (!deskCode || !studentName || Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate <= startDate) {
      return res.status(400).json({ message: "Provide a desk, student name and valid time slot." });
    }
    if (endDate - startDate > 2 * 60 * 60 * 1000 + 1000) {
      return res.status(400).json({ message: "A reservation can be up to two hours." });
    }
    const desk = await Desk.findOne({ code: deskCode });
    if (!desk) return res.status(404).json({ message: "Desk not found." });
    const collision = await Booking.findOne({
      deskCode, status: "Booked",
      start: { $lt: endDate },
      end: { $gt: startDate }
    });
    if (collision) return res.status(409).json({ message: "This desk has already been reserved for an overlapping time. Please select another desk." });
    const booking = await Booking.create({ deskCode, studentName, start: startDate, end: endDate });
    res.status(201).json(booking);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

app.get("/api/bookings", async (_req, res) => {
  try {
    res.json(await Booking.find({ status: "Booked" }).sort({ start: 1 }).limit(100));
  } catch (error) { res.status(500).json({ message: error.message }); }
});

app.get("/api/reports", async (_req, res) => {
  try { res.json(await Report.find().sort({ createdAt: -1 }).limit(100)); }
  catch (error) { res.status(500).json({ message: error.message }); }
});

app.post("/api/reports", async (req, res) => {
  try {
    const { bookId, foundLocation, reporter } = req.body;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found." });
    if (!foundLocation || !reporter) return res.status(400).json({ message: "Enter the found location and your name." });
    const report = await Report.create({
      bookId, bookTitle: book.title, expectedLocation: locationText(book),
      foundLocation, reporter
    });
    res.status(201).json(report);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

app.patch("/api/reports/:id/resolve", async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, { status: "Resolved" }, { new: true });
    if (!report) return res.status(404).json({ message: "Report not found." });
    res.json(report);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

app.get("/api/dashboard", async (_req, res) => {
  try {
    const [totalBooks, availableBooks, issuedBooks, totalDesks, openReports, activeBookings] = await Promise.all([
      Book.countDocuments(),
      Book.countDocuments({ status: "Available" }),
      Book.countDocuments({ status: "Issued" }),
      Desk.countDocuments(),
      Report.countDocuments({ status: "Open" }),
      Booking.countDocuments({ status: "Booked", end: { $gt: new Date() } })
    ]);
    res.json({ totalBooks, availableBooks, issuedBooks, totalDesks, openReports, activeBookings });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI. Create server/.env using server/.env.example.");
  process.exit(1);
}

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log("MongoDB connected successfully.");
    app.listen(PORT, () => console.log(`LibriSense API running at http://localhost:${PORT}`));
  })
  .catch(error => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
