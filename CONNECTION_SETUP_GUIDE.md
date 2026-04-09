# Snack Shakes Cafe - Complete Connection Setup Guide

## 📋 Required Environment Variables

Your `.env` file should contain these variables:

```env
# MongoDB Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/snack-shakes-db?retryWrites=true&w=majority

# JWT Secret (generate a random string)
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long

# Razorpay Payments (Test Mode)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret_key

# Cloudinary Image Upload (Optional)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Optional: Upstash Redis for Real-time (Optional)
UPSTASH_REDIS_REST_URL=https://your-url.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token
```

---

## 🔍 Step 1: Verify Your Environment Variables

### 1.1 Check Current .env File
Open your `.env` file and verify all required variables are present:

**Minimum Required for Basic Operation:**
- ✅ `MONGODB_URI` - Database connection
- ✅ `JWT_SECRET` - For authentication

**Required for Payments:**
- ✅ `RAZORPAY_KEY_ID` 
- ✅ `RAZORPAY_KEY_SECRET`

**Required for Image Uploads:**
- ✅ `CLOUDINARY_CLOUD_NAME`
- ✅ `CLOUDINARY_API_KEY`
- ✅ `CLOUDINARY_API_SECRET`

---

## 🧪 Step 2: Test All Connections

### 2.1 Test Database Connection

**Option A: Via API Endpoint (Recommended)**
```bash
# Start the dev server first
npm run dev

# Then in another terminal, test the seed endpoint
curl http://localhost:3000/api/seed
```

**Expected Response:**
```json
{ "ok": true, "message": "Database connected" }
```

**Option B: Create a Test Script**
Create `test-db.js`:
```javascript
const { connectDb } = require('./src/lib/db');

async function test() {
  try {
    await connectDb();
    console.log('✅ Database connected successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }
}

test();
```

Run: `node test-db.js`

### 2.2 Test Razorpay Connection

Create `test-razorpay.js`:
```javascript
const { getRazorpay } = require('./src/lib/payments/razorpay');

try {
  const razorpay = getRazorpay();
  console.log('✅ Razorpay configured with Key ID:', razorpay.keyId);
} catch (err) {
  console.error('❌ Razorpay config failed:', err.message);
}
```

### 2.3 Test Cloudinary Connection

Create `test-cloudinary.js`:
```javascript
const { getCloudinaryEnv, cloudinaryEnabled } = require('./src/lib/env');

if (cloudinaryEnabled()) {
  const env = getCloudinaryEnv();
  console.log('✅ Cloudinary configured:', env.CLOUDINARY_CLOUD_NAME);
} else {
  console.log('⚠️ Cloudinary not configured (optional)');
}
```

---

## 🍃 Step 3: MongoDB Atlas + Compass Connection

### 3.1 Get Your Atlas Connection String

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Click on your cluster → **Connect**
3. Choose **"Connect using MongoDB Compass"**
4. Copy the connection string

**Connection String Format:**
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/snack-shakes-db?retryWrites=true&w=majority
```

### 3.2 Install MongoDB Compass

1. Download from [mongodb.com/products/compass](https://www.mongodb.com/products/compass)
2. Install and open Compass

### 3.3 Connect Compass to Atlas

**Method 1: Using Connection String**
1. Open Compass
2. Paste your connection string in the URI field
3. Click **Connect**

**Method 2: Manual Connection**
1. New Connection → Fill in:
   - **Hostname:** `cluster0.xxxxx.mongodb.net` (from your URI)
   - **Port:** `27017`
   - **Authentication:** Username/Password
   - **Username:** Your database username
   - **Password:** Your database password
   - **Authentication Database:** `admin`
2. Click **Connect**

### 3.4 Create Database & Collections

Once connected, in Compass:
1. Click **"Create Database"**
2. Database Name: `snack-shakes-db`
3. First Collection: `users`
4. Click **Create**

**Required Collections:**
- `users` - Admin and staff accounts
- `menuitems` - Food menu items
- `orders` - Customer orders
- `coupons` - Discount coupons
- `loyaltyrewards` - Reward programs
- `comborules` - Combo meal rules

### 3.5 Verify Connection in App

Test with the seed endpoint:
```bash
# This will create initial admin/staff accounts
curl http://localhost:3000/api/auth/seed-admin
```

**Expected Output:**
```json
{
  "ok": true,
  "message": "Seeded admin and staff",
  "credentials": [
    { "email": "admin@snackshakes.local", "password": "admin123" },
    { "email": "staff@snackshakes.local", "password": "staff123" }
  ]
}
```

---

## 👤 Step 4: Admin Signup/Login Guide

### 4.1 Method 1: Auto-Seed (Development Only)

**This creates default admin automatically:**

1. Ensure your database is connected
2. Visit: `http://localhost:3000/api/auth/seed-admin`
3. Default credentials will be displayed

