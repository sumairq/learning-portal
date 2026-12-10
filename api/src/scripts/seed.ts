import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/user.js"; // Don't forget the .js extension
import Course from "../models/course.js";
import Enrollment from "../models/enrollment.js";
import { MONGO_URI } from "../config/env.js";
import { randomBytes } from "node:crypto";

const instructorPassword = randomBytes(12).toString("base64url");

const seedDatabase = async () => {
  try {
    // 1. Connect to MongoDB Atlas
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB Atlas");

    const dbName = mongoose.connection.name;
    if (dbName !== process.env.SEED_TARGET) {
      throw new Error(`Refusing to seed: connected to "${dbName}"`);
    }

    // 2. Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      Course.deleteMany({}),
      Enrollment.deleteMany({}),
    ]);
    console.log("Cleared existing collections");

    // 3. Insert seed data

    const [sarah, david, ayesha, marcus, elena] = await Promise.all([
      User.create({
        name: "Sarah Jenkins",
        email: "sarah.instructor@example.com",
        password: instructorPassword,
        role: "instructor",
      }),
      User.create({
        name: "David Chen",
        email: "david.instructor@example.com",
        password: instructorPassword,
        role: "instructor",
      }),
      User.create({
        name: "Ayesha Khan",
        email: "ayesha.student@example.com",
        password: "password123",
        role: "student",
      }),
      User.create({
        name: "Marcus Vance",
        email: "marcus.student@example.com",
        password: "password123",
        role: "student",
      }),
      User.create({
        name: "Elena Rostova",
        email: "elena.student@example.com",
        password: "password123",
        role: "student",
      }),
    ]);

    // Seed Users (Using .create() so the bcrypt pre-save hook hashes passwords)

    console.log(`Seeded ${User.length} users`);

    const [tsCourse, designCourse, businessCourse, algoCourse] =
      await Promise.all([
        Course.create({
          title: "Full-Stack TypeScript & Node.js Bootcamp",
          description:
            "Build production-ready REST APIs and scalable web apps using TypeScript, Express, and MongoDB.",
          instructorId: sarah._id,
          category: "programming",
          price: 79.99,
          lessons: [
            {
              title: "Course Introduction & Setup",
              videoUrl: "https://example.com",
              order: 1,
            },
            {
              title: "TypeScript Fundamentals & Interfaces",
              videoUrl: "https://example.com",
              order: 2,
            },
            {
              title: "Express Routing & Middleware",
              videoUrl: "https://example.com",
              order: 3,
            },
            {
              title: "Mongoose Schemas & Data Modeling",
              videoUrl: "https://example.com",
              order: 4,
            },
            {
              title: "JWT Authentication & Security",
              videoUrl: "https://example.com",
              order: 5,
            },
            {
              title: "Deploying to Cloud Infrastructure",
              videoUrl: "https://example.com",
              order: 6,
            },
          ],
        }),
        Course.create({
          title: "Modern UI/UX Design Systems with Figma",
          description:
            "Master auto-layout, design tokens, typography scales, and interactive prototyping from scratch.",
          instructorId: david._id,
          category: "design",
          price: 59.99,
          lessons: [
            {
              title: "Principles of Visual Hierarchy",
              videoUrl: "https://example.com",
              order: 1,
            },
            {
              title: "Color Theory & Accessibility",
              videoUrl: "https://example.com",
              order: 2,
            },
            {
              title: "Typography & Grid Systems",
              videoUrl: "https://example.com",
              order: 3,
            },
            {
              title: "Mastering Figma Auto-Layout",
              videoUrl: "https://example.com",
              order: 4,
            },
            {
              title: "Building Reusable Component Libraries",
              videoUrl: "https://example.com",
              order: 5,
            },
          ],
        }),
        Course.create({
          title: "SaaS Product Strategy & Growth",
          description:
            "Learn how to validate startup ideas, price software products, and scale customer acquisition.",
          instructorId: sarah._id,
          category: "business",
          price: 49.99,
          lessons: [
            {
              title: "Validating Problem-Solution Fit",
              videoUrl: "https://example.com",
              order: 1,
            },
            {
              title: "Customer Discovery Interviews",
              videoUrl: "https://example.com",
              order: 2,
            },
            {
              title: "Building a Lean MVP",
              videoUrl: "https://example.com",
              order: 3,
            },
            {
              title: "SaaS Pricing & Tier Models",
              videoUrl: "https://example.com",
              order: 4,
            },
            {
              title: "Tracking Churn, LTV, and CAC",
              videoUrl: "https://example.com",
              order: 5,
            },
            {
              title: "Go-To-Market Launch Playbook",
              videoUrl: "https://example.com",
              order: 6,
            },
            {
              title: "Scaling Organic Growth Channels",
              videoUrl: "https://example.com",
              order: 7,
            },
          ],
        }),
        Course.create({
          title: "Algorithms & Data Structures in JavaScript",
          description:
            "Ace technical coding interviews by mastering Big-O notation, trees, graphs, and dynamic programming.",
          instructorId: david._id,
          category: "programming",
          price: 0, // Free course example
          lessons: [
            {
              title: "Big-O Time & Space Complexity",
              videoUrl: "https://example.com",
              order: 1,
            },
            {
              title: "Hash Maps & Sliding Window Patterns",
              videoUrl: "https://example.com",
              order: 2,
            },
            {
              title: "Linked Lists, Stacks & Queues",
              videoUrl: "https://example.com",
              order: 3,
            },
            {
              title: "Binary Search Trees & Traversals",
              videoUrl: "https://example.com",
              order: 4,
            },
          ],
        }),
      ]);
    console.log(`Seeded ${Course.length} courses`);

    // Seed Enrollments (Linking student IDs, course IDs, and actual lesson _ids)
    const enrollments = await Enrollment.create([
      {
        courseId: tsCourse._id,
        userId: ayesha._id,
        completedLessons: tsCourse.lessons.map((l) => l._id), // All 6 completed
        amountPaid: tsCourse.price,
        status: "completed",
      },
      {
        courseId: tsCourse._id,
        userId: marcus._id,
        completedLessons: tsCourse.lessons.slice(0, 3).map((l) => l._id), // 3 of 6 completed
        amountPaid: tsCourse.price,
        status: "active",
      },
      {
        courseId: designCourse._id,
        userId: ayesha._id,
        completedLessons: designCourse.lessons.slice(0, 2).map((l) => l._id),
        amountPaid: designCourse.price,
        status: "active",
      },
      {
        courseId: designCourse._id,
        userId: elena._id,
        completedLessons: designCourse.lessons.map((l) => l._id),
        amountPaid: designCourse.price,
        status: "completed",
      },
      {
        courseId: businessCourse._id,
        userId: marcus._id,
        completedLessons: businessCourse.lessons.slice(0, 1).map((l) => l._id),
        amountPaid: businessCourse.price,
        status: "refunded",
      },
      {
        courseId: algoCourse._id,
        userId: elena._id,
        completedLessons: algoCourse.lessons.slice(0, 2).map((l) => l._id),
        amountPaid: 0,
        status: "active",
      },
    ]);
    console.log(`Seeded ${enrollments.length} enrollments`);

    console.log("Database seeded successfully");
    console.log(
      `Instructor password (not stored anywhere): ${instructorPassword}`,
    );
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exitCode = 1;
  } finally {
    // 4. Close connection so the terminal script exits cleanly
    await mongoose.connection.close();
    console.log("Connection closed");
  }
};

await seedDatabase();
