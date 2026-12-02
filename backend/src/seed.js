// Veritabanını sıfırlayıp tohum kullanıcısı ile 6 adet tohum etkinliğini ekleyen betik.
import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

await connectDatabase();
await Event.deleteMany({});
await User.deleteMany({});

const passwordHash = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);
const seedUser = await User.create({
  name: "Seed Kullanıcısı",
  email: "seed@kampus.local",
  passwordHash,
});

const eventsWithOwner = seedEvents.map((event) => ({
  ...event,
  owner: seedUser._id,
}));

const created = await Event.insertMany(eventsWithOwner);
console.log(`${created.length} etkinlik eklendi`);
await mongoose.disconnect();
