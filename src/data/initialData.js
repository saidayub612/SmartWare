// Seed data for UKH Lost And Found System (LAF System)
// Built by Team Smartware: Ayoub Ahmed, Zhima Karkhi, Nasik Fouad, Dareen Ahmed, Ms. Naz

export const UKH_USERS = [
  {
    id: 'user-nasik',
    studentId: '01-24-00122',
    name: 'Nasik Fouad',
    username: 'nasik.fouad',
    email: 'nasik.00122@ukh.edu.krd',
    phone: '+964 750 412 8891',
    role: 'UI/UX & Documentation Lead',
    bio: 'Software Engineering \'27 | CSE301 Smartware 🎨',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    rewardPoints: 120,
    foundCount: 3,
    savedItemIds: ['item-1', 'item-4'],
    hashedId: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'
  },
  {
    id: 'user-ayoub',
    studentId: '01-24-00009',
    name: 'Ayoub Ahmed Ayoob',
    username: 'ayoub.ahmed',
    email: 'ayoub.00009@ukh.edu.krd',
    phone: '+964 750 198 2234',
    role: 'Scrum Master & Architecture',
    bio: 'Computer Science senior | UKH Campus Tech ⚡',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    rewardPoints: 240,
    foundCount: 6,
    savedItemIds: ['item-2'],
    hashedId: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8'
  },
  {
    id: 'user-zhima',
    studentId: '012400464',
    name: 'Zhima Karkhi Abbas',
    username: 'zhima.karkhi',
    email: 'zhima.00464@ukh.edu.krd',
    phone: '+964 750 334 5512',
    role: 'Lead Developer',
    bio: 'Building systems that help people find what matters 🔍',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    rewardPoints: 180,
    foundCount: 4,
    savedItemIds: [],
    hashedId: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a'
  },
  {
    id: 'user-dareen',
    studentId: '01-24-00489',
    name: 'Dareen Ahmed',
    username: 'dareen.shaikhah',
    email: 'dareen.00489@ukh.edu.krd',
    phone: '+964 750 771 9088',
    role: 'Frontend & QA Lead',
    bio: 'Testing everything, losing nothing ✨ UKH 2026',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    rewardPoints: 95,
    foundCount: 2,
    savedItemIds: ['item-3'],
    hashedId: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d'
  },
  {
    id: 'user-msnaz',
    studentId: 'FAC-2026-01',
    name: 'Ms. Naz',
    username: 'ms.naz_supervisor',
    email: 'naz.supervisor@ukh.edu.krd',
    phone: '+964 750 000 1200',
    role: 'Supervisor / Security Desk Admin',
    bio: 'CSE301 Supervisor & UKH Campus Security Administrator 🎓',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    rewardPoints: 500,
    foundCount: 15,
    savedItemIds: [],
    hashedId: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918'
  }
];

export const CATEGORIES = [
  'All',
  'Electronics',
  'IDs & Cards',
  'Keys & Wallets',
  'Bags & Backpacks',
  'Books & Stationery',
  'Accessories'
];

export const CAMPUS_LOCATIONS = [
  'UKH Main Library (2nd Floor)',
  'UKH Main Library (Quiet Zone)',
  'Campus Cafeteria & Courtyard',
  'Computer Lab 3 (Engineering Block)',
  'Main Building Atrium',
  'Auditorium Hall A',
  'Parking Lot B (North Gate)',
  'Sports Hall & Gymnasium',
  'Student Center Lounge',
  'Security & Reception Desk'
];

