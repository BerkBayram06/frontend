// Etkinlik denetleyicisi: CRUD işlemleri, sahiplik kontrolü, yaklaşan etkinlikler, arama/filtreleme ve veri doğrulama mantığı.
import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

// Ortak 404 yanıt fonksiyonu
function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

// Etkinliği bulup sahipliği doğrular; bulunamazsa 404, sahibi farklıysa 403 yanıtı gönderir.
async function findOwnedEvent(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    notFound(res);
    return null;
  }
  const event = await Event.findById(req.params.id);
  if (!event) {
    notFound(res);
    return null;
  }
  if (String(event.owner) !== String(req.user.id)) {
    res.status(403).json({ error: { message: "Forbidden" } });
    return null;
  }
  return event;
}

const KORUNAN_ALANLAR = ["_id", "createdAt", "updatedAt", "__v", "owner"];

// GET /events (kategori ve metin araması filtreli, tarihe göre sıralı liste)
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (typeof category === "string" && category) filter.category = category;
    if (typeof search === "string" && search) {
      // ( * ? gibi işaretler aramayı bozmasın
      const guvenli = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" };
    }
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/upcoming (bugün ve gelecekteki etkinlikler, tarihe ve saate göre artan sıralı)
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event
      .find({ date: { $gte: todayStart() } })
      .sort({ date: 1, time: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/:id
export async function getEventById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return notFound(res);
    }
    const event = await Event.findById(req.params.id);
    if (!event) {
      return notFound(res);
    }
    res.json(event);
  } catch (err) {
    next(err);
  }
}

// POST /events
export async function createEvent(req, res, next) {
  try {
    const event = await Event.create({ ...(req.body ?? {}), owner: req.user.id });
    res.status(201).json(event);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400)
        .json({ error: { message: err.message } });
    }
    next(err);
  }
}

// PATCH /events/:id (sahiplik kontrolü + kısmi güncelleme)
export async function updateEvent(req, res, next) {
  try {
    const existing = await findOwnedEvent(req, res);
    if (!existing) return;

    const body = req.body ?? {};
    if (Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }
    const korunan = Object.keys(body).filter((k) => KORUNAN_ALANLAR.includes(k));
    if (korunan.length > 0) {
      return res.status(400)
        .json({ error: { message: `${korunan.join(", ")} cannot be changed` } });
    }
    const event = await Event.findByIdAndUpdate(req.params.id, body, {
      returnDocument: "after", // güncellenmiş kaydı döndür
      runValidators: true,     // schema kuralları burada da çalışsın
    });
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    // ValidationError ya da CastError → 400, diğerleri next(err)
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// DELETE /events/:id (sahiplik kontrolü + silme, 204 gövdesiz yanıt)
export async function deleteEvent(req, res, next) {
  try {
    const existing = await findOwnedEvent(req, res);
    if (!existing) return;

    await Event.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
