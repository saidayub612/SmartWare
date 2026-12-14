import express from 'express';
import cors from 'cors';
import os from 'os';
import db, { initDB, sha256 } from './db.js';

// Initialize SQLite Schema & Seed Data
initDB();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Helper to determine the local LAN IP for phone pairing
function getLocalIp() {
  const nets = os.networkInterfaces();
  // Skip virtual adapters, VPNs, and host-only networks
  const ignoreList = ['radmin', 'virtual', 'vbox', 'ethernet 2', 'teredo', 'loopback'];
  
  for (const name of Object.keys(nets)) {
    const lowerName = name.toLowerCase();
    if (ignoreList.some(item => lowerName.includes(item))) continue;

    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('192.168.56.')) {
        return net.address;
      }
    }
  }
  return '192.168.0.108';
}

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: 'sqlite3', app: 'lostandfound', timestamp: new Date().toISOString() });
});

// Mobile pairing & LAN discovery endpoint
app.get('/api/mobile-info', (req, res) => {
  const ip = getLocalIp();
  const vitePort = 5173;
  res.json({
    ip,
    port: vitePort,
    mobileUrl: `http://${ip}:${vitePort}/`,
    backendUrl: `http://${ip}:${PORT}/api`
  });
});

// Helper to format item row with full nested objects
function formatItem(row, currentUserId = null) {
  const author = db.prepare('SELECT id, student_id, name, username, email, phone, role, bio, avatar, reward_points, found_count FROM users WHERE id = ?').get(row.author_id);
  
  // Likes
  const likes = db.prepare('SELECT user_id FROM likes WHERE item_id = ?').all(row.id).map(r => r.user_id);
  
  // Comments with user info
  const comments = db.prepare(`
    SELECT c.id, c.text, c.created_at, u.id as user_id, u.name, u.username, u.avatar
    FROM comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.item_id = ?
    ORDER BY c.created_at ASC
  `).all(row.id).map(c => ({
    id: c.id,
    text: c.text,
    timeAgo: c.created_at,
    likes: 0,
    user: {
      id: c.user_id,
      name: c.name,
      username: c.username,
      avatar: c.avatar
    }
  }));

  // Claims with claimant info
  const claims = db.prepare(`
    SELECT cl.id, cl.proof_description, cl.secret_answer, cl.proof_photo, cl.status, cl.admin_note, cl.created_at,
           u.id as claimant_id, u.student_id, u.name, u.username, u.email, u.phone, u.avatar
    FROM claims cl
    JOIN users u ON cl.claimant_id = u.id
    WHERE cl.item_id = ?
    ORDER BY cl.created_at DESC
  `).all(row.id).map(cl => ({
    id: cl.id,
    proofDescription: cl.proof_description,
    secretAnswer: cl.secret_answer,
    proofPhoto: cl.proof_photo,
    status: cl.status,
    adminNote: cl.admin_note,
    createdAt: cl.created_at,
    claimant: {
      id: cl.claimant_id,
      studentId: cl.student_id,
      name: cl.name,
      username: cl.username,
      email: cl.email,
      phone: cl.phone,
      avatar: cl.avatar
    }
  }));

  // Contact masking for privacy (US-05 AC2): only show full phone/email if user is author OR approved claimant OR admin
  const isAuthorized = currentUserId && (
    currentUserId === row.author_id ||
    claims.some(c => c.claimant.id === currentUserId && c.status === 'approved') ||
    currentUserId === 'user-msnaz'
  );

  const safeAuthor = {
    ...author,
    studentId: author.student_id,
    rewardPoints: author.reward_points,
    foundCount: author.found_count,
    phone: isAuthorized ? author.phone : '●●●●●●●●●●',
    email: isAuthorized ? author.email : '●●●●●@ukh.edu.krd'
  };

  return {
    id: row.id,
    type: row.type,
    tagID: row.tag_id,
    title: row.title,
    category: row.category,
    description: row.description,
    location: row.location,
    date: row.item_date,
    time: row.item_time,
    photoUrl: row.photo_url,
    status: row.status,
    secretQuestion: row.secret_question || '',
    secretAnswer: isAuthorized ? (row.secret_answer || '') : '',
    createdAt: row.created_at,
    author: safeAuthor,
    likes: likes.length,
    likedBy: likes,
    comments,
    claims
  };
}