export const STORIES_DATA = [
  {
    id: 'story-1',
    title: 'Urgent Lost',
    tagline: 'Last 24h',
    badge: '🚨 URGENT',
    avatar: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=120&auto=format&fit=crop&q=80',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop&q=80',
        title: 'AirPods Pro 2 in Forest Green Case',
        description: 'Lost yesterday evening in UKH Main Library 2nd floor cubicle #14. Has a mini carabiner.',
        author: 'nasik.fouad',
        tagID: 'UKH-LAF-8921',
        timeAgo: '2h ago'
      },
      {
        image: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop&q=80',
        title: 'BMW Smart Key Fob with Red Lanyard',
        description: 'Dropped near Parking Lot B entrance. Contains gym locker key #42.',
        author: 'ayoub.ahmed',
        tagID: 'UKH-LAF-9034',
        timeAgo: '4h ago'
      }
    ]
  },
  {
    id: 'story-2',
    title: 'Just Found',
    tagline: 'Awaiting Owner',
    badge: '✨ FOUND',
    avatar: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=120&auto=format&fit=crop&q=80',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80',
        title: 'Brown Leather Fossil Wallet',
        description: 'Found inside Computer Lab 3 under table 8. Handed safely to desk.',
        author: 'dareen.shaikhah',
        tagID: 'UKH-LAF-7712',
        timeAgo: '3h ago'
      }
    ]
  },
  {
    id: 'story-3',
    title: 'Reunited 🎉',
    tagline: 'Success Stories',
    badge: '🎉 SUCCESS',
    avatar: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=120&auto=format&fit=crop&q=80',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80',
        title: 'MacBook Air M2 Reunited!',
        description: 'Owner proved ownership via serial number check. Handover completed at Security Desk!',
        author: 'ms.naz_supervisor',
        tagID: 'UKH-LAF-6601',
        timeAgo: '1d ago'
      }
    ]
  },
  {
    id: 'story-4',
    title: 'Security Desk',
    tagline: 'Campus Rules',
    badge: '🛡️ SECURITY',
    avatar: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=120&auto=format&fit=crop&q=80',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&auto=format&fit=crop&q=80',
        title: 'How Claim Verification Works',
        description: 'Finders omit 1 secret detail. Claimants must answer it to prove genuine ownership before phone/chat unlock!',
        author: 'ms.naz_supervisor',
        tagID: 'POLICY-2026',
        timeAgo: 'Weekly'
      }
    ]
  }
];

