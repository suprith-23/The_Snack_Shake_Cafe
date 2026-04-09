# 🚀 COMPLETE SETUP GUIDE - The Snack Shakes Cafe

> **Follow this guide step-by-step to get your app running with all features!**

---

## 📋 TABLE OF CONTENTS

1. [Prerequisites](#1-prerequisites)
2. [Environment Setup](#2-environment-setup)
3. [MongoDB Setup (Database)](#3-mongodb-setup)
4. [Razorpay Setup (Payments)](#4-razorpay-setup)
5. [Cloudinary Setup (Images)](#5-cloudinary-setup)
6. [Database Seeding](#6-database-seeding)
7. [Running the App](#7-running-the-app)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. PREREQUISITES

Before starting, ensure you have:

- ✅ **Node.js 18+** installed
  ```bash
  node --version  # Should show v18.x.x or higher
  ```
  Download from: https://nodejs.org

- ✅ **npm** or **yarn** installed
  ```bash
  npm --version
  ```

- ✅ **Git** installed (optional but recommended)

- ✅ **Code Editor** (VS Code recommended)

---

## 2. ENVIRONMENT SETUP

### Step 2.1: Create Environment File

Create a file named `.env.local` in the root of your project:

```bash
# Windows PowerShell
New-Item .env.local

# Or use VS Code: Right-click in Explorer → New File → .env.local
```

### Step 2.2: Copy Template

Copy this template into `.env.local`:

```env
# ============================================
# REQUIRED: Database (MongoDB)
# ============================================
MONGODB_URI=your_mongodb_connection_string_here

# ============================================
# REQUIRED: Authentication
# ============================================
JWT_SECRET=your_jwt_secret_here_at_least_32_chars

# ============================================
# REQUIRED: Razorpay Payment Gateway
# ============================================
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_SECRET=your_razorpay_secret

# ============================================
# REQUIRED: Cloudinary (Image Uploads)
# ============================================
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# ============================================
# REQUIRED: App URLs
# ============================================
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_REALTIME_URL=http://localhost:4001
```

**⚠️ IMPORTANT:** Never commit `.env.local` to git! It's already in `.gitignore`.

---

## 3. MONGODB SETUP

### Option A: MongoDB Atlas (Cloud - RECOMMENDED)

**Step 3.1: Create Account**
1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up with Google or email
3. Choose "Shared Cluster" (FREE tier)

**Step 3.2: Create Cluster**
1. Click "Build a Cluster"
2. Select "Shared" (Free tier)
3. Choose cloud provider (AWS/Google Cloud)
4. Select region closest to you (e.g., Mumbai for India)
5. Click "Create Cluster" (takes 1-3 minutes)

**Step 3.3: Create Database User**
1. In left sidebar, click "Database Access"
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Enter username (e.g., `snackuser`)
5. Enter password (generate strong one, SAVE IT!)
6. Under "Database User Privileges", select "Read and write to any database"
7. Click "Add User"

**Step 3.4: Whitelist IP Address**
1. In left sidebar, click "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (or add your specific IP)
4. Confirm

**Step 3.5: Get Connection String**
1. Go to "Database" → "Clusters"
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Select "Node.js" as driver
5. Copy the connection string

**Step 3.6: Update Connection String**
Replace the template with your actual string:

```
Original: mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority

Your version: mongodb+srv://snackuser:YourPassword123@cluster0.abc123.mongodb.net/snack_shakes_cafe?retryWrites=true&w=majority
```

Add `snack_shakes_cafe` as the database name at the end.

### Option B: Local MongoDB (For Offline Development)

**Step 3.1: Install MongoDB**

**Windows:**
1. Download MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Run the installer
3. Choose "Complete" setup
4. Install MongoDB Compass (GUI tool) - optional but helpful

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

**Step 3.2: Verify Installation**
```bash
mongosh  # Should open MongoDB shell
```

**Step 3.3: Use Local Connection**
In `.env.local`:
```env
MONGODB_URI=mongodb://localhost:27017/snack_shakes_cafe
```

---

## 4. RAZORPAY SETUP (PAYMENTS)

**Step 4.1: Create Razorpay Account**
1. Go to https://dashboard.razorpay.com/signup
2. Sign up with your business email
3. Verify email address
4. Complete basic profile

**Step 4.2: Get Test API Keys**
1. In dashboard, switch to "Test Mode" (toggle in top right)
2. Go to Settings → API Keys
3. Click "Generate Key"
4. Copy **Key ID** (starts with `rzp_test_`)
5. Copy **Key Secret**
6. **SAVE BOTH** - you can't see the secret again!

**Step 4.3: Add to .env.local**
```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxx
RAZORPAY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
```

**Step 4.4: Test Payment Setup**
- Test Card Number: `5267 3181 8797 5449`
- Expiry: Any future date (e.g., 12/25)
- CVV: Any 3 digits (e.g., 123)
- OTP: 1234 (in test mode)

**Step 4.5: Going Live (Later)**
When ready for production:
1. Complete KYC in Razorpay dashboard
2. Switch to "Live Mode"
3. Generate new Live API Keys
4. Replace test keys with live keys in production `.env.local`

---

## 5. CLOUDINARY SETUP (IMAGE UPLOADS)

**Step 5.1: Create Cloudinary Account**
1. Go to https://cloudinary.com/users/register/free
2. Sign up with email or Google
3. Verify email

**Step 5.2: Get Credentials**
1. Go to Dashboard (main page after login)
2. You'll see three values:
   - **Cloud Name** (e.g., `mycloud123`)
   - **API Key** (e.g., `123456789012345`)
   - **API Secret** (click "Show" to reveal)

**Step 5.3: Add to .env.local**
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Step 5.4: Configure Upload Settings (Optional)**
1. Go to Settings → Upload
2. Under "Upload presets", create a new preset
3. Name it: `snack_shakes`
4. Signing Mode: `Unsigned`
5. Folder: `menu_images`
6. Save

---

## 6. DATABASE SEEDING

After setting up environment variables, seed the database with initial data.

### Step 6.1: Start Development Server

Open TWO terminal windows:

**Terminal 1 - Main App:**
```bash
cd c:\Users\Supreeth\Snack_Shake\snack-shake-cafe
npm run dev
```

**Terminal 2 - Realtime Server:**
```bash
cd c:\Users\Supreeth\Snack_Shake\snack-shake-cafe
npm run dev:realtime
```

### Step 6.2: Seed Menu Items

**Option A: Using Browser**
1. Open browser
2. Navigate to: `http://localhost:3000/api/seed`
3. You should see: `{"seeded": true, "inserted": 50}`

**Option B: Using curl (Command Line)**
```bash
curl http://localhost:3000/api/seed
```

**Option C: Using PowerShell**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/seed" -Method POST
```

### Step 6.3: Create Admin & Staff Accounts

Navigate to or call:
```
http://localhost:3000/api/auth/seed-admin
```

This creates:
- **Admin**: `admin@snackshakes.local` / `admin123`
- **Staff**: `staff@snackshakes.local` / `staff123`

### Step 6.4: Verify Seeding

**Check MongoDB Compass:**
1. Open MongoDB Compass
2. Connect using your MONGODB_URI
3. You should see:
   - Database: `snack_shakes_cafe`
   - Collections: `menuitems`, `users`, etc.

**Or use mongosh:**
```bash
mongosh "your_connection_string"
use snack_shakes_cafe
show collections
db.menuitems.countDocuments()  # Should show ~50
```

---

## 7. RUNNING THE APP

### Step 7.1: Start All Services

You need to run THREE things simultaneously:

**Terminal 1 - Next.js App:**
```bash
npm run dev
# Runs on http://localhost:3000
```

**Terminal 2 - Realtime Server:**
```bash
npm run dev:realtime
# Runs on http://localhost:4001
```

**Terminal 3 - MongoDB (if local):**
```bash
# Only if using local MongoDB
mongod
```

### Step 7.2: Access the App

Open browser and go to:
- **Customer App**: http://localhost:3000
- **Admin Panel**: http://localhost:3000/admin
- **POS System**: http://localhost:3000/pos

### Step 7.3: Test Everything

1. **Landing Page**: Check animations, smoke effects
2. **Menu Page**: Browse all 50+ items
3. **Add to Cart**: Test cart drawer
4. **Checkout**: Test with Razorpay test card
5. **Admin Login**: Use admin@snackshakes.local / admin123

---

## 8. TROUBLESHOOTING

### Issue: "Missing env: MONGODB_URI"
**Fix**: Your `.env.local` file is missing or MONGODB_URI is empty. Check file exists and has correct value.

### Issue: "MongooseError: connect ECONNREFUSED"
**Fix**: MongoDB isn't running. Start MongoDB service or check your connection string.

### Issue: "Cannot find module"
**Fix**: Run `npm install` again
```bash
rm -rf node_modules
npm install
```

### Issue: Payment fails in checkout
**Fix**: 
1. Check RAZORPAY_KEY_ID and RAZORPAY_SECRET are correct
2. Ensure you're using Test Keys (start with `rzp_test_`)
3. Check browser console for errors

### Issue: Images don't upload
**Fix**:
1. Check Cloudinary credentials in .env.local
2. Verify CLOUDINARY_CLOUD_NAME matches your account
3. Check browser network tab for upload errors

### Issue: "Port 3000 already in use"
**Fix**:
```bash
# Windows PowerShell
netstat -ano | findstr :3000
# Note the PID, then:
taskkill /PID <PID> /F

# Or use different port
npm run dev -- --port 3001
```

---

## 📞 GETTING HELP

If stuck:

1. **Check Logs**: Look at terminal output for error messages
2. **Browser DevTools**: Press F12 → Console tab for frontend errors
3. **Network Tab**: Check API requests in DevTools → Network
4. **MongoDB Logs**: Check if MongoDB is accepting connections

**Common Commands:**
```bash
# Check if MongoDB is running
ping localhost:27017

# Reset everything
rm -rf node_modules .next
npm install
npm run dev
```

---

## 🎉 YOU'RE DONE!

Once everything is running:
- ✅ Landing page with BK-style design
- ✅ 50+ menu items loaded
- ✅ Payment processing ready
- ✅ Image uploads working
- ✅ Admin panel accessible

**Next Steps:**
1. Customize menu items in MongoDB
2. Upload real food images via Admin
3. Test complete order flow
4. Deploy to production (see PENDING_TASKS.md)