// -------------------------------------------------------------
// USER ROUTES
// -------------------------------------------------------------
app.get('/api/users', (req, res) => {
  const users = db.prepare('SELECT * FROM users ORDER BY name ASC').all();
  const result = users.map(u => ({
    id: u.id,
    studentId: u.student_id,
    name: u.name,
    username: u.username,
    email: u.email,
    phone: u.phone,
    role: u.role,
    bio: u.bio,
    avatar: u.avatar,
    rewardPoints: u.reward_points,
    foundCount: u.found_count,
    hashedId: u.hashed_student_id,
    savedItemIds: db.prepare('SELECT item_id FROM saves WHERE user_id = ?').all(u.id).map(s => s.item_id)
  }));
  res.json(result);
});

app.get('/api/users/:id', (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!u) return res.status(404).json({ error: 'User not found' });

  const savedItemIds = db.prepare('SELECT item_id FROM saves WHERE user_id = ?').all(u.id).map(s => s.item_id);

  res.json({
    id: u.id,
    studentId: u.student_id,
    name: u.name,
    username: u.username,
    email: u.email,
    phone: u.phone,
    role: u.role,
    bio: u.bio,
    avatar: u.avatar,
    rewardPoints: u.reward_points,
    foundCount: u.found_count,
    hashedId: u.hashed_student_id,
    savedItemIds
  });
});