export const INITIAL_POSTS = [
  {
    id: 'item-1',
    type: 'lost', // 'lost' | 'found'
    tagID: 'UKH-LAF-8921',
    title: 'Apple AirPods Pro 2 in Forest Green Case',
    category: 'Electronics',
    description: 'Lost my AirPods Pro 2nd Gen yesterday during evening study session. Case is dark matte green with a tiny silver carabiner clip attached.',
    location: 'UKH Main Library (2nd Floor)',
    date: '2026-11-20',
    time: '18:45',
    photoUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop&q=80',
    author: UKH_USERS[0], // Nasik
    likes: 18,
    likedBy: ['user-ayoub', 'user-zhima', 'user-dareen'],
    savedBy: ['user-ayoub'],
    status: 'active', // 'active' | 'claimed' | 'reunited'
    secretQuestion: '', // Not needed for lost items
    secretAnswer: '',
    comments: [
      {
        id: 'c1',
        user: UKH_USERS[1], // Ayoub
        text: 'Did you check with the 2nd floor library assistant? They have a lost box behind desk 2.',
        timeAgo: '1h ago',
        likes: 2
      },
      {
        id: 'c2',
        user: UKH_USERS[2], // Zhima
        text: 'Boosting! I saw someone asking about earbuds around 7pm yesterday.',
        timeAgo: '45m ago',
        likes: 1
      }
    ],
    claims: []
  },
  {
    id: 'item-2',
    type: 'found',
    tagID: 'UKH-LAF-7712',
    title: 'Fossil Vintage Brown Leather Wallet',
    category: 'Keys & Wallets',
    description: 'Found this men\'s brown bifold leather wallet on the bench near Computer Lab 3. Has university library card visible on front slot.',
    location: 'Computer Lab 3 (Engineering Block)',
    date: '2026-11-21',
    time: '11:15',
    photoUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80',
    author: UKH_USERS[3], // Dareen
    likes: 24,
    likedBy: ['user-nasik', 'user-msnaz'],
    savedBy: [],
    status: 'active',
    // Omitted secret detail to prevent false claims (R8 / US-03 AC2)
    secretQuestion: 'What specific card or item is hidden in the zippered bill compartment, and what are the initials stamped inside?',
    secretAnswer: 'National ID copy and initial FK',
    comments: [
      {
        id: 'c3',
        user: UKH_USERS[4], // Ms. Naz
        text: 'Thanks Dareen! Please keep it in your possession or deposit at Security Desk A if not claimed by 5 PM.',
        timeAgo: '2h ago',
        likes: 5
      }
    ],
    claims: [
      {
        id: 'claim-1',
        claimant: UKH_USERS[1], // Ayoub
        proofDescription: 'I lost my brown Fossil wallet this morning after my lab class. It has my emergency 25,000 IQD note folded inside and my gym membership card.',
        secretAnswer: 'National ID copy with initial FK on back',
        proofPhoto: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=400&auto=format&fit=crop&q=80',
        status: 'pending', // 'pending' | 'approved' | 'rejected'
        createdAt: '2026-11-21 13:30',
        adminNote: 'Pending finder verification'
      }
    ]
  },
  {
    id: 'item-3',
    type: 'lost',
    tagID: 'UKH-LAF-9034',
    title: 'BMW 3-Series Smart Key Fob + Gym Key',
    category: 'Keys & Wallets',
    description: 'Lost my car keys with a red UKH lanyard and a brass locker key #42. Dropped somewhere between the cafeteria and North Gate parking.',
    location: 'Parking Lot B (North Gate)',
    date: '2026-11-21',
    time: '09:30',
    photoUrl: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop&q=80',
    author: UKH_USERS[1], // Ayoub
    likes: 31,
    likedBy: ['user-nasik', 'user-dareen', 'user-zhima'],
    savedBy: ['user-dareen'],
    status: 'active',
    secretQuestion: '',
    secretAnswer: '',
    comments: [
      {
        id: 'c4',
        user: UKH_USERS[0],
        text: 'Parking security told me someone brought keys to the barrier gate booth at 10 AM!',
        timeAgo: '1h ago',
        likes: 4
      }
    ],
    claims: []
  },
  {
    id: 'item-4',
    type: 'found',
    tagID: 'UKH-LAF-5582',
    title: 'Casio fx-991EX ClassWiz Scientific Calculator',
    category: 'Books & Stationery',
    description: 'Found on table 4 in Auditorium Hall A right after the CSE301 lecture. Calculator has its plastic protective cover on.',
    location: 'Auditorium Hall A',
    date: '2026-11-20',
    time: '14:00',
    photoUrl: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=800&auto=format&fit=crop&q=80',
    author: UKH_USERS[2], // Zhima
    likes: 12,
    likedBy: ['user-ayoub'],
    savedBy: ['user-nasik'],
    status: 'active',
    secretQuestion: 'What sticker or handwritten label is placed inside the sliding hard cover?',
    secretAnswer: 'Formula sheet sticker with initials NF',
    comments: [],
    claims: [
      {
        id: 'claim-2',
        claimant: UKH_USERS[0], // Nasik
        proofDescription: 'That is my calculator! I left it on the left seat row 3 during the Software Engineering session.',
        secretAnswer: 'Formula sheet sticker with initials NF',
        proofPhoto: null,
        status: 'approved', // Verified!
        createdAt: '2026-11-20 16:00',
        adminNote: 'Proof verified! Contact info released.'
      }
    ]
  },
  {
    id: 'item-5',
    type: 'found',
    tagID: 'UKH-LAF-4419',
    title: 'Sony WH-1000XM5 Wireless Headphones (Silver)',
    category: 'Electronics',
    description: 'Found inside original hard zippered case in the Student Center study lounge couch. Safely kept with supervisor Ms. Naz.',
    location: 'Student Center Lounge',
    date: '2026-11-19',
    time: '17:10',
    photoUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    author: UKH_USERS[4], // Ms. Naz
    likes: 42,
    likedBy: ['user-nasik', 'user-ayoub', 'user-dareen', 'user-zhima'],
    savedBy: [],
    status: 'active',
    secretQuestion: 'What custom device name is registered in the Bluetooth settings, or what color is the auxiliary cable inside?',
    secretAnswer: 'Auxiliary cable is braided orange',
    comments: [
      {
        id: 'c5',
        user: UKH_USERS[1],
        text: 'Very expensive item, great that it\'s with Ms. Naz!',
        timeAgo: '1d ago',
        likes: 3
      }
    ],
    claims: []
  },
  {
    id: 'item-6',
    type: 'lost',
    tagID: 'UKH-LAF-3310',
    title: 'Black Nike Elemental 21L Backpack',
    category: 'Bags & Backpacks',
    description: 'Contains notebook for Data Structures, blue pencil case, and gym bottle. Misplaced after basketball practice.',
    location: 'Sports Hall & Gymnasium',
    date: '2026-11-18',
    time: '19:00',
    photoUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
    author: UKH_USERS[3], // Dareen
    likes: 15,
    likedBy: ['user-ayoub', 'user-zhima'],
    savedBy: [],
    status: 'reunited',
    secretQuestion: '',
    secretAnswer: '',
    comments: [
      {
        id: 'c6',
        user: UKH_USERS[4],
        text: 'Returned successfully to owner on Nov 19th! Case closed.',
        timeAgo: '2d ago',
        likes: 6
      }
    ],
    claims: []
  }
];

