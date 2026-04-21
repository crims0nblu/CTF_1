# 🚀 QUICK START GUIDE

## One-Time Setup

### 1. Backend Setup (Terminal 1)
```bash
cd backend
npm install
npm run dev
```
✅ Backend runs on `http://localhost:5000`

### 2. Frontend Setup (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
✅ Frontend runs on `http://localhost:5173`

---

## What's Already Done For You

### ✅ Authentication
- Users can sign up with email/password
- Secure login with JWT tokens
- Auto token refresh
- Profile can be edited (avatar, bio, social links)

### ✅ 3D Models
- Upload `.glb` or `.gltf` files
- Models stored on Cloudinary (cloud)
- 3D viewer displays models in browser
- Download/import models from marketplace

### ✅ Marketplace
- Browse all products created by users
- Search by name or tags
- Filter by category and price
- Like/favorite products
- Add reviews and ratings
- Purchase/download products
- Creator profiles with earnings

### ✅ Community
- Create discussion posts
- Reply to posts
- Like discussions
- User profiles linked to posts
- Sort posts by popularity/trending/recent

### ✅ User Profiles
- View public profiles
- See user's designs and earnings
- Edit own profile
- Add social media links
- Upload profile picture

---

## Current Routes (All Working)

### Sign Up / Login
1. Go to http://localhost:5173/login
2. Click "Sign Up"
3. Enter email, username, password
4. Account created!

### Upload Models
1. Go to Editor page
2. Upload `.glb` or `.gltf` files
3. View in 3D viewer
4. Save/publish to marketplace

### Browse Marketplace
1. Go to Marketplace
2. Search or filter products
3. Click product to view details
4. Like, download, or add review

### Community
1. Go to Community
2. View all discussions
3. Create new post
4. Reply to posts

---

## Test Login Credentials
You can create your own account, or these pre-created test accounts (if available):
- Email: test@example.com
- Password: test123456

---

## 🎯 What You Can Do Right Now

1. ✅ **Sign Up** - Create an account
2. ✅ **Edit Profile** - Add avatar, bio, social links
3. ✅ **Upload Models** - Upload `.glb` files to your profile
4. ✅ **Browse Marketplace** - See other users' products
5. ✅ **Create Posts** - Start community discussions
6. ✅ **Like Products** - Favorite designs
7. ✅ **View Profiles** - Check out other creators
8. ✅ **Download Files** - Get models from marketplace

---

## 📁 Project Structure

```
/
├── backend/
│   ├── models/        # Database models
│   ├── controllers/   # API logic
│   ├── routes/        # API endpoints
│   ├── middleware/    # Auth & file upload
│   ├── utils/         # Helpers
│   └── server.js      # Main server
│
└── frontend/
    ├── src/
    │   ├── app/pages/         # Pages (Home, Marketplace, etc.)
    │   ├── app/components/    # React components
    │   ├── services/          # API calls
    │   ├── hooks/             # Custom React hooks
    │   └── styles/            # CSS/Tailwind
    └── public/                # Static files
```

---

## 🔌 API Base URL
```
http://localhost:5000/api
```

All API endpoints documented in `IMPLEMENTATION_COMPLETE.md`

---

## ✨ Features Summary

| Feature | Status | Where to Access |
|---------|--------|-----------------|
| Sign Up / Login | ✅ | /login page |
| User Profiles | ✅ | /profile/:username |
| 3D Viewer | ✅ | /editor |
| File Upload | ✅ | /editor |
| Marketplace | ✅ | /marketplace |
| Community Posts | ✅ | /community |
| Like/Favorite | ✅ | Marketplace & Posts |
| Reviews/Ratings | ✅ | Marketplace |
| Search/Filter | ✅ | Marketplace |
| Download Models | ✅ | Marketplace |

---

## 🐛 Common Issues & Solutions

**"Cannot connect to API"**
- Make sure backend is running (`npm run dev` in backend folder)
- Check that port 5000 is not blocked
- Verify `.env.local` has correct API URL

**"Models not showing in 3D viewer"**
- Upload `.glb` or `.gltf` file first
- Check browser console for errors
- Verify Cloudinary credentials in backend `.env`

**"Cannot upload file"**
- File must be `.glb` or `.gltf` format
- File size must be less than 50MB
- User must be logged in

**"Login not working"**
- Check email/password are correct
- Cookies must be enabled
- Backend must be running

---

## 📚 Learn More

For detailed API documentation, see: `IMPLEMENTATION_COMPLETE.md`

---

## 🎉 You're Ready!

Your collaborative 3D platform is fully set up and ready to use. Just start the backend and frontend servers and begin exploring!

**Happy designing!** 🚀
