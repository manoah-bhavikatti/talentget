# Deployment Steps for Contact Form Changes

## ✅ Completed Steps:
1. Code changes committed and pushed to GitHub
2. Vercel will automatically deploy the frontend and backend

## ⚠️ Important: Database Migration Required

Since we added a new `ContactSubmission` table to the database, you need to run the Prisma migration on production.

### Option 1: Automatic (Recommended)
The migration should run automatically during deployment because Vercel runs the build process which includes `prisma generate`.

### Option 2: Manual (If needed)
If the table is not created automatically, you can:

1. Go to your Vercel project dashboard
2. Go to Settings → Environment Variables
3. Make sure `DATABASE_URL` is set correctly
4. The deployment should handle `prisma db push` automatically

### Option 3: Run Locally Against Production DB (Not Recommended)
```bash
cd server
DATABASE_URL="your-production-database-url" npx prisma db push
```

## Verify Deployment:

1. **Frontend Changes:**
   - Visit: `https://your-domain.vercel.app/contact`
   - Check if new contact details are showing:
     - Email: shreykoli04@gmail.com
     - Phone: +91 84509 12498
     - Address: Malad, Mumbai

2. **Backend API:**
   - Test form submission on contact page
   - Should save to database without errors

3. **Admin Dashboard:**
   - Login as admin
   - Visit: `https://your-domain.vercel.app/admin/contact-submissions`
   - Should see all contact form submissions

## Troubleshooting:

If you get database errors:
1. Check Vercel deployment logs
2. Ensure DATABASE_URL is correctly set in Vercel environment variables
3. The Prisma schema changes should auto-sync with `prisma db push`

## Contact Form API Endpoints:
- `POST /api/contact/submit` - Submit contact form (public)
- `GET /api/contact` - Get all submissions (admin only)
- `PATCH /api/contact/:id/status` - Update submission status (admin only)
