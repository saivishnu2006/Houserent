import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from './Toast';

const ChatWindow = ({ defaultChatInfo }) => {
  const { user, token } = useAuth();
  const { addToast } = useToast();

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);
  const pollingRef = useRef(null);

  // Fetch all conversation groups
  const fetchConversations = async (selectKey = null) => {
    try {
      if (conversations.length === 0) setConversationsLoading(true);
      const res = await axios.get('http://localhost:8000/api/user/messages/conversations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setConversations(res.data);

      // If we have an active conversation selected, refresh it in the list
      if (activeConversation) {
        const updatedActive = res.data.find(c => c.conversationKey === activeConversation.conversationKey);
        if (updatedActive) {
          setActiveConversation(updatedActive);
        }
      }

      // If a selectKey is specified, select that one immediately
      if (selectKey) {
        const match = res.data.find(c => c.conversationKey === selectKey);
        if (match) setActiveConversation(match);
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setConversationsLoading(false);
    }
  };

  // Fetch chat history for selected conversation
  const fetchMessages = async (otherUserId, propertyId, silent = false) => {
    if (!token) return;
    try {
      if (!silent) setMessagesLoading(true);
      const res = await axios.get(`http://localhost:8000/api/user/messages/chat/${otherUserId}/${propertyId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(res.data);
    } catch (err) {
      console.error('Error fetching chat messages:', err);
    } finally {
      if (!silent) setMessagesLoading(false);
    }
  };

  // Setup conversations on mount or token change
  useEffect(() => {
    if (token) {
      // Check if we need to initialize a default chat passed as props (e.g. from Get Info -> Chat)
      if (defaultChatInfo && defaultChatInfo.ownerId && defaultChatInfo.property) {
        const initDefaultChat = async () => {
          try {
            // First send a small automatic introduction message to establish conversation
            await axios.post('http://localhost:8000/api/user/messages', {
              ReceiverUserID: defaultChatInfo.ownerId,
              PropertyID: defaultChatInfo.property.PropertyID,
              MessageText: `Hi, I am interested in renting your property: "${defaultChatInfo.property.Title}".`
            }, {
              headers: { Authorization: `Bearer ${token}` }
            });
            
            const conversationKey = `${defaultChatInfo.ownerId}_${defaultChatInfo.property.PropertyID}`;
            await fetchConversations(conversationKey);
          } catch (err) {
            console.error('Error initializing default chat:', err);
            fetchConversations();
          }
        };
        initDefaultChat();
      } else {
        fetchConversations();
      }
    }

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [token, defaultChatInfo]);

  // Set up polling when active conversation changes
  useEffect(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }

    if (activeConversation) {
      fetchMessages(activeConversation.otherUser.UserID, activeConversation.property.PropertyID);
      
      // Start background polling every 5s
      pollingRef.current = setInterval(() => {
        fetchMessages(activeConversation.otherUser.UserID, activeConversation.property.PropertyID, true);
      }, 5000);
    } else {
      setMessages([]);
    }

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [activeConversation]);

  // Scroll to bottom when message log changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim() || !activeConversation) return;

    try {
      setSending(true);
      const receiverId = activeConversation.otherUser.UserID;
      const propertyId = activeConversation.property.PropertyID;
      const text = newMessageText.trim();
      setNewMessageText('');

      const res = await axios.post('http://localhost:8000/api/user/messages', {
        ReceiverUserID: receiverId,
        PropertyID: propertyId,
        MessageText: text
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Optimistically append message
      setMessages(prev => [...prev, res.data.chatMessage]);
      fetchConversations(); // Update side drawer preview
    } catch (err) {
      console.error('Error sending message:', err);
      addToast('Failed to send message.', 'error');
    } finally {
      setSending(false);
    }
  };

  const formatTime = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (err) {
      return '';
    }
  };

  return (
    <div className="glass-card" style={{ 
      display: 'grid', 
      gridTemplateColumns: '320px 1fr', 
      height: '620px', 
      overflow: 'hidden', 
      background: 'rgba(15, 23, 42, 0.45)',
      border: '1px solid rgba(255,255,255,0.06)'
    }}>
      
      {/* LEFT SIDEBAR: Conversations list */}
      <div style={{ borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.1)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700' }}>Direct Chats</h3>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Conversations with landlords/renters</span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {conversationsLoading ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Loading inbox...
            </div>
          ) : conversations.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              💬 No active chats yet.<br />
              <span style={{ fontSize: '0.75rem', display: 'block', marginTop: '6px' }}>
                Open any property from directory and click "Chat with Owner" to start a conversation.
              </span>
            </div>
          ) : (
            conversations.map(conv => {
              const isSelected = activeConversation?.conversationKey === conv.conversationKey;
              return (
                <div 
                  key={conv.conversationKey}
                  onClick={() => setActiveConversation(conv)}
                  style={{
                    padding: '14px 16px',
                    borderBottom: '1px solid var(--border-color)',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(99, 102, 241, 0.12)' : 'none',
                    borderLeft: isSelected ? '4px solid var(--primary)' : '4px solid transparent',
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'center',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <img 
                    src={conv.otherUser.ProfileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'} 
                    alt={conv.otherUser.Name}
                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-color)' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', margin: 0 }}>
                        {conv.otherUser.Name}
                      </h4>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                        {formatTime(conv.timestamp)}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: '500', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>
                      🏡 {conv.property.Title}
                    </span>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', margin: '2px 0 0' }}>
                      {conv.lastMessage}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT SIDE: Active Chat panel */}
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'rgba(9, 13, 22, 0.2)' }}>
        {activeConversation ? (
          <>
            {/* Header info */}
            <div style={{ padding: '12px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img 
                  src={activeConversation.otherUser.ProfileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'} 
                  alt={activeConversation.otherUser.Name}
                  style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#fff', margin: 0 }}>{activeConversation.otherUser.Name}</h4>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    Phone: {activeConversation.otherUser.Phone} | Role: {activeConversation.otherUser.UserType}
                  </span>
                </div>
              </div>

              {/* Property summary anchor */}
              <div style={{ textAlign: 'right', background: 'rgba(255,255,255,0.02)', padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', maxWidth: '240px' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Listing Subject</span>
                <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 600, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>
                  {activeConversation.property.Title}
                </span>
              </div>
            </div>

            {/* Message logs */}
            <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {messagesLoading ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '20px' }}>
                  Loading chat logs...
                </div>
              ) : (
                messages.map(msg => {
                  const isMe = msg.SenderUserID === user.UserID;
                  return (
                    <div 
                      key={msg.MessageID}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignSelf: isMe ? 'flex-end' : 'flex-start',
                        maxWidth: '70%'
                      }}
                    >
                      <div style={{
                        background: isMe ? 'var(--primary-gradient)' : 'rgba(30,41,59,0.8)',
                        color: '#fff',
                        padding: '10px 16px',
                        borderRadius: '16px',
                        borderBottomRightRadius: isMe ? '2px' : '16px',
                        borderBottomLeftRadius: isMe ? '16px' : '2px',
                        border: isMe ? 'none' : '1px solid var(--border-color)',
                        boxShadow: 'var(--shadow-sm)'
                      }}>
                        <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.4, wordBreak: 'break-word' }}>
                          {msg.MessageText}
                        </p>
                      </div>
                      <span style={{ 
                        fontSize: '0.65rem', 
                        color: 'var(--text-muted)', 
                        marginTop: '4px',
                        alignSelf: isMe ? 'flex-end' : 'flex-start' 
                      }}>
                        {formatTime(msg.Timestamp)}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input bar */}
            <form onSubmit={handleSendMessage} style={{ padding: '16px 24px', borderTop: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.1)', display: 'flex', gap: '12px', alignItems: 'center' }}>
              <input 
                type="text"
                placeholder="Type your message here..."
                className="premium-input"
                style={{ flex: 1, height: '44px' }}
                value={newMessageText}
                onChange={(e) => setNewMessageText(e.target.value)}
                required
              />
              <button 
                type="submit" 
                disabled={sending} 
                className="premium-btn"
                style={{ height: '44px', padding: '0 20px' }}
              >
                Send ➔
              </button>
            </form>
          </>
        ) : (
          <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', padding: '40px' }}>
            <span style={{ fontSize: '3rem' }}>💬</span>
            <h3 style={{ fontSize: '1.2rem', color: '#fff', marginTop: '12px' }}>Your Messenger Workspace</h3>
            <p style={{ fontSize: '0.85rem', textAlign: 'center', maxWidth: '340px', marginTop: '6px' }}>
              Select a conversation from the left drawer or contact a property owner in the catalog directory to begin in-app negotiations.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};

export default ChatWindow;
