// backend/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const StudentRequest = require("./models/StudentRequest"); // Make sure this exists

const app = express();
const PORT = 5000;

// Enable CORS so frontend can talk to backend
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb+srv://prekshasoudri444_db_user:LKwae5cHslPx1LTl@cluster0.ht7146c.mongodb.net/?appName=Cluster0")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

// Test route
app.get("/", (req, res) => res.send("Backend is working!"));

// POST route to save new requests
app.post("/submit", async (req, res) => {
    try {
        console.log("Received Data:", req.body); // 🔥 Should appear when you submit
        const { name, department, issue } = req.body;

        const newRequest = new StudentRequest({
            name,
            department,
            issue
        });

        await newRequest.save();
        res.json({ message: "Request saved to database!" });

    } catch (error) {
        console.error("Error saving request:", error);
        res.status(500).json({ message: "Error saving request", error });
    }
});

// GET route for admin panel to fetch all requests
app.get("/requests", async (req, res) => {
    const requests = await StudentRequest.find().sort({ date: -1 });
    res.json(requests);
});

// PUT route to update status (Approve/Reject)
app.put("/update/:id", async (req, res) => {
    const { status } = req.body;
    try {
        await StudentRequest.findByIdAndUpdate(req.params.id, { status });
        res.json({ message: "Status updated" });
    } catch (err) {
        res.status(500).json({ message: "Error updating status", err });
    }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
