const express = require("express");
const router = express.Router();
const {
  createContact,
  getAllContacts,
} = require("../controllers/contactController");

// Public — Contact form
router.post("/", createContact);

// Admin — View messages (protect later if needed)
router.get("/", getAllContacts);

module.exports = router;
