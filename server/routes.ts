import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import MemoryStore from "memorystore";

const scryptAsync = promisify(scrypt);
const SessionStore = MemoryStore(session);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // --- Auth Setup ---
  const sessionSettings = {
    cookie: { maxAge: 86400000 },
    store: new SessionStore({ checkPeriod: 86400000 }),
    resave: false,
    saveUninitialized: false,
    secret: process.env.SESSION_SECRET || "default_secret",
  };

  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) return done(null, false, { message: "Incorrect username." });

        const [salt, key] = user.password.split(":");
        const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;

        if (timingSafeEqual(Buffer.from(key, "hex"), derivedKey)) {
          return done(null, user);
        } else {
          return done(null, false, { message: "Incorrect password." });
        }
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  async function hashPassword(password: string) {
    const salt = randomBytes(16).toString("hex");
    const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
    return `${salt}:${derivedKey.toString("hex")}`;
  }

  // --- Auth Routes ---
  app.post(api.auth.register.path, async (req, res, next) => {
    try {
      const existing = await storage.getUserByUsername(req.body.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists" });
      }
      const hashedPassword = await hashPassword(req.body.password);
      const user = await storage.createUser({
        ...req.body,
        password: hashedPassword,
      });
      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json(user);
      });
    } catch (e) {
      next(e);
    }
  });

  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    res.json(req.user);
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (req.isAuthenticated()) return res.json(req.user);
    res.sendStatus(401);
  });

  // --- API Routes (Protected) ---
  const isAuthenticated = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) return next();
    res.status(401).send("Unauthorized");
  };

  // Rooms
  app.get(api.rooms.list.path, isAuthenticated, async (req, res) => {
    const rooms = await storage.getRooms();
    res.json(rooms);
  });
  app.post(api.rooms.create.path, isAuthenticated, async (req, res) => {
    const room = await storage.createRoom(req.body);
    res.status(201).json(room);
  });
  app.patch(api.rooms.update.path, isAuthenticated, async (req, res) => {
    const room = await storage.updateRoom(parseInt(req.params.id), req.body);
    res.json(room);
  });
  app.delete(api.rooms.delete.path, isAuthenticated, async (req, res) => {
    await storage.deleteRoom(parseInt(req.params.id));
    res.sendStatus(204);
  });

  // Bookings
  app.get(api.bookings.list.path, isAuthenticated, async (req, res) => {
    const bookings = await storage.getBookings();
    res.json(bookings);
  });
  app.post(api.bookings.create.path, isAuthenticated, async (req, res) => {
    const booking = await storage.createBooking(req.body);
    res.status(201).json(booking);
  });
  app.patch(api.bookings.update.path, isAuthenticated, async (req, res) => {
    const booking = await storage.updateBooking(parseInt(req.params.id), req.body);
    res.json(booking);
  });

  // Menu & Orders
  app.get(api.menu.list.path, isAuthenticated, async (req, res) => {
    const items = await storage.getMenuItems();
    res.json(items);
  });
  app.post(api.menu.create.path, isAuthenticated, async (req, res) => {
    const item = await storage.createMenuItem(req.body);
    res.status(201).json(item);
  });
  app.get(api.orders.list.path, isAuthenticated, async (req, res) => {
    const orders = await storage.getOrders();
    res.json(orders);
  });
  app.post(api.orders.create.path, isAuthenticated, async (req, res) => {
    const order = await storage.createOrder(req.body);
    res.status(201).json(order);
  });
  app.patch(api.orders.update.path, isAuthenticated, async (req, res) => {
    const order = await storage.updateOrder(parseInt(req.params.id), req.body);
    res.json(order);
  });

  // Events
  app.get(api.events.list.path, isAuthenticated, async (req, res) => {
    const events = await storage.getEvents();
    res.json(events);
  });
  app.post(api.events.create.path, isAuthenticated, async (req, res) => {
    const event = await storage.createEvent(req.body);
    res.status(201).json(event);
  });

  // Seed Data
  if ((await storage.getRooms()).length === 0) {
    await storage.createRoom({ number: "101", type: "Deluxe", price: 20000, status: "available", capacity: 2, description: "Ocean view deluxe room" });
    await storage.createRoom({ number: "102", type: "Suite", price: 45000, status: "occupied", capacity: 4, description: "Presidential suite" });
    await storage.createRoom({ number: "103", type: "Standard", price: 15000, status: "available", capacity: 2, description: "Cozy garden view room" });
    
    const hashed = await hashPassword("admin123");
    await storage.createUser({ 
      username: "admin", 
      password: hashed, 
      role: "admin", 
      name: "Hotel Manager", 
      email: "admin@luxuryhotel.com" 
    });
  }

  return httpServer;
}