app.post('/api/users/register', (req, res) => {
  const { studentId, name, username, email, phone, password, role, bio } = req.body;
  if (!studentId || !name || !username || !email) {
    return res.status(400).json({ error: 'Missing required registration fields (Student ID, Name, Username, and UKH Email are mandatory)' });
  }

  const cleanUsername = username.replace(/^@/, '').trim().toLowerCase();
  const cleanStudentId = studentId.trim();

  // Check if studentId or username already exists in SQLite
  const existing = db.prepare('SELECT id FROM users WHERE student_id = ? OR LOWER(username) = ?').get(cleanStudentId, cleanUsername);
  if (existing) {
    return res.status(400).json({ error: 'An account with this Student ID or Username already exists in SQLite.' });
  }

  const id = `user-${Date.now()}`;
  const hashedId = sha256(cleanStudentId);
  const passwordHash = sha256(password || 'password123');
  const avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name.trim())}&backgroundColor=00d2ff,0070f3,111827`;

  try {
    db.prepare(`
      INSERT INTO users (id, student_id, name, username, email, phone, password_hash, hashed_student_id, role, bio, avatar, reward_points, found_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 15, 0)
    `).run(
      id,
      cleanStudentId,
      name.trim(),
      cleanUsername,
      email.trim(),
      phone ? phone.trim() : '',
      passwordHash,
      hashedId,
      role || 'UKH Student',
      bio || 'Student at University of Kurdistan Hewlêr 🎓',
      avatar
    );

    res.status(201).json({
      id,
      studentId: cleanStudentId,
      name: name.trim(),
      username: cleanUsername,
      email: email.trim(),
      phone: phone ? phone.trim() : '',
      role: role || 'UKH Student',
      bio: bio || 'Student at University of Kurdistan Hewlêr 🎓',
      avatar,
      rewardPoints: 15, // 15 Welcome Karma points
      foundCount: 0,
      hashedId,
      savedItemIds: []
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// US-01: User Authentication & Login
app.post('/api/users/login', (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier) {
    return res.status(400).json({ error: 'Please enter your Username, Student ID, or UKH Email' });
  }

  const clean = identifier.trim().toLowerCase();
  const u = db.prepare(`
    SELECT * FROM users 
    WHERE LOWER(username) = ? 
       OR LOWER(student_id) = ? 
       OR LOWER(email) = ?
  `).get(clean, clean, clean);

  if (!u) {
    return res.status(404).json({ error: 'No account found matching that Username or Student ID.' });
  }

  // Password verification if provided
  if (password && u.password_hash) {
    const inputHash = sha256(password);
    if (u.password_hash !== inputHash && u.password_hash !== password) {
      return res.status(401).json({ error: 'Incorrect password entered.' });
    }
  }

  const savedItemIds = db.prepare('SELECT item_id FROM saves WHERE user_id = ?').all(u.id).map(s => s.item_id);

  res.json({
    id: u.id,
    studentId: u.student_id,
    name: u.name,
    username: u.username,
    email: u.email,
    phone: u.phone,
    role: u.role,
    bio: u.bio,
    avatar: u.avatar,
    rewardPoints: u.reward_points,
    foundCount: u.found_count,
    hashedId: u.hashed_student_id,
    savedItemIds
  });
});

// -------------------------------------------------------------
// ITEMS ROUTES (US-02, US-03, US-04, US-06)
// -------------------------------------------------------------
app.get('/api/items', (req, res) => {
  const { currentUserId, type, category, location, search } = req.query;
  let sql = 'SELECT * FROM items WHERE 1=1';
  const params = [];

  if (type && type !== 'all') {
    if (type === 'reunited') {
      sql += " AND status = 'reunited'";
    } else {
      sql += ' AND type = ?';
      params.push(type);
    }
  }

  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }

  if (location && location !== 'All') {
    sql += ' AND location = ?';
    params.push(location);
  }

  if (search) {
    sql += ' AND (title LIKE ? OR description LIKE ? OR tag_id LIKE ? OR location LIKE ?)';
    const q = `%${search}%`;
    params.push(q, q, q, q);
  }

  sql += ' ORDER BY created_at DESC';

  const rows = db.prepare(sql).all(...params);
  const items = rows.map(r => formatItem(r, currentUserId));
  res.json(items);
});

app.get('/api/items/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Item not found' });
  res.json(formatItem(row, req.query.currentUserId));
});

// Create Item (US-02 & US-03 with US-06 Tag Generation)
app.post('/api/items', (req, res) => {
  const {
    type,
    title,
    category,
    description,
    location,
    date,
    time,
    photoUrl,
    authorId,
    secretQuestion,
    secretAnswer
  } = req.body;

  if (!title || !description || !authorId) {
    return res.status(400).json({ error: 'Title, description and author are required' });
  }

  const id = `item-${Date.now()}`;
  // Unique ItemTag (#UKH-LAF-XXXX)
  const tagId = `UKH-LAF-${Math.floor(1000 + Math.random() * 9000)}`;
  const itemDate = date || new Date().toISOString().slice(0, 10);
  const itemTime = time || '12:00';

  const insert = db.prepare(`
    INSERT INTO items (id, type, tag_id, title, category, description, location, item_date, item_time, photo_url, author_id, status, secret_question, secret_answer)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
  `);

  insert.run(
    id,
    type || 'lost',
    tagId,
    title,
    category || 'Electronics',
    description,
    location || 'UKH Main Library (2nd Floor)',
    itemDate,
    itemTime,
    photoUrl || 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80',
    authorId,
    secretQuestion || '',
    secretAnswer || ''
  );

  // Award +15 karma points for reporting
  db.prepare('UPDATE users SET reward_points = reward_points + 15 WHERE id = ?').run(authorId);

  // Return formatted item
  const created = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  res.status(201).json(formatItem(created, authorId));
});

// Toggle Like
app.post('/api/items/:id/like', (req, res) => {
  const { userId } = req.body;
  const itemId = req.params.id;

  const exists = db.prepare('SELECT 1 FROM likes WHERE item_id = ? AND user_id = ?').get(itemId, userId);
  if (exists) {
    db.prepare('DELETE FROM likes WHERE item_id = ? AND user_id = ?').run(itemId, userId);
  } else {
    db.prepare('INSERT INTO likes (item_id, user_id) VALUES (?, ?)').run(itemId, userId);
  }

  const updatedItem = db.prepare('SELECT * FROM items WHERE id = ?').get(itemId);
  res.json(formatItem(updatedItem, userId));
});

// Toggle Save
app.post('/api/items/:id/save', (req, res) => {
  const { userId } = req.body;
  const itemId = req.params.id;

  const exists = db.prepare('SELECT 1 FROM saves WHERE item_id = ? AND user_id = ?').get(itemId, userId);
  if (exists) {
    db.prepare('DELETE FROM saves WHERE item_id = ? AND user_id = ?').run(itemId, userId);
  } else {
    db.prepare('INSERT INTO saves (item_id, user_id) VALUES (?, ?)').run(itemId, userId);
  }

  const savedItemIds = db.prepare('SELECT item_id FROM saves WHERE user_id = ?').all(userId).map(s => s.item_id);
  res.json({ savedItemIds });
});

// Add Comment
app.post('/api/items/:id/comments', (req, res) => {
  const { userId, text } = req.body;
  const itemId = req.params.id;

  if (!text || !text.trim()) return res.status(400).json({ error: 'Text required' });

  const id = `comm-${Date.now()}`;
  db.prepare('INSERT INTO comments (id, item_id, user_id, text) VALUES (?, ?, ?, ?)').run(id, itemId, userId, text.trim());

  const updatedItem = db.prepare('SELECT * FROM items WHERE id = ?').get(itemId);
  res.status(201).json(formatItem(updatedItem, userId));
});

// -------------------------------------------------------------
// CLAIMS & VERIFICATION (US-07 & US-05 Post-Verification Release)
// -------------------------------------------------------------
app.post('/api/items/:id/claims', (req, res) => {
  const itemId = req.params.id;
  const { claimantId, proofDescription, secretAnswer, proofPhoto } = req.body;

  if (!proofDescription || !claimantId) {
    return res.status(400).json({ error: 'Proof description is required' });
  }

  const claimId = `claim-${Date.now()}`;
  db.prepare(`
    INSERT INTO claims (id, item_id, claimant_id, proof_description, secret_answer, proof_photo, status, admin_note)
    VALUES (?, ?, ?, ?, ?, ?, 'pending', 'Awaiting finder verification')
  `).run(claimId, itemId, claimantId, proofDescription, secretAnswer || '', proofPhoto || null);

  // Notify item author
  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(itemId);
  if (item && item.author_id !== claimantId) {
    const notifId = `notif-${Date.now()}`;
    db.prepare(`
      INSERT INTO notifications (id, user_id, actor_id, type, message, item_id, read)
      VALUES (?, ?, ?, 'claim_received', ?, ?, 0)
    `).run(
      notifId,
      item.author_id,
      claimantId,
      `submitted an ownership claim on your post #${item.tag_id}.`,
      itemId
    );
  }

  res.status(201).json(formatItem(item, claimantId));
});

