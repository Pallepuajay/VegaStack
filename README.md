# 🚀 SocialConnect: Premium Social Networking Platform

SocialConnect is a high-performance, aesthetically stunning social media application built with **Next.js 15**, **Prisma**, and **PostgreSQL (Supabase)**. It features a cosmic-inspired UI with immersive animations, real-time-like notifications, and a robust social graph.

## ✨ Core Features

### 🔐 Authentication & Security
- **Secure Auth**: JWT-based authentication with HTTP-only cookies.
- **Validation**: Strict server-side validation for emails, usernames, and passwords (bcryptjs).
- **Session Management**: Persistent sessions with full Login/Register/Logout flows.

### 📱 Social Graph & Feed
- **Personalized Feed**: Content aggregation from followed users + own posts.
- **Follow System**: Real-time follow/unfollow logic with unique constraints.
- **User Discovery**: Explore page to discover and connect with new users.

### 📝 Content Creation
- **Rich Posts**: Support for text (280 chars) and high-quality image uploads.
- **Image Optimization**: Direct integration with Supabase Storage (JPEG/PNG only, <2MB).
- **Social Interactions**: High-performance Like and Comment systems with denormalized counters for speed.

### 🔔 Real-time Ecosystem
- **Instant Notifications**: Dynamic triggers for Likes, Comments, and Follows.
- **Theme Engine**: Seamless transition between "Astro Dark" (glassmorphism/gradients) and "Clean Light" modes.

## 🛠 Tech Stack

- **Frontend**: Next.js 15 (App Router), Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes, JWT Auth
- **Database**: PostgreSQL via Supabase
- **ORM**: Prisma
- **UI Components**: Shadcn UI (Radix UI)

## 🚀 Getting Started

### Prerequisites
- Node.js 18.x or higher
- A Supabase account (for PostgreSQL and Storage)

### Setup
1. **Clone & Install**
   ```bash
   git clone https://github.com/Pallepuajay/VegaStack.git
   cd VegaStack
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file:
   ```env
   DATABASE_URL="your-postgresql-connection-string"
   DIRECT_URL="your-postgresql-direct-string"
   JWT_SECRET="your-secure-secret"
   NEXT_PUBLIC_SUPABASE_URL="your-supabase-url"
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="your-supabase-anon-key"
   ```

3. **Database Initialization**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Launch**
   ```bash
   npm run dev
   ```

## 📜 Assignment Specifications Compliance
- ✅ **Stateless Auth**: Implemented via JWT.
- ✅ **Data Integrity**: Postgres foreign keys and Prisma transactions.
- ✅ **Image Constraints**: Strictly enforced (JPEG/PNG, 2MB max).
- ✅ **Real-world UX**: Loading states, error handling, and responsive design.

---
*Created as part of the SocialConnect Web Application Assessment.*
