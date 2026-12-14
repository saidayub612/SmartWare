import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'laf_system.db');
const db = new Database(dbPath);

// Enable foreign keys & WAL mode for high concurrency
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

// Helper for SHA-256
export function sha256(text) {
  return crypto.createHash('sha256').update(text.trim().toLowerCase()).digest('hex');
}

// Initialize tables
export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      student_id TEXT UNIQUE,
      name TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      password_hash TEXT,
      hashed_student_id TEXT,
      role TEXT,
      bio TEXT,
      avatar TEXT,
      reward_points INTEGER DEFAULT 0,
      found_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      tag_id TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      item_date TEXT NOT NULL,
      item_time TEXT NOT NULL,
      photo_url TEXT,
      author_id TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      secret_question TEXT,
      secret_answer TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (author_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS claims (
      id TEXT PRIMARY KEY,
      item_id TEXT NOT NULL,
      claimant_id TEXT NOT NULL,
      proof_description TEXT NOT NULL,
      secret_answer TEXT,
      proof_photo TEXT,
      status TEXT DEFAULT 'pending',
      admin_note TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES items(id),
      FOREIGN KEY (claimant_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      item_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES items(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS likes (
      item_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (item_id, user_id),
      FOREIGN KEY (item_id) REFERENCES items(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS saves (
      item_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (item_id, user_id),
      FOREIGN KEY (item_id) REFERENCES items(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS chats (
      id TEXT PRIMARY KEY,
      item_id TEXT NOT NULL,
      user1_id TEXT NOT NULL,
      user2_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES items(id),
      FOREIGN KEY (user1_id) REFERENCES users(id),
      FOREIGN KEY (user2_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      chat_id TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (chat_id) REFERENCES chats(id),
      FOREIGN KEY (sender_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      actor_id TEXT NOT NULL,
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      item_id TEXT,
      read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (actor_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      national_id TEXT,
      email TEXT,
      topic TEXT NOT NULL,
      details TEXT NOT NULL,
      status TEXT DEFAULT 'open',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed default data if empty
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount === 0) {
    seedDatabase();
  }
}

function seedDatabase() {
  const insertUser = db.prepare(`
    INSERT INTO users (id, student_id, name, username, email, phone, password_hash, hashed_student_id, role, bio, avatar, reward_points, found_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const initialUsers = [
    [
      'user-nasik',
      '01-24-00122',
      'Nasik Fouad',
      'nasik.fouad',
      'nasik.00122@ukh.edu.krd',
      '+964 750 412 8891',
      sha256('nasikpass123'),
      sha256('01-24-00122'),
      'UI/UX & Documentation Lead',
      "Software Engineering '27 | CSE301 Smartware 🎨",
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      120,
      3
    ],
    [
      'user-ayoub',
      '01-24-00009',
      'Ayoub Ahmed Ayoob',
      'ayoub.ahmed',
      'ayoub.00009@ukh.edu.krd',
      '+964 750 198 2234',
      sha256('ayoubpass123'),
      sha256('01-24-00009'),
      'Scrum Master & Architecture',
      'Computer Science senior | UKH Campus Tech ⚡',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      240,
      6
    ],
    [
      'user-zhima',
      '012400464',
      'Zhima Karkhi Abbas',
      'zhima.karkhi',
      'zhima.00464@ukh.edu.krd',
      '+964 750 334 5512',
      sha256('zhimapass123'),
      sha256('012400464'),
      'Lead Developer',
      'Building systems that help people find what matters 🔍',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      180,
      4
    ],
    [
      'user-dareen',
      '01-24-00489',
      'Dareen Ahmed',
      'dareen.shaikhah',
      'dareen.00489@ukh.edu.krd',
      '+964 750 771 9088',
      sha256('dareenpass123'),
      sha256('01-24-00489'),
      'Frontend & QA Lead',
      'Testing everything, losing nothing ✨ UKH 2026',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
      95,
      2
    ],
    [
      'user-msnaz',
      'FAC-2026-01',
      'Ms. Naz',
      'ms.naz_supervisor',
      'naz.supervisor@ukh.edu.krd',
      '+964 750 000 1200',
      sha256('msnazpass123'),
      sha256('FAC-2026-01'),
      'Supervisor / Security Desk Admin',
      'CSE301 Supervisor & UKH Campus Security Administrator 🎓',
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      500,
      15
    ]
  ];

  for (const u of initialUsers) {
    insertUser.run(...u);
  }

  // Insert initial items
  const insertItem = db.prepare(`
    INSERT INTO items (id, type, tag_id, title, category, description, location, item_date, item_time, photo_url, author_id, status, secret_question, secret_answer)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const initialItems = [
    [
      'item-1',
      'lost',
      'UKH-LAF-8921',
      'Apple AirPods Pro 2 in Forest Green Case',
      'Electronics',
      'Lost my AirPods Pro 2nd Gen yesterday during evening study session. Case is dark matte green with a tiny silver carabiner clip attached.',
      'UKH Main Library (2nd Floor)',
      '2026-11-20',
      '18:45',
      'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop&q=80',
      'user-nasik',
      'active',
      '',
      ''
    ],
    [
      'item-2',
      'found',
      'UKH-LAF-7712',
      'Fossil Vintage Brown Leather Wallet',
      'Keys & Wallets',
      "Found this men's brown bifold leather wallet on the bench near Computer Lab 3. Has university library card visible on front slot.",
      'Computer Lab 3 (Engineering Block)',
      '2026-11-21',
      '11:15',
      'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80',
      'user-dareen',
      'active',
      'What specific card or item is hidden in the zippered bill compartment, and what are the initials stamped inside?',
      'National ID copy and initial FK'
    ],
    [
      'item-3',
      'lost',
      'UKH-LAF-9034',
      'BMW 3-Series Smart Key Fob + Gym Key',
      'Keys & Wallets',
      'Lost my car keys with a red UKH lanyard and a brass locker key #42. Dropped somewhere between the cafeteria and North Gate parking.',
      'Parking Lot B (North Gate)',
      '2026-11-21',
      '09:30',
      'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop&q=80',
      'user-ayoub',
      'active',
      '',
      ''
    ],
    [
      'item-4',
      'found',
      'UKH-LAF-5582',
      'Casio fx-991EX ClassWiz Scientific Calculator',
      'Books & Stationery',
      'Found on table 4 in Auditorium Hall A right after the CSE301 lecture. Calculator has its plastic protective cover on.',
      'Auditorium Hall A',
      '2026-11-20',
      '14:00',
      'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=800&auto=format&fit=crop&q=80',
      'user-zhima',
      'active',
      'What sticker or handwritten label is placed inside the sliding hard cover?',
      'Formula sheet sticker with initials NF'
    ],
    [
      'item-5',
      'found',
      'UKH-LAF-4419',
      'Sony WH-1000XM5 Wireless Headphones (Silver)',
      'Electronics',
      'Found inside original hard zippered case in the Student Center study lounge couch. Safely kept with supervisor Ms. Naz.',
      'Student Center Lounge',
      '2026-11-19',
      '17:10',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      'user-msnaz',
      'active',
      'What custom device name is registered in the Bluetooth settings, or what color is the auxiliary cable inside?',
      'Auxiliary cable is braided orange'
    ],
    [
      'item-6',
      'lost',
      'UKH-LAF-3310',
      'Black Nike Elemental 21L Backpack',
      'Bags & Backpacks',
      'Contains notebook for Data Structures, blue pencil case, and gym bottle. Misplaced after basketball practice.',
      'Sports Hall & Gymnasium',
      '2026-11-18',
      '19:00',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
      'user-dareen',
      'reunited',
      '',
      ''
    ]
  ];

  for (const it of initialItems) {
    insertItem.run(...it);
  }

  // Insert Likes
  const insertLike = db.prepare('INSERT OR IGNORE INTO likes (item_id, user_id) VALUES (?, ?)');
  insertLike.run('item-1', 'user-ayoub');
  insertLike.run('item-1', 'user-zhima');
  insertLike.run('item-2', 'user-nasik');
  insertLike.run('item-3', 'user-dareen');
  insertLike.run('item-4', 'user-ayoub');
  insertLike.run('item-5', 'user-nasik');

  // Insert Comments
  const insertComment = db.prepare('INSERT INTO comments (id, item_id, user_id, text, created_at) VALUES (?, ?, ?, ?, ?)');
  insertComment.run('c1', 'item-1', 'user-ayoub', 'Did you check with the 2nd floor library assistant? They have a lost box behind desk 2.', '2026-11-20 19:15');
  insertComment.run('c2', 'item-1', 'user-zhima', 'Boosting! I saw someone asking about earbuds around 7pm yesterday.', '2026-11-20 19:40');
  insertComment.run('c3', 'item-2', 'user-msnaz', 'Thanks Dareen! Please keep it in your possession or deposit at Security Desk A if not claimed by 5 PM.', '2026-11-21 11:30');

  // Insert Claims
  const insertClaim = db.prepare(`
    INSERT INTO claims (id, item_id, claimant_id, proof_description, secret_answer, proof_photo, status, admin_note, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertClaim.run(
    'claim-1',
    'item-2',
    'user-ayoub',
    'I lost my brown Fossil wallet this morning after my lab class. It has my emergency 25,000 IQD note folded inside and my gym membership card.',
    'National ID copy with initial FK on back',
    'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=400&auto=format&fit=crop&q=80',
    'pending',
    'Awaiting finder verification',
    '2026-11-21 13:30'
  );
  insertClaim.run(
    'claim-2',
    'item-4',
    'user-nasik',
    'That is my calculator! I left it on the left seat row 3 during the Software Engineering session.',
    'Formula sheet sticker with initials NF',
    null,
    'approved',
    'Proof verified! Contact info released.',
    '2026-11-20 16:00'
  );

  // Insert Chat & Messages
  const insertChat = db.prepare('INSERT INTO chats (id, item_id, user1_id, user2_id, created_at) VALUES (?, ?, ?, ?, ?)');
  insertChat.run('chat-nasik-zhima', 'item-4', 'user-nasik', 'user-zhima', '2026-11-20 16:10');

  const insertMessage = db.prepare('INSERT INTO messages (id, chat_id, sender_id, text, created_at) VALUES (?, ?, ?, ?, ?)');
  insertMessage.run('m1', 'chat-nasik-zhima', 'user-zhima', 'Hi Nasik! I saw your claim and verified the formula sticker with your initials. It is indeed yours!', '2026-11-20 16:30');
  insertMessage.run('m2', 'chat-nasik-zhima', 'user-nasik', 'Thank you so much Zhima! I have my midterm tomorrow and was panicking without it.', '2026-11-20 16:35');
  insertMessage.run('m3', 'chat-nasik-zhima', 'user-zhima', 'Are you currently on campus? We can meet by the main library entrance.', '2026-11-20 16:40');
  insertMessage.run('m4', 'chat-nasik-zhima', 'user-nasik', 'Great, see you in 10 mins near the library entrance!', '2026-11-20 16:45');

  // Insert Notifications
  const insertNotif = db.prepare('INSERT INTO notifications (id, user_id, actor_id, type, message, item_id, read, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  insertNotif.run('notif-1', 'user-nasik', 'user-zhima', 'claim_approved', 'approved your ownership proof for Casio Calculator! Direct chat & contact unlocked.', 'item-4', 0, '2026-11-20 16:05');
  insertNotif.run('notif-2', 'user-dareen', 'user-ayoub', 'claim_received', 'submitted an ownership claim on your found Fossil Leather Wallet.', 'item-2', 0, '2026-11-21 13:31');
  insertNotif.run('notif-3', 'user-nasik', 'user-dareen', 'like', 'liked your lost AirPods report to boost campus reachability.', 'item-1', 1, '2026-11-20 19:00');
  insertNotif.run('notif-4', 'user-nasik', 'user-msnaz', 'system', 'Your Student ID has been verified with SHA-256 cryptographic protection.', null, 1, '2026-11-19 10:00');
}

export default db;