// Approve or Reject Claim (US-05 AC1 / AC2)
app.patch('/api/claims/:id/status', (req, res) => {
  const claimId = req.params.id;
  const { status, adminNote, currentUserId } = req.body; // status: 'approved' | 'rejected'

  const claim = db.prepare('SELECT * FROM claims WHERE id = ?').get(claimId);
  if (!claim) return res.status(404).json({ error: 'Claim not found' });

  db.prepare('UPDATE claims SET status = ?, admin_note = ? WHERE id = ?')
    .run(status, adminNote || (status === 'approved' ? 'Proof verified! Contact info released.' : 'Declined'), claimId);

  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(claim.item_id);

  if (status === 'approved') {
    // 1. Mark item as reunited
    db.prepare("UPDATE items SET status = 'reunited' WHERE id = ?").run(claim.item_id);

    // 2. Award finder +50 karma points and +1 foundCount
    db.prepare('UPDATE users SET reward_points = reward_points + 50, found_count = found_count + 1 WHERE id = ?')
      .run(item.author_id);

    // 3. Notify claimant that contact & chat are unlocked
    const notifId = `notif-${Date.now()}`;
    db.prepare(`
      INSERT INTO notifications (id, user_id, actor_id, type, message, item_id, read)
      VALUES (?, ?, ?, 'claim_approved', ?, ?, 0)
    `).run(
      notifId,
      claim.claimant_id,
      item.author_id,
      `approved your ownership proof for #${item.tag_id}! Contact info & Direct Chat unlocked.`,
      item.id
    );

    // 4. Create Direct Chat thread in SQLite if not already created
    const existingChat = db.prepare(`
      SELECT * FROM chats
      WHERE item_id = ? AND ((user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?))
    `).get(item.id, item.author_id, claim.claimant_id, claim.claimant_id, item.author_id);

    if (!existingChat) {
      const chatId = `chat-${Date.now()}`;
      db.prepare('INSERT INTO chats (id, item_id, user1_id, user2_id) VALUES (?, ?, ?, ?)').run(chatId, item.id, item.author_id, claim.claimant_id);

      // Automated opening greeting message
      const msgId = `m-${Date.now()}`;
      db.prepare('INSERT INTO messages (id, chat_id, sender_id, text) VALUES (?, ?, ?, ?)').run(
        msgId,
        chatId,
        item.author_id,
        `Hello! I verified your ownership proof for #${item.tag_id} (${item.title}). When and where on campus can we meet for handover?`
      );
    }
  }

  const updatedItem = db.prepare('SELECT * FROM items WHERE id = ?').get(claim.item_id);
  res.json(formatItem(updatedItem, currentUserId));
});

