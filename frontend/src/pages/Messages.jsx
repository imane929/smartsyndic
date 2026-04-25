import React, { useState, useEffect, useRef } from 'react';
import { messageService } from '../services/api';
import Swal from 'sweetalert2';

function Messages() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const mockConversations = [
    { id: 1, name: 'Ahmed Bensaid', avatar: 'AB', lastMessage: 'Je vous informe que...', time: '10:30', unread: 2, online: true },
    { id: 2, name: 'Fatima Zahra', avatar: 'FZ', lastMessage: 'Merci pour votre aide', time: '09:15', unread: 0, online: false },
    { id: 3, name: 'Youssef Amrani', avatar: 'YA', lastMessage: 'Quand est-ce possible?', time: 'Hier', unread: 1, online: true },
    { id: 4, name: 'Syndic Office', avatar: 'SO', lastMessage: 'Avis: AGM postponee', time: 'Hier', unread: 0, online: false },
    { id: 5, name: 'Sara El Amrani', avatar: 'SE', lastMessage: 'Piece jointe', time: 'Hier', unread: 0, online: false },
  ];

  const mockMessages = {
    1: [
      { id: 1, sender: 'Ahmed Bensaid', text: 'Bonjour, j\'ai une question concernant les charges de ce mois.', time: '10:25', isMe: false },
      { id: 2, sender: 'Me', text: 'Bonjour Ahmed, je vous ecoute.?', time: '10:28', isMe: true },
      { id: 3, sender: 'Ahmed Bensaid', text: 'Je souhaiterais saber si le paiement par virement est toujours accepte?', time: '10:30', isMe: false },
    ],
    2: [
      { id: 1, sender: 'Fatima Zahra', text: 'Merci pour votre rapidite concernant ma reclamation.', time: '09:10', isMe: false },
      { id: 2, sender: 'Me', text: 'De rien Fatima, nous faire notre maximum pour resoudre les problemes.', time: '09:15', isMe: true },
    ],
    3: [
      { id: 1, sender: 'Youssef Amrani', text: 'Bonjour, je souhaiterais organiser une reunion.', time: 'Hier', isMe: false },
      { id: 2, sender: 'Me', text: 'Bien sur, quel theme souhaitez-vous aborder?', time: 'Hier', isMe: true },
      { id: 3, sender: 'Youssef Amrani', text: 'Quand est-ce possible de se rencontrer?', time: 'Hier', isMe: false },
    ],
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const data = await messageService.getConversations();
      if (data && data.conversations) {
        setConversations(data.conversations);
      } else {
        setConversations(mockConversations);
      }
    } catch (error) {
      setConversations(mockConversations);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      const data = await messageService.getMessages(conversationId);
      if (data && data.messages) {
        setMessages(data.messages);
      } else {
        setMessages(mockMessages[conversationId] || []);
      }
    } catch (error) {
      setMessages(mockMessages[conversationId] || []);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      await messageService.send(selectedConversation.id, { text: newMessage });
      setMessages([...messages, { id: Date.now(), sender: 'Me', text: newMessage, time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), isMe: true }]);
      setNewMessage('');
    } catch (error) {
      setMessages([...messages, { id: Date.now(), sender: 'Me', text: newMessage, time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), isMe: true }]);
      setNewMessage('');
    }
  };

  const formatTime = (time) => {
    if (!time) return '';
    const today = new Date().toDateString();
    const msgDate = new Date(time).toDateString();
    if (today === msgDate) return new Date(time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    return time;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Messages</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Communications avec les residents</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border dark:border-slate-700 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 h-[600px]">
          <div className="md:col-span-1 border-r border-slate-200 dark:border-slate-700 overflow-y-auto">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700">
              <input type="text" placeholder="Rechercher..." className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 rounded-lg border dark:border-slate-600 text-slate-900 dark:text-white" />
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv)}
                  className={`p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition ${selectedConversation?.id === conv.id ? 'bg-emerald-50 dark:bg-emerald-900/30 border-l-4 border-emerald-500' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                      {conv.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <p className="font-medium truncate text-slate-800 dark:text-white">{conv.name}</p>
                        <span className="text-xs text-slate-400 dark:text-slate-500">{conv.time}</span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{conv.lastMessage}</p>
                    </div>
                    {conv.unread > 0 && (
                      <span className="bg-emerald-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                        {conv.unread}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 flex flex-col">
            {selectedConversation ? (
              <>
                <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                    {selectedConversation.avatar}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800 dark:text-white">{selectedConversation.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{selectedConversation.online ? 'En ligne' : 'Hors ligne'}</p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] p-3 rounded-lg ${
                        msg.isMe ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white'
                      }`}>
                        <p>{msg.text}</p>
                        <p className={`text-xs ${msg.isMe ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-500'} mt-1`}>
                          {msg.time}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-700">
                  <div className="flex gap-2">
                    <button type="button" className="p-2 text-slate-400 hover:text-slate-600 dark:text-slate-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                    </button>
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Tapez votre message..."
                      className="flex-1 px-4 py-2 border rounded-lg bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white"
                    />
                    <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
                      Envoyer
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 dark:text-slate-500">
                <div className="text-center">
                  <span className="material-symbols-outlined text-6xl mb-2">chat</span>
                  <p>Sélectionnez une conversation</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Messages;