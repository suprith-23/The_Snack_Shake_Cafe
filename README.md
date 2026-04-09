# The Snack Shakes Cafe — Complete Digital Ecosystem (All Phases Complete)

A production-ready, scalable web platform for modern cafes featuring customer ordering, admin dashboard, POS system, loyalty & rewards, analytics, and AI-powered features.

## Tech Stack
- **Frontend:** Next.js 16 (App Router) + TypeScript + React 19
- **Styling:** Tailwind CSS + Framer Motion animations
- **Database:** MongoDB (Mongoose ODM)
- **Realtime:** Socket.IO
- **Payments:** Razorpay (UPI/Cards/Wallets)
- **Charts:** Recharts
- **Cloud:** Cloudinary for image uploads

## Features

### Phase 1-2: Core Ordering (Complete)
- Landing page with smooth animations
- Menu browsing with category filtering
- Dine-in / Takeaway toggle
- Cart system (add/update/remove)
- Checkout flow with Razorpay integration
- PDF invoice generation
- Order confirmation & tracking

### Phase 3: Admin + POS (Complete)
- Full menu management (CRUD + image upload)
- Category management
- Coupons & discounts
- Best seller / Recommended tagging
- POS counter system
- Live order status updates (Pending → Preparing → Ready → Completed)
- Prep time assignment
- JWT authentication (Admin/Staff roles)
- Thermal printer-friendly bill format

### Phase 4: Loyalty + Analytics (Complete)
- Points-based loyalty system
- Admin-defined reward items
- Customer phone-based lookup
- Points redemption
- Daily revenue analytics
- Peak hour detection
- Best-selling items tracking
- Orders per day metrics

### Phase 5: Advanced Features (Complete) ⭐

#### 1. QR Code Ordering
- Generate table-specific QR codes
- Scan to open menu instantly
- Orders tagged with table number
- Admin QR generation page at `/admin/qr`

#### 2. Build Your Own Combo
- Dynamic combo builder at `/combo`
- Main item + Add-on selection
- Automatic combo pricing with discount
- Admin-configurable combo rules

#### 3. Gamified Reward System (Spin the Wheel)
- Post-order spin wheel popup
- Win: Discounts, Free Items, Bonus Points
- Rewards saved to customer account
- One spin per order

#### 4. AI Food Suggestions
- "What should I eat?" button in menu
- Smart suggestions based on:
  - Popular items (order history)
  - Cart contents (avoids duplicates)
  - Time of day (breakfast/lunch/dinner patterns)
  - Admin recommendations

#### 5. Real-time Order Tracking
- Live Socket.IO updates
- Status: Preparing → Ready
- ETA countdown
- Order status page at `/order/[id]`

#### 6. Smart Tagging System
- Auto-detect "Trending" items based on 7-day order history
- Admin + Auto controlled labels:
  - Trending 🔥
  - Best Seller ⭐
  - Recommended 👍

#### 7. Smart Recommendation Engine
- "Frequently Bought Together" suggestions
- Appears when items in cart
- Based on historical order patterns
- One-click add to cart

## Setup (Local)

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create `.env.local`:
```bash
Copy-Item .env.example .env.local
```

Required variables:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT signing
- `RAZORPAY_KEY_ID` - Razorpay API key
- `RAZORPAY_SECRET` - Razorpay secret
- `CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Cloudinary API key
- `CLOUDINARY_API_SECRET` - Cloudinary secret
- `NEXT_PUBLIC_BASE_URL` - Base URL for QR codes
- `NEXT_PUBLIC_REALTIME_URL` - Socket.IO server URL

### 3. Database
Ensure MongoDB is running locally or provide a cloud URI.

### 4. Run Dev Server
```bash
# Terminal 1: Next.js dev server
npm run dev

# Terminal 2: Socket.IO realtime server (optional)
npm run dev:realtime
```

Open [http://localhost:3000](http://localhost:3000)

## URLs

### Customer
- `/` - Landing page
- `/menu` - Browse menu & cart
- `/checkout` - Checkout with payment
- `/order/[id]` - Order status & tracking
- `/combo` - Build your own combo
- `/rewards` - Loyalty points & rewards

### Admin
- `/auth/login` - Admin login
- `/admin` - Dashboard (categories, coupons, loyalty, smart tags)
- `/admin/menu` - Menu CRUD + image upload
- `/admin/analytics` - Revenue & sales analytics
- `/admin/qr` - QR code generation
- `/pos` - POS counter system

### API Endpoints
- `/api/seed` - Seed sample data (dev only)
- `/api/auth/seed-admin` - Create default users (dev only)
- `/api/recommendations/what-should-i-eat` - AI suggestions
- `/api/recommendations/fbt` - Frequently bought together
- `/api/spin-reward` - Spin wheel rewards
- `/api/qr` - QR code generation
- `/api/admin/smart-tags` - Auto-trending detection

## Seed Data (Development)

### Sample Menu
```bash
POST /api/seed
```

### Default Auth Users
```bash
POST /api/auth/seed-admin
```
Creates:
- admin: `admin@snackshakes.local` / `admin123`
- staff: `staff@snackshakes.local` / `staff123`

## Architecture Highlights

- **Mobile-first design:** Fully responsive with app-like UX
- **Modular components:** Reusable UI components with TypeScript
- **Server + Client architecture:** Server rendering with client interactivity
- **Real-time updates:** Socket.IO for live order status
- **Payment integration:** Razorpay with UPI/Card/Wallet support
- **Smart features:** AI recommendations + auto-tagging
- **Gamification:** Spin wheel rewards system
- **Scalable:** Modular code structure for easy expansion

## Deployment

Deploy on Vercel (recommended) or any Node.js hosting:

```bash
npm run build
npm start
```

Ensure Socket.IO server runs separately or use Vercel Serverless for API routes.

## License
MIT
