const Contact = require("../models/Contact");

// PUBLIC — Submit contact message
exports.createContact = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        message: "Name, email and message are required",
      });
    }

    const contact = await Contact.create({
      name,
      email,
      message,
    });

    res.status(201).json({
      message: "Message received successfully",
      id: contact._id,
    });
  } catch (err) {
    res.status(500).json({
      message: "Failed to submit message",
      error: err.message,
    });
  }
};

// ADMIN — Get all messages (for future admin UI)
exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch messages",
      error: err.message,
    });
  }
};
