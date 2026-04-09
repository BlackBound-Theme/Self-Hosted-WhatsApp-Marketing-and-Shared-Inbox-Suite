(function() {
    let conversations = [
        {
            id: 1,
            name: "Enterprise Solutions",
            phone: "+1 (555) 019-2831",
            avatar: "ES",
            lastMessage: "Is this integrating correctly with Meta?",
            time: "10:42 AM",
            unread: 2,
            history: [
                { id: 101, dir: 'received', text: 'Hi! I am interested in the WhatsApp Management Suite.', time: '10:40 AM' },
                { id: 102, dir: 'sent', text: 'Hello! Yes, it is a fully functioning self-hosted suite pushing to Meta Cloud API.', time: '10:41 AM' },
                { id: 103, dir: 'received', text: 'Is this integrating correctly with Meta?', time: '10:42 AM' }
            ]
        },
        {
            id: 2,
            name: "Sarah Jenkins",
            phone: "+44 7700 900077",
            avatar: "SJ",
            lastMessage: "Can we dispatch mass campaigns?",
            time: "Yesterday",
            unread: 1,
            history: [
                { id: 201, dir: 'received', text: 'Can we dispatch mass campaigns using the Job queue processor you built?', time: 'Yesterday 3:15 PM' },
                { id: 202, dir: 'sent', text: 'Absolutely! The robust jobs queue throttles broadcasts continuously.', time: 'Yesterday 3:20 PM' }
            ]
        },
        {
            id: 3,
            name: "Michael Chen",
            phone: "+65 8000 9111",
            avatar: "MC",
            lastMessage: "Thank you for the update.",
            time: "Tuesday",
            unread: 0,
            history: [
                { id: 301, dir: 'sent', text: 'Your order #9921 has been shipped via tracking.', time: 'Tuesday 9:00 AM' },
                { id: 302, dir: 'received', text: 'Thank you for the update.', time: 'Tuesday 9:45 AM' }
            ]
        }
    ];

    let activeConversationId = 1;
    let searchQuery = "";

    // View Navigation Logic
    window.navigate = function(viewId) {
        document.querySelectorAll('.sidebar-item').forEach(el => {
            el.classList.remove('active', 'text-white');
            el.classList.add('text-gray-400');
        });
        
        const activeNav = document.getElementById('nav-' + viewId);
        if (activeNav) {
            activeNav.classList.add('active', 'text-white');
            activeNav.classList.remove('text-gray-400');
        }

        document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active-view'));
        const activeView = document.getElementById('view-' + viewId);
        if (activeView) {
            activeView.classList.add('active-view');
        }

        if (window.innerWidth < 768) {
            const sidebar = document.getElementById('sidebar');
            const overlay = document.getElementById('mobile-overlay');
            if(sidebar) sidebar.classList.add('-translate-x-full');
            if(overlay) overlay.classList.add('hidden');
        }
    };

    function renderConversationList() {
        const convListEl = document.getElementById('conversation-list');
        if (!convListEl) return;

        convListEl.innerHTML = '';
        let totalUnreadBadge = 0;

        // Apply Search Filter constraints
        const filteredConversations = conversations.filter(c => 
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            c.phone.includes(searchQuery) ||
            c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
        );

        if(filteredConversations.length === 0) {
            convListEl.insertAdjacentHTML('beforeend', `<div class="p-4 text-center text-gray-500 text-xs">No conversations match your search.</div>`);
        }

        filteredConversations.forEach(c => {
            totalUnreadBadge += c.unread;
            const isActive = c.id === activeConversationId;
            const bgClass = isActive ? 'bg-white/5 border-l-2 border-brand' : 'hover:bg-white/[0.02] border-l-2 border-transparent';
            const unreadBadge = c.unread > 0 ? `<div class="min-w-[20px] h-[20px] rounded-full bg-brand flex items-center justify-center text-[10px] text-black font-bold ml-auto shadow-[0_0_10px_rgba(37,211,102,0.5)] px-1">${c.unread}</div>` : '';
            
            const html = `
                <div class="px-4 py-3 cursor-pointer transition-colors ${bgClass} border-b border-white/5 flex gap-3" onclick="window.switchChat(${c.id})">
                    <div class="w-11 h-11 rounded-full bg-gradient-to-tr from-brand/20 to-white/10 flex items-center justify-center text-white shrink-0 font-medium">
                        ${c.avatar}
                    </div>
                    <div class="flex-1 min-w-0 flex flex-col justify-center">
                        <div class="flex justify-between items-center mb-0.5">
                            <h4 class="font-medium text-white truncate text-[14px]">${c.name}</h4>
                            <span class="text-[11px] text-gray-500 whitespace-nowrap ml-2">${c.time}</span>
                        </div>
                        <div class="text-[13px] text-gray-400 truncate flex items-center gap-1">
                            ${c.unread === 0 && c.history[c.history.length-1]?.dir === 'sent' ? '<svg class="w-3 h-3 text-brand" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>' : ''}
                            ${c.lastMessage}
                        </div>
                    </div>
                    ${unreadBadge ? `<div class="flex items-center ml-1">${unreadBadge}</div>` : ''}
                </div>
            `;
            convListEl.insertAdjacentHTML('beforeend', html);
        });

        const totalUnreadDoc = document.getElementById('total-unread');
        if (totalUnreadDoc) {
            totalUnreadDoc.innerText = totalUnreadBadge;
            totalUnreadDoc.style.display = totalUnreadBadge > 0 ? 'inline-flex' : 'none';
        }
    }

    function renderActiveChat() {
        const chatHeaderEl = document.getElementById('active-chat-header');
        const chatMessagesEl = document.getElementById('chat-messages');

        if (!chatHeaderEl || !chatMessagesEl) return;

        const active = conversations.find(c => c.id === activeConversationId);
        if (!active) {
            chatHeaderEl.innerHTML = `<span class="text-gray-500">Pick a chat to start messaging</span>`;
            chatMessagesEl.innerHTML = '';
            return;
        }

        chatHeaderEl.innerHTML = `
            <div class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white font-medium shrink-0 shadow-inner">
                ${active.avatar}
            </div>
            <div class="flex flex-col">
                <h3 class="font-semibold text-white text-[15px] flex items-center gap-2">${active.name} <span class="w-2 h-2 rounded-full bg-brand shadow-[0_0_8px_#25D366] animate-pulse"></span></h3>
                <p class="text-[12px] text-brand opacity-80">Via Meta Cloud API • ${active.phone}</p>
            </div>
        `;

        chatMessagesEl.innerHTML = '';
        active.history.forEach(msg => {
            const isSent = msg.dir === 'sent';
            const wrapperClass = isSent ? 'justify-end' : 'justify-start';
            const bubbleClass = isSent ? 'chat-bubble--sent' : 'chat-bubble--received text-gray-200';

            // ABSOLUTE TIMESTAMP METHOD: Guarantees perfect string shrink wrap without flex/float quirks
            const html = `
                <div class="flex ${wrapperClass} w-full mt-1.5 mb-1 cursor-default">
                    <div class="${bubbleClass} max-w-[85%] md:max-w-[400px] min-w-[120px] inline-block relative px-3 pt-2 pb-[18px] text-[14px] shadow-sm leading-snug break-words rounded-[12px] ${isSent ? 'rounded-tr-none' : 'rounded-tl-none'}">
                        ${msg.text}
                        <div class="absolute bottom-1 right-2 text-[10px] ${isSent ? 'text-[#4ade80] opacity-80' : 'text-gray-500'} flex items-center gap-1 whitespace-nowrap">
                            ${msg.time}
                            ${isSent ? '<svg class="w-[14px] h-[14px]" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>' : ''}
                        </div>
                    </div>
                </div>
            `;
            chatMessagesEl.insertAdjacentHTML('beforeend', html);
        });

        setTimeout(() => {
            chatMessagesEl.scrollTo({ top: chatMessagesEl.scrollHeight, behavior: 'instant' });
        }, 10);

        handleMobileLayout(true);
    }

    function renderInterface() {
        renderConversationList();
        renderActiveChat();
    }

    function handleMobileLayout(chatOpened) {
        if(window.innerWidth < 768) {
            const convCont = document.getElementById('conversation-container');
            const chatCont = document.getElementById('chat-container');
            if (!convCont || !chatCont) return;

            if(chatOpened && activeConversationId) {
                convCont.classList.add('hidden');
                chatCont.classList.remove('hidden');
                chatCont.classList.add('flex');
            } else {
                convCont.classList.remove('hidden');
                chatCont.classList.add('hidden');
                chatCont.classList.remove('flex');
            }
        }
    }

    window.switchChat = (id) => {
        const active = conversations.find(c => c.id === id);
        if (active) active.unread = 0;
        activeConversationId = id;
        renderInterface();
    };

    window.switchSettingsTab = function(tabId) {
        // Reset Tabs
        document.querySelectorAll('.settings-tab').forEach(el => {
            el.classList.remove('active-tab', 'bg-white/10', 'text-white');
            el.classList.add('text-gray-500', 'hover:bg-white/[0.02]');
        });
        // Set Active Tab
        const activeTab = document.getElementById('tab-' + tabId);
        if (activeTab) {
            activeTab.classList.remove('text-gray-500', 'hover:bg-white/[0.02]');
            activeTab.classList.add('active-tab', 'bg-white/10', 'text-white');
        }

        // Hide Panels
        document.querySelectorAll('.settings-panel').forEach(el => {
            el.classList.remove('block');
            el.classList.add('hidden');
        });
        // Show Active Panel
        const activePanel = document.getElementById('panel-' + tabId);
        if (activePanel) {
            activePanel.classList.remove('hidden');
            activePanel.classList.add('block');
        }
    };

    function setupActions() {
        const form = document.getElementById('chat-form');
        const input = document.getElementById('message-input');
        const backBtn = document.getElementById('back-btn');
        const searchInput = document.getElementById('inbox-search');
        
        // Search Engine hook (stops chat blinking)
        if(searchInput) {
            searchInput.addEventListener('input', (e) => {
                searchQuery = e.target.value.trim();
                renderConversationList(); // Only rebuild the left column!
            });
        }

        if (backBtn) {
            backBtn.addEventListener('click', () => { 
                activeConversationId = null;
                handleMobileLayout(false); 
                renderInterface();
            });
        }
        
        const mobileBtn = document.getElementById('mobile-menu-btn');
        const overlay = document.getElementById('mobile-overlay');
        const sidebar = document.getElementById('sidebar');

        if (mobileBtn && sidebar && overlay) {
            const toggleSidebar = () => {
                sidebar.classList.toggle('-translate-x-full');
                overlay.classList.toggle('hidden');
            };
            mobileBtn.addEventListener('click', toggleSidebar);
            overlay.addEventListener('click', toggleSidebar);
        }

        window.addEventListener('resize', () => {
            handleMobileLayout(activeConversationId !== null);
            if(window.innerWidth >= 768) {
                 if(sidebar) sidebar.classList.add('-translate-x-full');
                 if(overlay) overlay.classList.add('hidden');
            }
        });

        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const text = input.value.trim();
                if (!text || !activeConversationId) return;

                const active = conversations.find(c => c.id === activeConversationId);
                const currentTime = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

                // Instantly append user's message
                active.history.push({
                    id: Date.now(),
                    dir: 'sent',
                    text: text,
                    time: currentTime
                });
                active.lastMessage = text;
                active.time = currentTime;
                input.value = '';

                renderInterface();

                // Auto-reply Bot logic
                setTimeout(() => {
                    let botReply = '';
                    if (text.toLowerCase().includes('hi') || text.toLowerCase().includes('hello')) {
                        botReply = 'Agent Bot: Hello! How can I assist you with WhatsApp Management today?';
                    } else if(text.toLowerCase().includes('help')) {
                        botReply = 'Agent Bot: Support tickets can be generated by typing #ticket. Otherwise, our agents will respond shortly.';
                    } else {
                        botReply = 'Agent Bot: Received via Webhook payload securely.';
                    }

                    active.history.push({
                        id: Date.now() + 1,
                        dir: 'received',
                        text: botReply,
                        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
                    });
                    active.lastMessage = botReply.substring(0, 30) + '...';
                    
                    if (activeConversationId !== active.id) {
                        active.unread++;
                    }
                    renderInterface();
                }, 1500); // 1.5 seconds simulated latency
            });
        }
        
        // Settings Mock Save Button Feedback
        const saveBtns = document.querySelectorAll('.save-settings-btn');
        saveBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const originalText = this.innerText;
                this.innerText = 'Saved Successfully!';
                this.classList.add('opacity-80');
                setTimeout(() => {
                    this.innerText = originalText;
                    this.classList.remove('opacity-80');
                }, 2000);
            });
        });
    }

    window.addEventListener('load', () => {
        renderInterface();
        setupActions();
    });
})();