// -------------------------------------------------------------
// DIRECT MESSAGES ROUTES (US-05)
// -------------------------------------------------------------
app.get('/api/chats', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'userId is required' });

  const chatRows = db.prepare(`
    SELECT c.id, c.item_id, c.user1_id, c.user2_id, c.created_at,
           it.tag_id, it.title as item_title
    FROM chats c
    JOIN items it ON c.item_id = it.id
    WHERE c.user1_id = ? OR c.user2_id = ?
    ORDER BY c.created_at DESC
  `).all(userId, userId);

  const chats = chatRows.map(ch => {
    const otherUserId = ch.user1_id === userId ? ch.user2_id : ch.user1_id;
    const otherUser = db.prepare('SELECT id, student_id, name, username, email, phone, avatar FROM users WHERE id = ?').get(otherUserId);
    
    // Messages
    const messages = db.prepare(`
      SELECT id, sender_id, text, created_at FROM messages
      WHERE chat_id = ?
      ORDER BY created_at ASC
    `).all(ch.id).map(m => ({
      id: m.id,
      senderId: m.sender_id,
      text: m.text,
      time: m.created_at.slice(11, 16) || '12:00'
    }));

    const lastMsg = messages[messages.length - 1];

    return {
      id: ch.id,
      itemId: ch.item_id,
      itemTag: ch.tag_id,
      itemTitle: ch.item_title,
      participants: [ch.user1_id, ch.user2_id],
      otherUser: {
        id: otherUser.id,
        studentId: otherUser.student_id,
        name: otherUser.name,
        username: otherUser.username,
        email: otherUser.email,
        phone: otherUser.phone,
        avatar: otherUser.avatar
      },
      lastMessage: lastMsg ? lastMsg.text : 'Chat opened',
      lastMessageTime: lastMsg ? lastMsg.time : 'Just now',
      unreadCount: 0,
      messages
    };
  });

  res.json(chats);
});

app.post('/api/chats/:id/messages', (req, res) => {
  const chatId = req.params.id;
  const { senderId, text } = req.body;

  if (!text || !text.trim()) return res.status(400).json({ error: 'Message text required' });

  const msgId = `msg-${Date.now()}`;
  db.prepare('INSERT INTO messages (id, chat_id, sender_id, text) VALUES (?, ?, ?, ?)').run(msgId, chatId, senderId, text.trim());

  const m = db.prepare('SELECT * FROM messages WHERE id = ?').get(msgId);
  res.status(201).json({
    id: m.id,
    senderId: m.sender_id,
    text: m.text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });
});

// -------------------------------------------------------------
// NOTIFICATIONS & CUSTOMER SERVICE
// -------------------------------------------------------------
app.get('/api/notifications', (req, res) => {
  const { userId } = req.query;
  const rows = db.prepare(`
    SELECT n.id, n.type, n.message, n.item_id, n.read, n.created_at,
           u.id as user_id, u.name, u.username, u.avatar
    FROM notifications n
    JOIN users u ON n.actor_id = u.id
    WHERE n.user_id = ?
    ORDER BY n.created_at DESC
  `).all(userId);

  const notifs = rows.map(r => ({
    id: r.id,
    type: r.type,
    message: r.message,
    itemId: r.item_id,
    read: Boolean(r.read),
    timeAgo: r.created_at,
    user: {
      id: r.user_id,
      name: r.name,
      username: r.username,
      avatar: r.avatar
    }
  }));

  res.json(notifs);
});

app.patch('/api/notifications/mark-read', (req, res) => {
  const { userId } = req.body;
  db.prepare('UPDATE notifications SET read = 1 WHERE user_id = ?').run(userId);
  res.json({ success: true });
});

app.post('/api/support', (req, res) => {
  const { userId, nationalId, email, topic, details } = req.body;
  const id = `ticket-${Date.now()}`;
  db.prepare(`
    INSERT INTO support_tickets (id, user_id, national_id, email, topic, details)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, userId || null, nationalId || '', email || '', topic || 'general', details || '');

  res.status(201).json({ success: true, ticketId: id });
});

// Live Campus Statistics
app.get('/api/stats', (req, res) => {
  const lostCount = db.prepare("SELECT COUNT(*) as count FROM items WHERE type = 'lost' AND status != 'reunited'").get().count;
  const foundCount = db.prepare("SELECT COUNT(*) as count FROM items WHERE type = 'found' AND status != 'reunited'").get().count;
  const reunitedCount = db.prepare("SELECT COUNT(*) as count FROM items WHERE status = 'reunited'").get().count;
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;

  res.json({
    lostCount,
    foundCount,
    reunitedCount,
    totalUsers
  });
});

app.listen(PORT, () => {
  console.log(`[LAF SQLite Backend] Server running on http://localhost:${PORT}`);
});
