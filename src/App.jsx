import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import StoriesBar from './components/StoriesBar';
import StoryModal from './components/StoryModal';
import PostCard from './components/PostCard';
import CommentsModal from './components/CommentsModal';
import ShareModal from './components/ShareModal';
import BarcodeModal from './components/BarcodeModal';
import ClaimModal from './components/ClaimModal';
import ReviewClaimsModal from './components/ReviewClaimsModal';
import DirectMessagesModal from './components/DirectMessagesModal';
import ExploreView from './components/ExploreView';
import CreatePostModal from './components/CreatePostModal';
import ActivityView from './components/ActivityView';
import ProfileView from './components/ProfileView';
import CustomerServiceModal from './components/CustomerServiceModal';
import PhoneFrame from './components/PhoneFrame';
import CampusRadarBar from './components/CampusRadarBar';
import AuthModal from './components/AuthModal';
import OpenOnPhoneModal from './components/OpenOnPhoneModal';

import {
  fetchItems,
  fetchUsers,
  fetchStats,
  createReport,
  toggleItemLike,
  toggleItemSave,
  addCommentToItem,
  submitOwnershipClaim,
  updateClaimStatus,
  fetchChats,
  sendChatMessage,
  fetchNotifications,
  markNotificationsAsRead,
  fetchMobileInfo
} from './api/client';

import { UKH_USERS, INITIAL_POSTS, INITIAL_CHATS, INITIAL_NOTIFICATIONS } from './data/initialData';
import { sound } from './utils/sound';