**Default Accounts Created:**
| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@snackshakes.local` | `admin123` |
| Staff | `staff@snackshakes.local` | `staff123` |

### 4.2 Method 2: Manual Admin Creation

**Create a custom admin account:**

1. Go to login page: `http://localhost:3000/auth/login`
2. Click **"Create Admin Account"** (if available) OR
3. Use MongoDB Compass to manually insert:

```javascript
// In Compass → snack-shakes-db → users → Insert Document
{
  "name": "Your Name",
  "email": "your-email@example.com",
  "passwordHash": "$2a$10$...", // bcrypt hashed password
  "role": "admin",
  "active": true,
  "createdAt": new Date()
}
```

**Generate password hash:**
```bash
# Use bcrypt-cli or online tool
npx bcrypt-cli hash "your-password" 10
```

### 4.3 Login Process

1. Go to: `http://localhost:3000/auth/login`
2. Enter credentials:
   - Email: `admin@snackshakes.local`
   - Password: `admin123`
3. Click **Login**
4. You'll be redirected to `/admin` dashboard

### 4.4 Admin Dashboard Access

Once logged in, access:
- **Dashboard:** `http://localhost:3000/admin`
- **Menu Management:** `http://localhost:3000/admin/menu`
- **Analytics:** `http://localhost:3000/admin/analytics`
- **QR Codes:** `http://localhost:3000/admin/qr`

---

## 💳 Step 5: Razorpay Setup (Test Mode)

### 5.1 Create Razorpay Account

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com)
2. Sign up with your email
3. Complete basic profile setup

### 5.2 Get Test API Keys

1. In Dashboard → Settings → API Keys
2. Switch to **Test Mode**
3. Generate Key ID and Secret
4. Copy to your `.env`:
   ```env
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
   ```

### 5.3 Test Payment Flow

1. Add items to cart
2. Go to checkout
3. Select Razorpay
4. Use test card:
   - Card Number: `5267 3181 8797 5449`
   - Expiry: Any future date
   - CVV: `123`
   - OTP: `123456`

---

## ☁️ Step 6: Cloudinary Setup (Optional)

### 6.1 Create Cloudinary Account

1. Go to [Cloudinary](https://cloudinary.com)
2. Sign up with email
3. Verify account

### 6.2 Get Credentials

1. Dashboard → **Product Environment**
2. Copy:
   - Cloud Name
   - API Key
   - API Secret (click reveal)
3. Add to `.env`

### 6.3 Test Image Upload

In admin panel:
1. Go to `/admin/menu`
2. Add new item
3. Upload image
4. Verify it appears in Cloudinary Media Library

---

## 🚀 Quick Start Checklist

- [ ] `.env` file created with all variables
- [ ] MongoDB Atlas cluster created
- [ ] Database user with read/write permissions
- [ ] IP address whitelisted (0.0.0.0/0 for all)
- [ ] Connection string copied to `.env`
- [ ] MongoDB Compass connected and verified
- [ ] Run `npm run dev` - no errors
- [ ] Visit `/api/seed` - returns success
- [ ] Visit `/api/auth/seed-admin` - creates admin
- [ ] Login at `/auth/login` with admin credentials
- [ ] Access `/admin` dashboard successfully
- [ ] Razorpay test keys added (optional)
- [ ] Cloudinary credentials added (optional)

---

## 🐛 Troubleshooting

### "Missing env: MONGODB_URI"
- Check `.env` file exists in project root
- Verify variable name is exactly `MONGODB_URI`
- Restart dev server after editing `.env`

### "Authentication failed" (MongoDB)
- Verify database username/password are correct
- Check IP whitelist includes your current IP
- Ensure user has "Read and write to any database" privilege

### "Invalid Razorpay credentials"
- Verify you're using Test Mode keys
- Check for extra spaces in keys
- Ensure both KEY_ID and KEY_SECRET are set

### Cannot access /admin after login
- Check browser cookies are enabled
- Verify `JWT_SECRET` is set in `.env`
- Clear browser cookies and try again

---

## 📞 Next Steps

After all connections are working:
1. **Add menu items** via `/admin/menu`
2. **Set up categories** in admin panel
3. **Configure loyalty rewards**
4. **Create coupons** for promotions
5. **Test full order flow** from menu to checkout
6. **Configure POS** for counter operations

---

**Need Help?** Check the existing `SETUP_GUIDE.md` for detailed MongoDB Atlas setup steps.
