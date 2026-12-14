# lostandfound (Smartware LAF System) — Fullstack SQLite Architecture

> **University of Kurdistan Hewlêr (UKH)** • School of Science & Engineering  
> **Course**: CSE301 Team Software Engineering Project  
> **Team Smartware**: Ayoub Ahmed Ayoob (Scrum Master), Zhima Karkhi Abbas (Lead Dev), Nasik Fouad Ahmed (UI/UX Lead), Dareen Ahmed Shaikhah (Frontend & QA Lead)  
> **Supervisor / Product Owner**: Ms. Naz

---

## 🏛️ Distinctive Brand & Custom Campus Design

Rather than a generic social clone, **lostandfound** is built as an elevated, bespoke campus ecosystem:
- **Neon Black & Neon Blue Cyber Aesthetic**: Deep Obsidian / Pure Black (`#000000`), Electric Cyan (`#00d2ff`), and Neon Blue (`#00f2fe`) with zero yellow/amber tones.
- **Interactive Campus Live Radar**: A zone selector (*UKH Library, Computer Lab 3, Cafeteria, Atrium, Parking Lot B, Sports Complex*) with real-time counters.
- **Card-Flip to Physical Tag**: Interactive laser tag flip on every card displaying the Code-128 barcode, RFID identifier, and `#UKH-LAF-XXXX` tracking tag without popups.
- **Handover Progress Stepper**: 4-phase verification status (`Reported ➔ Claim Filed ➔ Proof Verified ➔ Safe Handover`).
- **Floating Glass Dock**: Thumb-friendly bottom dock with tactile buttons, notification pulses, and digital passport shortcut.
- **Phone-First with Laptop View**: Built primarily for iPhone and Android touch devices, with an iPhone 16 Pro mockup mode and wide laptop dashboard mode for desktop users.

---

## 🗄️ Real SQLite Database (`server/laf_system.db`)

Built using `better-sqlite3` with Write-Ahead Logging (WAL) and foreign keys enabled:

```
server/
  ├── laf_system.db      <-- Persistent SQLite Database
  ├── db.js              <-- Schema definitions, seeds & SHA-256 helpers
  └── index.js           <-- Express REST API (Port 4000)
```

### Relational Schema

| Table | Primary Key | Key Attributes | Purpose |
| :--- | :--- | :--- | :--- |
| `users` | `id` | `student_id`, `name`, `username`, `email`, `phone`, `hashed_student_id`, `reward_points`, `found_count` | Cryptographic student identity & karma tracking |
| `items` | `id` | `tag_id`, `type`, `title`, `category`, `description`, `location`, `photo_url`, `author_id`, `status`, `secret_question`, `secret_answer` | Lost & found reports (`LostItemReport`) |
| `claims` | `id` | `item_id`, `claimant_id`, `proof_description`, `secret_answer`, `proof_photo`, `status`, `admin_note` | Proof of ownership verification (`VerificationRecord`) |
| `comments` | `id` | `item_id`, `user_id`, `text`, `created_at` | Campus tips & sightings |
| `likes` | `(item_id, user_id)` | `created_at` | Reachability boost upvotes |
| `saves` | `(item_id, user_id)` | `created_at` | Bookmarked items |
| `chats` | `id` | `item_id`, `user1_id`, `user2_id` | Unlocked post-verification direct communication |
| `messages` | `id` | `chat_id`, `sender_id`, `text`, `created_at` | Handover coordination messages |
| `notifications` | `id` | `user_id`, `actor_id`, `type`, `message`, `item_id`, `read` | Claim alerts & status updates |
| `support_tickets` | `id` | `user_id`, `national_id`, `email`, `topic`, `details`, `status` | Customer service & dispute resolution |

---

## 🚀 Running & Opening on Mobile Phone

Run both the SQLite backend and the Vite client with a single command:

```powershell
npm run dev
```

- **Desktop Browser**: [http://localhost:5173/](http://localhost:5173/)
- **Mobile Phone Browser (Local Wi-Fi)**: [http://192.168.0.108:5173/](http://192.168.0.108:5173/)
- **SQLite REST API**: [http://localhost:4000/api](http://localhost:4000/api) (proxied automatically via `/api`)

### 📱 Opening on Real Phone:
1. Ensure your phone is connected to the same Wi-Fi network (`192.168.0.x`).
2. Open your phone camera and scan the QR code displayed in the desktop sidebar or click **"Phone QR"** in the top navigation bar.
3. Tap **"+ Create Account"** on your phone to register your student details directly into `server/laf_system.db`. All reports, claims, chats, and upvotes persist in real time!
