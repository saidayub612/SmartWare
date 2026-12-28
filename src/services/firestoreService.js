import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  arrayRemove,
  increment,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../firebase';

export const CAMPUS_BUILDINGS = [
  'UKH Main Library (2nd Floor)',
  'Computer Lab 3 (Engineering Block)',
  'Auditorium Hall A',
  'Student Center Lounge',
  'Parking Lot B (North Gate)',
  'Sports Hall & Gymnasium',
  'Main Cafeteria',
  'Security Desk A (Main Gate)',
];

export const ITEM_CATEGORIES = [
  'Electronics',
  'Keys & Wallets',
  'Books & Stationery',
  'Bags & Backpacks',
  'ID Cards & Documents',
  'Accessories',
];

export async function sha256Hex(text) {
  const clean = String(text || '').trim().toLowerCase();
  const data = new TextEncoder().encode(clean);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/* ==================== REAL-TIME SUBSCRIPTIONS ==================== */

export function subscribeUsers(onData, onError) {
  const q = query(collection(db, 'users'), orderBy('createdAtMs', 'desc'));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export function subscribeItems(onData, onError) {
  const q = query(collection(db, 'items'), orderBy('createdAtMs', 'desc'));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export function subscribeClaims(onData, onError) {
  const q = query(collection(db, 'claims'), orderBy('createdAtMs', 'desc'));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export function subscribeComments(onData, onError) {
  const q = query(collection(db, 'comments'), orderBy('createdAtMs', 'asc'));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export function subscribeChats(onData, onError) {
  const q = query(collection(db, 'chats'), orderBy('updatedAtMs', 'desc'));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export function subscribeSupportTickets(onData, onError) {
  const q = query(collection(db, 'supportTickets'), orderBy('createdAtMs', 'desc'));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

/* ==================== USERS ==================== */

export async function registerUser({
  studentId,
  name,
  username,
  email,
  phone,
  password,
  role,
}) {
  const cleanId = studentId.trim();
  const cleanUser = username.trim().replace(/^@/, '').toLowerCase();
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanId || !cleanUser || !cleanName || !cleanEmail) {
    throw new Error('Student ID, name, username, and UKH email are required.');
  }

  const existingSnap = await getDocs(collection(db, 'users'));
  const duplicate = existingSnap.docs.find((d) => {
    const u = d.data();
    return (
      (u.studentId || '').toLowerCase() === cleanId.toLowerCase() ||
      (u.username || '').toLowerCase() === cleanUser
    );
  });
  if (duplicate) {
    throw new Error('An account with that Student ID or username already exists.');
  }

  const id = `user-${Date.now()}`;
  const hashedId = await sha256Hex(cleanId);
  const passwordHash = await sha256Hex(password || 'ukh2026');
  const avatar = `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(cleanName)}&backgroundColor=1e40af,0369a1,334155`;

  const userRecord = {
    id,
    studentId: cleanId,
    name: cleanName,
    username: cleanUser,
    email: cleanEmail,
    phone: (phone || '').trim(),
    passwordHash,
    hashedId,
    role: role || 'UKH Student',
    bio: 'University of Kurdistan Hewler',
    avatar,
    rewardPoints: 15,
    foundCount: 0,
    savedItemIds: [],
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'users', id), userRecord);
  return userRecord;
}

export async function loginUser(identifier, password, allUsers) {
  const clean = (identifier || '').trim().replace(/^@/, '').toLowerCase();
  if (!clean) {
    throw new Error('Enter your username, student ID, or UKH email.');
  }
  const match = allUsers.find(
    (u) =>
      (u.username || '').toLowerCase() === clean ||
      (u.studentId || '').toLowerCase() === clean ||
      (u.email || '').toLowerCase() === clean,
  );
  if (!match) {
    throw new Error('No account found matching that username, ID, or email.');
  }
  if (password && match.passwordHash) {
    const inputHash = await sha256Hex(password);
    if (inputHash !== match.passwordHash && password !== match.passwordHash) {
      throw new Error('Incorrect password.');
    }
  }
  return match;
}

export async function toggleSavedItem(userId, itemId, isCurrentlySaved) {
  const ref = doc(db, 'users', userId);
  await updateDoc(ref, {
    savedItemIds: isCurrentlySaved ? arrayRemove(itemId) : arrayUnion(itemId),
  });
}

/* ==================== ITEMS ==================== */

export async function createItem({
  type,
  title,
  category,
  description,
  location,
  photo,
  authorId,
  secretQuestion,
  secretAnswer,
}) {
  const id = `item-${Date.now()}`;
  const tagID = `UKH-LAF-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date();

  const itemRecord = {
    id,
    type,
    tagID,
    title: title.trim(),
    category,
    description: description.trim(),
    location,
    date: now.toISOString().slice(0, 10),
    time: now.toTimeString().slice(0, 5),
    photo:
      photo ||
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&auto=format&fit=crop&q=80',
    authorId,
    status: 'active',
    secretQuestion: (secretQuestion || '').trim(),
    secretAnswer: (secretAnswer || '').trim(),
    likedBy: [authorId],
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'items', id), itemRecord);
  return itemRecord;
}

export async function toggleItemBoost(itemId, userId, isLiked) {
  const ref = doc(db, 'items', itemId);
  await updateDoc(ref, {
    likedBy: isLiked ? arrayRemove(userId) : arrayUnion(userId),
  });
}

export async function deleteItem(itemId) {
  await deleteDoc(doc(db, 'items', itemId));
}

/* ==================== COMMENTS ==================== */

export async function addComment({ itemId, userId, text }) {
  const id = `comment-${Date.now()}`;
  const record = {
    id,
    itemId,
    userId,
    text: text.trim(),
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'comments', id), record);
  return record;
}

/* ==================== CLAIMS & HANDOVER ==================== */

export async function submitClaim({
  itemId,
  claimantId,
  proofDescription,
  secretAnswer,
}) {
  const id = `claim-${Date.now()}`;
  const record = {
    id,
    itemId,
    claimantId,
    proofDescription: proofDescription.trim(),
    secretAnswer: (secretAnswer || '').trim(),
    status: 'pending',
    adminNote: 'Awaiting finder verification',
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'claims', id), record);
  return record;
}

export async function reviewClaim({ claim, item, status }) {
  const note =
    status === 'approved'
      ? 'Ownership verified. Direct handover chat unlocked.'
      : 'Claim rejected by finder.';

  await updateDoc(doc(db, 'claims', claim.id), {
    status,
    adminNote: note,
  });

  if (status === 'approved') {
    await updateDoc(doc(db, 'items', item.id), {
      status: 'reunited',
    });

    await updateDoc(doc(db, 'users', item.authorId), {
      rewardPoints: increment(50),
      foundCount: increment(1),
    });

    const chatId = `chat-${item.id}-${claim.claimantId}`;
    await setDoc(
      doc(db, 'chats', chatId),
      {
        id: chatId,
        itemId: item.id,
        itemTitle: item.title,
        tagID: item.tagID,
        participants: [item.authorId, claim.claimantId],
        messages: [
          {
            id: `m-${Date.now()}`,
            senderId: item.authorId,
            text: `Your claim for "${item.title}" (#${item.tagID}) has been verified. Let's coordinate pickup at Security Desk A or the Main Library.`,
            sentAtMs: Date.now(),
          },
        ],
        updatedAtMs: Date.now(),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }
}

/* ==================== DIRECT MESSAGES ==================== */

export async function sendChatMessage({ chatId, senderId, text }) {
  const ref = doc(db, 'chats', chatId);
  await updateDoc(ref, {
    messages: arrayUnion({
      id: `m-${Date.now()}`,
      senderId,
      text: text.trim(),
      sentAtMs: Date.now(),
    }),
    updatedAtMs: Date.now(),
    updatedAt: serverTimestamp(),
  });
}

/* ==================== SUPPORT DESK ==================== */

export async function createSupportTicket({ userId, topic, details }) {
  const id = `ticket-${Date.now()}`;
  const record = {
    id,
    userId,
    topic: topic.trim(),
    details: details.trim(),
    status: 'open',
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'supportTickets', id), record);
  return record;
}

/* ==================== INITIAL SEED DATA ==================== */

export async function seedFirestoreData() {
  const now = Date.now();
  const users = [
    {
      id: 'user-ayoub',
      studentId: '01-24-00009',
      name: 'Ayoub Ahmed Ayoob',
      username: 'ayoub.ahmed',
      email: 'ayoub.00009@ukh.edu.krd',
      phone: '+964 750 198 2234',
      passwordHash: await sha256Hex('ayoubpass123'),
      hashedId: await sha256Hex('01-24-00009'),
      role: 'Scrum Master & Architecture',
      bio: 'Computer Science Senior, UKH',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=160&auto=format&fit=crop&q=80',
      rewardPoints: 240,
      foundCount: 6,
      savedItemIds: [],
      createdAtMs: now - 500000,
    },
    {
      id: 'user-zhima',
      studentId: '012400464',
      name: 'Zhima Karkhi Abbas',
      username: 'zhima.karkhi',
      email: 'zhima.00464@ukh.edu.krd',
      phone: '+964 750 334 5512',
      passwordHash: await sha256Hex('zhimapass123'),
      hashedId: await sha256Hex('012400464'),
      role: 'Lead Developer',
      bio: 'Building reliable campus tools',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&auto=format&fit=crop&q=80',
      rewardPoints: 180,
      foundCount: 4,
      savedItemIds: [],
      createdAtMs: now - 400000,
    },
    {
      id: 'user-nasik',
      studentId: '01-24-00122',
      name: 'Nasik Fouad Ahmed',
      username: 'nasik.fouad',
      email: 'nasik.00122@ukh.edu.krd',
      phone: '+964 750 412 8891',
      passwordHash: await sha256Hex('nasikpass123'),
      hashedId: await sha256Hex('01-24-00122'),
      role: 'UI/UX & Documentation Lead',
      bio: 'Software Engineering, UKH',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80',
      rewardPoints: 135,
      foundCount: 3,
      savedItemIds: ['item-2'],
      createdAtMs: now - 300000,
    },
    {
      id: 'user-dareen',
      studentId: '01-24-00489',
      name: 'Dareen Ahmed Shaikhah',
      username: 'dareen.shaikhah',
      email: 'dareen.00489@ukh.edu.krd',
      phone: '+964 750 771 9088',
      passwordHash: await sha256Hex('dareenpass123'),
      hashedId: await sha256Hex('01-24-00489'),
      role: 'Frontend & QA Lead',
      bio: 'Quality assurance and campus testing',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=160&auto=format&fit=crop&q=80',
      rewardPoints: 95,
      foundCount: 2,
      savedItemIds: [],
      createdAtMs: now - 200000,
    },
    {
      id: 'user-msnaz',
      studentId: 'FAC-2026-01',
      name: 'Ms. Naz',
      username: 'ms.naz_supervisor',
      email: 'naz.supervisor@ukh.edu.krd',
      phone: '+964 750 000 1200',
      passwordHash: await sha256Hex('msnazpass123'),
      hashedId: await sha256Hex('FAC-2026-01'),
      role: 'Supervisor & Security Desk Admin',
      bio: 'CSE301 Supervisor and Campus Security Coordinator',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&auto=format&fit=crop&q=80',
      rewardPoints: 500,
      foundCount: 15,
      savedItemIds: [],
      createdAtMs: now - 100000,
    },
  ];

  const items = [
    {
      id: 'item-1',
      type: 'lost',
      tagID: 'UKH-LAF-8921',
      title: 'Apple AirPods Pro 2 in Forest Green Case',
      category: 'Electronics',
      description:
        'Lost during evening study session on the second floor quiet desks. Dark matte green silicone case with a small silver carabiner clip attached.',
      location: 'UKH Main Library (2nd Floor)',
      date: '2026-12-24',
      time: '18:45',
      photo:
        'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=900&auto=format&fit=crop&q=80',
      authorId: 'user-nasik',
      status: 'active',
      secretQuestion: '',
      secretAnswer: '',
      likedBy: ['user-ayoub', 'user-zhima'],
      createdAtMs: now - 60000,
    },
    {
      id: 'item-2',
      type: 'found',
      tagID: 'UKH-LAF-7712',
      title: 'Fossil Vintage Brown Leather Wallet',
      category: 'Keys & Wallets',
      description:
        'Found on the wooden bench outside Computer Lab 3 right after the morning session. UKH library card visible in the outer slot.',
      location: 'Computer Lab 3 (Engineering Block)',
      date: '2026-12-25',
      time: '11:15',
      photo:
        'https://images.unsplash.com/photo-1627123424574-724758594e93?w=900&auto=format&fit=crop&q=80',
      authorId: 'user-dareen',
      status: 'active',
      secretQuestion: 'What card is inside the zippered bill compartment, and what initials are stamped inside?',
      secretAnswer: 'National ID copy and initials FK',
      likedBy: ['user-nasik'],
      createdAtMs: now - 50000,
    },
    {
      id: 'item-3',
      type: 'lost',
      tagID: 'UKH-LAF-9034',
      title: 'BMW 3-Series Smart Key Fob + Locker Key',
      category: 'Keys & Wallets',
      description:
        'Dropped somewhere between the cafeteria walkway and North Gate parking. Attached to a dark UKH lanyard with brass locker key #42.',
      location: 'Parking Lot B (North Gate)',
      date: '2026-12-25',
      time: '09:30',
      photo:
        'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=900&auto=format&fit=crop&q=80',
      authorId: 'user-ayoub',
      status: 'active',
      secretQuestion: '',
      secretAnswer: '',
      likedBy: ['user-dareen'],
      createdAtMs: now - 40000,
    },
    {
      id: 'item-4',
      type: 'found',
      tagID: 'UKH-LAF-5582',
      title: 'Casio fx-991EX ClassWiz Scientific Calculator',
      category: 'Books & Stationery',
      description:
        'Found on row 4 in Auditorium Hall A right after the CSE301 lecture. Protective sliding hard cover is intact.',
      location: 'Auditorium Hall A',
      date: '2026-12-23',
      time: '14:00',
      photo:
        'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=900&auto=format&fit=crop&q=80',
      authorId: 'user-zhima',
      status: 'reunited',
      secretQuestion: 'What sticker or label is placed inside the sliding hard cover?',
      secretAnswer: 'Formula sheet sticker with initials NF',
      likedBy: ['user-ayoub'],
      createdAtMs: now - 30000,
    },
    {
      id: 'item-5',
      type: 'found',
      tagID: 'UKH-LAF-4419',
      title: 'Sony WH-1000XM5 Wireless Headphones (Silver)',
      category: 'Electronics',
      description:
        'Found inside the original zippered hard case on the study lounge sofa. Safely logged with Supervisor Ms. Naz at Security Desk A.',
      location: 'Student Center Lounge',
      date: '2026-12-22',
      time: '17:10',
      photo:
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&auto=format&fit=crop&q=80',
      authorId: 'user-msnaz',
      status: 'active',
      secretQuestion: 'What color is the braided auxiliary cable stored inside the zippered pouch?',
      secretAnswer: 'Braided orange',
      likedBy: ['user-nasik'],
      createdAtMs: now - 20000,
    },
    {
      id: 'item-6',
      type: 'lost',
      tagID: 'UKH-LAF-3310',
      title: 'Black Nike Elemental 21L Backpack',
      category: 'Bags & Backpacks',
      description:
        'Contains Data Structures spiral notebook, blue pencil case, and insulated water bottle. Misplaced after basketball practice.',
      location: 'Sports Hall & Gymnasium',
      date: '2026-12-21',
      time: '19:00',
      photo:
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&auto=format&fit=crop&q=80',
      authorId: 'user-dareen',
      status: 'reunited',
      secretQuestion: '',
      secretAnswer: '',
      likedBy: ['user-ayoub', 'user-nasik'],
      createdAtMs: now - 10000,
    },
  ];

  const claims = [
    {
      id: 'claim-1',
      itemId: 'item-2',
      claimantId: 'user-ayoub',
      proofDescription:
        'Left my brown Fossil wallet after morning lab. It also holds a folded 25,000 IQD note and my gym card.',
      secretAnswer: 'National ID copy with initials FK stamped inside',
      status: 'pending',
      adminNote: 'Awaiting finder verification',
      createdAtMs: now - 15000,
    },
    {
      id: 'claim-2',
      itemId: 'item-4',
      claimantId: 'user-nasik',
      proofDescription:
        'I left my Casio calculator on row 3 during the Software Engineering lecture.',
      secretAnswer: 'Formula sheet sticker with initials NF',
      status: 'approved',
      adminNote: 'Ownership verified. Direct handover chat unlocked.',
      createdAtMs: now - 25000,
    },
  ];

  const comments = [
    {
      id: 'comment-1',
      itemId: 'item-1',
      userId: 'user-ayoub',
      text: 'Check with the 2nd floor librarian. They hold found earbuds in the drawer behind Desk 2.',
      createdAtMs: now - 35000,
    },
    {
      id: 'comment-2',
      itemId: 'item-2',
      userId: 'user-msnaz',
      text: 'Thanks Dareen. Please hand it to Security Desk A if it is not claimed by 5:00 PM.',
      createdAtMs: now - 28000,
    },
  ];

  const chats = [
    {
      id: 'chat-item-4-user-nasik',
      itemId: 'item-4',
      itemTitle: 'Casio fx-991EX ClassWiz Scientific Calculator',
      tagID: 'UKH-LAF-5582',
      participants: ['user-zhima', 'user-nasik'],
      messages: [
        {
          id: 'm1',
          senderId: 'user-zhima',
          text: 'Hi Nasik, I checked the formula sticker with initials NF inside the cover. It is definitely yours.',
          sentAtMs: now - 24000,
        },
        {
          id: 'm2',
          senderId: 'user-nasik',
          text: 'Thank you so much Zhima. Can we meet near the Main Library entrance at 2:00 PM?',
          sentAtMs: now - 20000,
        },
      ],
      updatedAtMs: now - 20000,
    },
  ];

  await Promise.all([
    ...users.map((u) => setDoc(doc(db, 'users', u.id), u)),
    ...items.map((it) => setDoc(doc(db, 'items', it.id), it)),
    ...claims.map((c) => setDoc(doc(db, 'claims', c.id), c)),
    ...comments.map((cm) => setDoc(doc(db, 'comments', cm.id), cm)),
    ...chats.map((ch) => setDoc(doc(db, 'chats', ch.id), ch)),
  ]);
}
