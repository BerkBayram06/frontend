// Etkinlik denetleyicisi: MongoDB sorguları ve veri doğrulama mantığı.
import mongoose from "mongoose";
import { Event } from "../models/event-model.js";

// GET /events (?category=... isteğe bağlı)
export async function getEvents(req, res, next) {
  try {
    const filter = req.query.category
      ? { category: req.query.category } : {};
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/:id
export async function getEventById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404)
        .json({ error: { message: "Event not found" } });
    }
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404)
        .json({ error: { message: "Event not found" } });
    }
    res.json(event);
  } catch (err) {
    next(err);
  }
}

// POST /events
export async function createEvent(req, res, next) {
  try {
    const { title, category, capacity, date, time, location, description } = req.body ?? {};
    if (!title || !category || !date) {
      return res.status(400).json({
        error: { message: "title, category and date are required" },
      });
    }
    const event = await Event.create({
      title,
      category,
      capacity: Number(capacity) || 0,
      date,
      time: time ?? "",
      location: location ?? "",
      description: description ?? "",
    });
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
}
