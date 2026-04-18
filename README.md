# 🛕 Mandir Backend API

This is the backend system for the Mandir Mobile App and Admin Panel. It provides secure APIs to manage devotional content such as mandir details, home content, aarti/bhajan, and user/admin authentication.

---

## 🚀 Tech Stack

* Node.js (Express.js)
* PostgreSQL
* Prisma ORM
* JWT Authentication
* Multer (File Upload)

---

## 📌 Features

* 🔐 Admin Authentication (JWT-based)
* 👤 User Authentication
* 🏠 Home Content Management (Banner + Daily Quote)
* 🛕 Mandir Information Management
* 🎵 Aarti / Bhajan Management (Text + Audio Support)
* 📂 Category / Subcategory / Content System
* 📁 File Upload (Images + Audio)
* 🔒 Protected Routes (Middleware-based)
* ⚙️ Standard API Response Structure
* ❌ Global Error Handling

---

## 📁 Project Structure

```id="n3c4pk"
controllers/
routes/
middleware/
utils/
prisma/
uploads/
```

---

## ⚙️ Setup Instructions

### 1. Clone Repository

```bash id="3q9v1y"
git clone https://github.com/yourusername/mandir-backend.git
cd mandir-backend
```

---

### 2. Install Dependencies

```bash id="61dx0s"
npm install
```

---

### 3. Setup Environment Variables

Create `.env` file:

```env id="u6d4af"
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/mandir_db
JWT_SECRET=your_secret_key
```

---

### 4. Run Database Migration

```bash id="8x7xwe"
npx prisma migrate dev
```

---

### 5. Start Server

```bash id="d2h2pt"
npm run dev
```

Server runs on:

```id="7t7j4y"
http://localhost:5000
```

---

## 🔗 API Endpoints (Core)

### Auth

* `POST /api/admin/login`
* `POST /api/admin/register`

### Home

* `GET /api/home`
* `POST /api/home/update`

### Mandir

* `GET /api/mandir`
* `POST /api/mandir/update`

### Upload

* `POST /upload-image`
* `POST /upload-audio`

---

## 🔐 Authentication

* JWT-based authentication
* Token required for protected routes
* Pass token in headers:

```id="8b89z2"
Authorization: Bearer YOUR_TOKEN
```

---

## 📁 File Upload

Uploads are stored in:

```id="ncf6t4"
/uploads/images
/uploads/audio
```

Accessible via:

```id="l0psh3"
http://localhost:5000/uploads/filename
```

---

## 📌 API Response Format

### Success

```json id="n1zjz6"
{
  "success": true,
  "message": "Success message",
  "data": {}
}
```

### Error

```json id="y0b7z4"
{
  "success": false,
  "message": "Error message"
}
```

---

## 🚀 Future Scope

* Notifications
* Donations system
* Event management
* Live darshan
* Advanced search & filters

---

## 👨‍💻 Developer

Developed by **Munish Rounta**

---

## 📄 License

This project is developed for client/internal use.