export default function App() {
  const [items, setItems] = useState(INITIAL_POSTS);
  const [allUsers, setAllUsers] = useState(UKH_USERS);
  const [currentUser, setCurrentUser] = useState(() => {
    const savedId = localStorage.getItem('laf_user_id');
    if (savedId) {
      const match = UKH_USERS.find(u => u.id === savedId);
      if (match) return match;
    }
    return UKH_USERS[0]; // Nasik Fouad
  });

  const [chats, setChats] = useState(INITIAL_CHATS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [stats, setStats] = useState({ lostCount: 2, foundCount: 3, reunitedCount: 1, totalUsers: 5 });
  const [mobileInfo, setMobileInfo] = useState(null);

  // Navigation & Radar
  const [activeTab, setActiveTab] = useState('feed'); // 'feed' | 'explore' | 'create' | 'activity' | 'profile'
  const [selectedZone, setSelectedZone] = useState('All');

  // Modals state
  const [activeStory, setActiveStory] = useState(null);
  const [commentsItem, setCommentsItem] = useState(null);
  const [shareItem, setShareItem] = useState(null);
  const [barcodeItem, setBarcodeItem] = useState(null);
  const [claimItem, setClaimItem] = useState(null);
  const [reviewClaimsItem, setReviewClaimsItem] = useState(null);
  const [showCustomerService, setShowCustomerService] = useState(false);
  const [showDMs, setShowDMs] = useState(false);
  const [activeChatId, setActiveChatId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);

  // Settings
  const [soundMuted, setSoundMuted] = useState(false);
  const [isPhoneMockup, setIsPhoneMockup] = useState(true);

  // Load from SQLite API
  const loadData = useCallback(async () => {
    try {
      const [fetchedItems, fetchedUsers, fetchedStats, fetchedChats, fetchedNotifs, fetchedMobile] = await Promise.all([
        fetchItems({ currentUserId: currentUser.id }),
        fetchUsers(),
        fetchStats(),
        fetchChats(currentUser.id),
        fetchNotifications(currentUser.id),
        fetchMobileInfo()
      ]);

      if (fetchedItems && fetchedItems.length > 0) setItems(fetchedItems);
      if (fetchedUsers && fetchedUsers.length > 0) {
        setAllUsers(fetchedUsers);
        // If a previously saved account exists in localStorage, maintain session
        const savedId = localStorage.getItem('laf_user_id');
        if (savedId && savedId !== currentUser.id) {
          const matched = fetchedUsers.find(u => u.id === savedId);
          if (matched) setCurrentUser(matched);
        }
      }
      if (fetchedStats) setStats(fetchedStats);
      if (fetchedChats) setChats(fetchedChats);
      if (fetchedNotifs) setNotifications(fetchedNotifs);
      if (fetchedMobile) setMobileInfo(fetchedMobile);
    } catch (err) {
      console.warn('Backend SQLite connecting or offline fallback:', err.message);
    }
  }, [currentUser.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Auth Handler: called when new account registered or user logs in
  const handleUserLoggedIn = (user) => {
    setCurrentUser(user);
    setAllUsers(prev => {
      const exists = prev.some(u => u.id === user.id);
      if (!exists) return [user, ...prev];
      return prev.map(u => u.id === user.id ? user : u);
    });
    localStorage.setItem('laf_user_id', user.id);
  };

  // Sync sound mute
  const toggleSound = () => {
    sound.muted = !soundMuted;
    setSoundMuted(!soundMuted);
  };

  // Like / Reachability Boost
  const handleLike = async (itemId) => {
    try {
      // Optimistic update
      setItems(prev =>
        prev.map(it => {
          if (it.id === itemId) {
            const isLiked = it.likedBy?.includes(currentUser.id);
            const newLikedBy = isLiked
              ? it.likedBy.filter(id => id !== currentUser.id)
              : [...(it.likedBy || []), currentUser.id];
            return {
              ...it,
              likes: (it.likes || 0) + (isLiked ? -1 : 1),
              likedBy: newLikedBy
            };
          }
          return it;
        })
      );

      const updated = await toggleItemLike(itemId, currentUser.id);
      setItems(prev => prev.map(it => it.id === itemId ? updated : it));
    } catch {
      // fallback
    }
  };

  // Save / Bookmark
  const handleSave = async (itemId) => {
    try {
      const res = await toggleItemSave(itemId, currentUser.id);
      setCurrentUser(prev => ({ ...prev, savedItemIds: res.savedItemIds }));
    } catch {
      // fallback
    }
  };

  // Add Comment
  const handleAddComment = async (itemId, comment) => {
    try {
      const updated = await addCommentToItem(itemId, currentUser.id, comment.text);
      setItems(prev => prev.map(it => it.id === itemId ? updated : it));
    } catch {
      // fallback
    }
  };

  // Create New Report (Lost or Found) - saved to SQLite
  const handleCreateReport = async (reportData) => {
    try {
      const payload = {
        type: reportData.type,
        title: reportData.title,
        category: reportData.category,
        description: reportData.description,
        location: reportData.location,
        date: reportData.date,
        time: reportData.time,
        photoUrl: reportData.photoUrl,
        authorId: currentUser.id,
        secretQuestion: reportData.secretQuestion,
        secretAnswer: reportData.secretAnswer
      };

      const created = await createReport(payload);
      setItems(prev => [created, ...prev]);

      // Refresh stats & profile
      loadData();
    } catch (err) {
      console.error('Failed to save to SQLite', err);
      // Local fallback
      setItems(prev => [reportData, ...prev]);
    }
  };

  // Submit Ownership Claim (VerificationRecord)
  const handleSubmitClaim = async (itemId, claimRecord) => {
    try {
      const payload = {
        claimantId: currentUser.id,
        proofDescription: claimRecord.proofDescription,
        secretAnswer: claimRecord.secretAnswer,
        proofPhoto: claimRecord.proofPhoto
      };

      const updated = await submitOwnershipClaim(itemId, payload);
      setItems(prev => prev.map(it => it.id === itemId ? updated : it));
      loadData();
    } catch (err) {
      console.error('Claim error:', err);
    }
  };

  // Approve Claim -> Confirms handover, releases contact, creates DM in SQLite
  const handleApproveClaim = async (itemId, claimId) => {
    try {
      const updated = await updateClaimStatus(claimId, 'approved', currentUser.id, 'Proof verified! Contact info released.');
      setItems(prev => prev.map(it => it.id === itemId ? updated : it));
      loadData();
    } catch (err) {
      console.error('Approve claim error:', err);
    }
  };

  // Reject Claim
  const handleRejectClaim = async (itemId, claimId) => {
    try {
      const updated = await updateClaimStatus(claimId, 'rejected', currentUser.id, 'Claim declined');
      setItems(prev => prev.map(it => it.id === itemId ? updated : it));
      loadData();
    } catch (err) {
      console.error('Reject claim error:', err);
    }
  };

  // Send Direct Message
  const handleSendMessage = async (chatId, messageObj) => {
    try {
      // Optimistic update
      setChats(prev =>
        prev.map(ch => {
          if (ch.id === chatId) {
            return {
              ...ch,
              lastMessage: messageObj.text,
              lastMessageTime: messageObj.time,
              messages: [...(ch.messages || []), messageObj]
            };
          }
          return ch;
        })
      );

      await sendChatMessage(chatId, currentUser.id, messageObj.text);
    } catch (err) {
      console.error('Send message error:', err);
    }
  };

  // Open Chat with User
  const handleOpenChatWith = (targetUser, item) => {
    const existing = chats.find(c =>
      c.participants?.includes(targetUser.id) && c.participants?.includes(currentUser.id)
    );

    if (existing) {
      setActiveChatId(existing.id);
    } else {
      const tempChat = {
        id: `chat-${Date.now()}`,
        participants: [currentUser.id, targetUser.id],
        otherUser: targetUser,
        itemId: item?.id || 'general',
        itemTag: item?.tagID || 'UKH-LAF',
        itemTitle: item?.title || 'Campus Item',
        lastMessage: 'Chat opened',
        lastMessageTime: 'Just now',
        unreadCount: 0,
        messages: [
          {
            id: `m-${Date.now()}`,
            senderId: currentUser.id,
            text: `Hi ${targetUser.name}! Contacting you regarding #${item?.tagID || 'item'}.`,
            time: 'Just now'
          }
        ]
      };
      setChats(prev => [tempChat, ...prev]);
      setActiveChatId(tempChat.id);
    }
    setShowDMs(true);
  };

  // Filter items by campus zone if selected
  const displayedItems = selectedZone === 'All'
    ? items
    : items.filter(it => it.location === selectedZone);

  const unreadNotifs = notifications.filter(n => !n.read).length;
  const unreadChats = chats.reduce((acc, c) => acc + (c.unreadCount || 0), 0);

  return (
    <PhoneFrame
      isPhoneMockup={isPhoneMockup}
      stats={stats}
      mobileInfo={mobileInfo}
      onOpenCustomerService={() => setShowCustomerService(true)}
      onOpenPhonePairing={() => setShowPhoneModal(true)}
    >
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        unreadNotifs={unreadNotifs}
        unreadChats={unreadChats}
        onOpenActivity={() => setActiveTab('activity')}
        onOpenDMs={() => setShowDMs(true)}
        soundMuted={soundMuted}
        onToggleSound={toggleSound}
        isPhoneMockup={isPhoneMockup}
        onToggleMockup={() => setIsPhoneMockup(!isPhoneMockup)}
        onOpenPhonePairing={() => setShowPhoneModal(true)}
        onOpenAuth={() => setShowAuthModal(true)}
      />

      {/* Main Tab Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar">
        {/* TAB 1: FEED (Campus Feed) */}
        {activeTab === 'feed' && (
          <div className="pb-24">
            {/* Campus Stories Carousel */}
            <StoriesBar
              onOpenStory={(story) => setActiveStory(story)}
              onCreatePost={() => setShowCreateModal(true)}
              currentUser={currentUser}
            />

            {/* Campus Live Zones Radar Bar */}
            <CampusRadarBar
              selectedZone={selectedZone}
              onSelectZone={(zoneId) => setSelectedZone(zoneId)}
              items={items}
            />

            {/* Zone Filter notice if active */}
            {selectedZone !== 'All' && (
              <div className="px-4 py-2 bg-cyan-950/40 border-b border-cyan-800/40 text-xs text-cyan-300 flex items-center justify-between">
                <span>Showing items in: <span className="font-bold text-white">{selectedZone}</span></span>
                <button
                  onClick={() => setSelectedZone('All')}
                  className="text-[11px] underline text-cyan-400 hover:text-white"
                >
                  Clear filter
                </button>
              </div>
            )}

            {/* Feed Cards */}
            <div className="divide-y divide-slate-800/80 sm:divide-y-0 sm:p-2 sm:space-y-4">
              {displayedItems.length === 0 ? (
                <div className="py-16 text-center text-slate-500 text-xs space-y-2">
                  <p className="font-semibold text-slate-300">No items reported in this campus zone yet</p>
                  <p>Check other buildings on the radar or report a new item.</p>
                </div>
              ) : (
                displayedItems.map((item) => (
                  <PostCard
                    key={item.id}
                    item={item}
                    currentUser={currentUser}
                    onLike={handleLike}
                    onSave={handleSave}
                    onOpenComments={(it) => setCommentsItem(it)}
                    onOpenShare={(it) => setShareItem(it)}
                    onOpenBarcode={(it) => setBarcodeItem(it)}
                    onOpenClaim={(it) => setClaimItem(it)}
                    onOpenReviewClaims={(it) => setReviewClaimsItem(it)}
                    onOpenChat={(user, it) => handleOpenChatWith(user, it)}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 2: EXPLORE (Radar & Search Grid) */}
        {activeTab === 'explore' && (
          <ExploreView
            items={items}
            onSelectItem={(_selectedItem) => {
              setActiveTab('feed');
            }}
          />
        )}

        {/* TAB 3: ACTIVITY (Alerts) */}
        {activeTab === 'activity' && (
          <ActivityView
            notifications={notifications}
            onOpenItem={(_itemId) => {
              setActiveTab('feed');
            }}
            onMarkAllRead={async () => {
              try {
                await markNotificationsAsRead(currentUser.id);
              } catch {
                // ignore
              }
              setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            }}
          />
        )}

        {/* TAB 4: PROFILE (Digital Passport) */}
        {activeTab === 'profile' && (
          <ProfileView
            currentUser={currentUser}
            allUsers={allUsers}
            items={items}
            onSwitchUser={(user) => {
              setCurrentUser(user);
              localStorage.setItem('laf_user_id', user.id);
            }}
            onSelectItem={(_item) => {
              setActiveTab('feed');
            }}
            onOpenCustomerService={() => setShowCustomerService(true)}
            onOpenAuth={() => setShowAuthModal(true)}
            onOpenPhonePairing={() => setShowPhoneModal(true)}
          />
        )}
      </main>

      {/* Floating Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'create') {
            setShowCreateModal(true);
          } else {
            setActiveTab(tab);
          }
        }}
        unreadNotifs={unreadNotifs}
        currentUser={currentUser}
      />

      {/* MODALS */}

      {/* Create New Lost/Found Post Modal */}
      {showCreateModal && (
        <CreatePostModal
          currentUser={currentUser}
          onClose={() => setShowCreateModal(false)}
          onCreateReport={handleCreateReport}
        />
      )}

      {/* Campus Story Fullscreen Viewer */}
      {activeStory && (
        <StoryModal
          story={activeStory}
          onClose={() => setActiveStory(null)}
          onSelectPostByTag={(_tagID) => {
            setActiveStory(null);
            setActiveTab('explore');
          }}
        />
      )}

      {/* Comments Drawer */}
      {commentsItem && (
        <CommentsModal
          item={commentsItem}
          currentUser={currentUser}
          onClose={() => setCommentsItem(null)}
          onAddComment={handleAddComment}
        />
      )}

      {/* Share Sheet */}
      {shareItem && (
        <ShareModal
          item={shareItem}
          currentUser={currentUser}
          onClose={() => setShareItem(null)}
          onOpenBarcode={(it) => setBarcodeItem(it)}
        />
      )}

      {/* Barcode & Physical Tag ID Modal */}
      {barcodeItem && (
        <BarcodeModal
          item={barcodeItem}
          onClose={() => setBarcodeItem(null)}
        />
      )}

      {/* Claim / Ownership Proof Modal */}
      {claimItem && (
        <ClaimModal
          item={claimItem}
          currentUser={currentUser}
          onClose={() => setClaimItem(null)}
          onSubmitClaim={handleSubmitClaim}
        />
      )}

      {/* Review Claims Modal (Finder / Security) */}
      {reviewClaimsItem && (
        <ReviewClaimsModal
          item={reviewClaimsItem}
          _currentUser={currentUser}
          onClose={() => setReviewClaimsItem(null)}
          onApproveClaim={handleApproveClaim}
          onRejectClaim={handleRejectClaim}
          onOpenChat={(user, it) => handleOpenChatWith(user, it)}
        />
      )}

      {/* Direct Messages Drawer */}
      {showDMs && (
        <DirectMessagesModal
          currentUser={currentUser}
          chats={chats}
          activeChatId={activeChatId}
          onClose={() => setShowDMs(false)}
          onSendMessage={handleSendMessage}
          onSelectChat={(chat) => setActiveChatId(chat.id)}
        />
      )}

      {/* Customer Service & Security Modal */}
      {showCustomerService && (
        <CustomerServiceModal
          currentUser={currentUser}
          onClose={() => setShowCustomerService(false)}
        />
      )}

      {/* Account Creation & SQLite Authentication Modal */}
      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onUserLoggedIn={handleUserLoggedIn}
          allUsers={allUsers}
          currentUser={currentUser}
        />
      )}

      {/* Mobile Pairing & Phone Launch Modal */}
      {showPhoneModal && (
        <OpenOnPhoneModal
          isOpen={showPhoneModal}
          onClose={() => setShowPhoneModal(false)}
          mobileInfo={mobileInfo}
        />
      )}
    </PhoneFrame>
  );
}