export const INITIAL_CHATS = [
  {
    id: 'chat-nasik-zhima',
    participants: ['user-nasik', 'user-zhima'],
    itemId: 'item-4',
    itemTag: 'UKH-LAF-5582',
    itemTitle: 'Casio fx-991EX Calculator',
    lastMessage: 'Great, see you in 10 mins near the library entrance!',
    lastMessageTime: '16:45',
    unreadCount: 1,
    messages: [
      {
        id: 'm1',
        senderId: 'user-zhima',
        text: 'Hi Nasik! I saw your claim and verified the formula sticker with your initials. It is indeed yours!',
        time: '16:30'
      },
      {
        id: 'm2',
        senderId: 'user-nasik',
        text: 'Thank you so much Zhima! I have my midterm tomorrow and was panicking without it.',
        time: '16:35'
      },
      {
        id: 'm3',
        senderId: 'user-zhima',
        text: 'Are you currently on campus? We can meet by the main library entrance.',
        time: '16:40'
      },
      {
        id: 'm4',
        senderId: 'user-nasik',
        text: 'Great, see you in 10 mins near the library entrance!',
        time: '16:45'
      }
    ]
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    type: 'claim_approved',
    user: UKH_USERS[2], // Zhima
    message: 'approved your ownership proof for Casio Calculator! Direct chat & contact unlocked.',
    timeAgo: '1h ago',
    read: false,
    itemId: 'item-4'
  },
  {
    id: 'notif-2',
    type: 'claim_received',
    user: UKH_USERS[1], // Ayoub
    message: 'submitted an ownership claim on your found Fossil Leather Wallet.',
    timeAgo: '2h ago',
    read: false,
    itemId: 'item-2'
  },
  {
    id: 'notif-3',
    type: 'like',
    user: UKH_USERS[3], // Dareen
    message: 'liked your lost AirPods report to boost campus reachability.',
    timeAgo: '3h ago',
    read: true,
    itemId: 'item-1'
  },
  {
    id: 'notif-4',
    type: 'system',
    user: UKH_USERS[4], // Ms. Naz
    message: 'Your Student ID has been verified with SHA-256 cryptographic protection.',
    timeAgo: '1d ago',
    read: true,
    itemId: null
  }
];
