/* ============================================
   BOX BITE - Chat Functionality
   ============================================ */

let currentConversationId = null;
let allConversations = [];
let currentCustomerName = '';
let currentConversationAvatar = null;

// Toast helper
function showToast(message, type = 'info', timeout = 3000) {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const t = document.createElement('div');
    t.className = 'toast ' + (type || 'info');
    t.textContent = message;
    container.appendChild(t);

    setTimeout(() => {
        t.style.opacity = '0';
        setTimeout(() => t.remove(), 300);
    }, timeout);
}

document.addEventListener('DOMContentLoaded', async () => {
    // Get customer name (could be from localStorage or user input)
    currentCustomerName = localStorage.getItem('customerName') || 'Customer ' + Math.floor(Math.random() * 1000);
    localStorage.setItem('customerName', currentCustomerName);

    const urlParams = new URLSearchParams(window.location.search);
    const autoProvider = urlParams.get('provider');

    setupEventListeners();
    await loadConversations();

    if (autoProvider) {
        autoOpenConversation(autoProvider);
    }
});

// Setup event listeners
function setupEventListeners() {
    const sendBtn = document.getElementById('sendBtn');
    const messageInput = document.getElementById('messageInput');

    sendBtn.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

// Load conversations from backend or localStorage
async function loadConversations() {
    try {
        const response = await fetch('/api/chat/conversations');
        if (!response.ok) throw new Error('Backend not available');
        const conversations = await response.json();
        allConversations = conversations;
        displayConversations(conversations);
    } catch (error) {
        console.warn('Working offline - using local storage for conversations');
        const localData = localStorage.getItem('localConversations');
        allConversations = localData ? JSON.parse(localData) : [];
        displayConversations(allConversations);
    }
}

// Display conversations in sidebar
function displayConversations(conversations) {
    const convosContainer = document.getElementById('chatConvos');
    convosContainer.innerHTML = '';

    if (conversations.length === 0) {
        const newBtn = document.createElement('button');
        newBtn.className = 'btn btn-primary';
        newBtn.style.margin = 'var(--spacing-lg)';
        newBtn.textContent = '+ New Conversation';
        newBtn.onclick = createNewConversation;
        convosContainer.appendChild(newBtn);
        return;
    }

    conversations.forEach(convo => {
        const convoEl = document.createElement('div');
        convoEl.className = 'chat-convo' + (convo.id === currentConversationId ? ' active' : '');
        convoEl.onclick = () => selectConversation(convo.id);

        const name = convo.providerName || 'Food Provider #' + convo.id.slice(0, 5);
        const lastMsg = convo.messages[convo.messages.length - 1];
        const preview = lastMsg ? lastMsg.text.substring(0, 30) + (lastMsg.text.length > 30 ? '...' : '') : 'No messages yet';

        const avatarSrc = convo.providerAvatar || 'images/avatars/kavitha.svg';

        convoEl.innerHTML = `
            <div style="display:flex; align-items:center;">
                <img src="${avatarSrc}" alt="${name}" class="convo-avatar">
                <div style="flex:1;">
                    <div class="chat-convo-name">${name}</div>
                    <div class="chat-convo-preview">${preview}</div>
                </div>
            </div>
            <div style="font-size: 0.75rem; margin-top: 5px; opacity: 0.6;">${formatTime(convo.updatedAt)}</div>
        `;
        convosContainer.appendChild(convoEl);
    });

    // Add new conversation button
    const newBtn = document.createElement('button');
    newBtn.className = 'btn btn-primary';
    newBtn.style.margin = 'var(--spacing-md)';
    newBtn.textContent = '+ New Conversation';
    newBtn.onclick = createNewConversation;
    convosContainer.appendChild(newBtn);

    // Wire the generate members button (if present)
    const genBtn = document.getElementById('generateMembersBtn');
    if (genBtn) {
        genBtn.onclick = async () => {
            genBtn.disabled = true;
            try {
                const resp = await fetch('/api/chat/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ count: 10 }) });
                if (resp.ok) {
                    await loadConversations();
                } else {
                    console.error('Failed to generate members');
                }
            } catch (e) {
                console.error(e);
            }
            genBtn.disabled = false;
        };
    }
}

// Select a conversation
async function selectConversation(conversationId) {
    currentConversationId = conversationId;

    try {
        const response = await fetch(`/api/chat/conversations/${conversationId}`);
        if (!response.ok) throw new Error('Backend not available');
        const conversation = await response.json();
        openConversationUI(conversation);
    } catch (error) {
        // Fallback to local storage
        const conversation = allConversations.find(c => c.id === conversationId);
        if (conversation) {
            openConversationUI(conversation);
        }
    }
}

function openConversationUI(conversation) {
    const providerNameEl = document.getElementById('chatProviderName');
    const providerAvatarEl = document.getElementById('chatAvatar');
    
    providerNameEl.textContent = conversation.providerName || 'Conversation';
    
    currentConversationAvatar = conversation.providerAvatar || null;

    // Check if avatar url needs fallback
    if (!currentConversationAvatar && conversation.providerName) {
        currentConversationAvatar = `images/avatars/${conversation.providerName.toLowerCase().replace(/\s+/g, '')}.svg`;
    }

    if (currentConversationAvatar) {
        providerAvatarEl.innerHTML = `<img src="${currentConversationAvatar}" class="small-avatar-img" alt="avatar" onerror="this.onerror=null; this.parentNode.innerHTML='<div class=\\'small-avatar\\'>${(conversation.providerName || 'P').substring(0, 2).toUpperCase()}</div>';">`;
    } else {
        providerAvatarEl.textContent = (conversation.providerName || '').split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase() || 'PB';
    }

    displayMessages(conversation.messages || []);
    updateConversationUI();
}

// Create new conversation
async function createNewConversation(providerNameArg) {
    const providerName = providerNameArg || prompt('Enter provider name (e.g., "Rajesh Kumar"):');
    if (!providerName) return null;

    try {
        const response = await fetch('/api/chat/conversations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                customerName: currentCustomerName,
                providerName: providerName
            })
        });
        if (!response.ok) throw new Error('Backend not available');

        const conversation = await response.json();
        currentConversationId = conversation.id;
        await loadConversations();
        selectConversation(conversation.id);
        return conversation;
    } catch (error) {
        // Fallback to local
        const newConvo = {
            id: 'mock_' + Date.now(),
            providerName: providerName,
            providerAvatar: `images/avatars/${providerName.toLowerCase().replace(/\s+/g, '')}.svg`,
            messages: [],
            updatedAt: Date.now()
        };
        allConversations.push(newConvo);
        localStorage.setItem('localConversations', JSON.stringify(allConversations));

        displayConversations(allConversations);
        selectConversation(newConvo.id);
        return newConvo;
    }
}

// Display messages in chat area
function displayMessages(messages) {
    const messagesContainer = document.getElementById('chatMessages');
    messagesContainer.innerHTML = '';

    if (!messages || messages.length === 0) {
        messagesContainer.innerHTML = `
            <div class="empty-chat">
                <i class="fas fa-comments"></i>
                <p>No messages yet. Start the conversation!</p>
            </div>
        `;
        return;
    }

    messages.forEach(msg => {
        const el = renderMessageElement(msg);
        messagesContainer.appendChild(el);
    });

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Render a single message element in WhatsApp-like style
function renderMessageElement(msg) {
    const wrapper = document.createElement('div');
    wrapper.className = 'message ' + (msg.sender || 'provider');

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = escapeHtml(msg.text);

    const meta = document.createElement('div');
    meta.className = 'meta-row';
    const time = document.createElement('div');
    time.className = 'time';
    time.textContent = formatTime(msg.timestamp || Date.now());
    meta.appendChild(time);

    if ((msg.sender || 'provider') === 'customer') {
        const status = document.createElement('div');
        status.className = 'msg-status';
        if (msg.status === 'sending') status.innerHTML = '<i class="fas fa-clock"></i>';
        else if (msg.status === 'failed') status.innerHTML = '<i class="fas fa-exclamation-circle" style="color:#e35;"></i>';
        else if (msg.status === 'read') status.innerHTML = '<i class="fas fa-check-double"></i>';
        else status.innerHTML = '<i class="fas fa-check"></i>';
        meta.appendChild(status);
    }

    if ((msg.sender || 'provider') === 'provider') {
        // show provider avatar image if available
        if (msg.providerAvatar || currentConversationAvatar) {
            const img = document.createElement('img');
            img.className = 'small-avatar-img';
            img.src = msg.providerAvatar || currentConversationAvatar;
            img.alt = (msg.providerName || 'P');
            wrapper.appendChild(img);
        } else {
            const avatar = document.createElement('div');
            avatar.className = 'small-avatar';
            avatar.textContent = (msg.providerName && msg.providerName.split(' ').map(s => s[0]).slice(0, 2).join('')) || 'PB';
            wrapper.appendChild(avatar);
        }
        wrapper.appendChild(bubble);
        bubble.appendChild(meta);
    } else {
        // customer: bubble then status
        wrapper.appendChild(bubble);
        bubble.appendChild(meta);
    }

    return wrapper;
}

// Send message
async function sendMessage() {
    if (!currentConversationId) {
        showToast('Please select or create a conversation first', 'info');
        return;
    }
    const input = document.getElementById('messageInput');
    const messageText = input.value.trim();

    if (!messageText) return;

    // Optimistic UI: append local message with "sending" status
    const messagesContainer = document.getElementById('chatMessages');
    const localMsg = {
        sender: 'customer',
        text: messageText,
        timestamp: Date.now(),
        status: 'sending'
    };
    messagesContainer.appendChild(renderMessageElement(localMsg));
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    input.value = '';

    try {
        const response = await fetch(`/api/chat/conversations/${currentConversationId}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sender: 'customer', text: messageText, customerName: currentCustomerName })
        });
        if (!response.ok) throw new Error('Backend not available');

        // refresh conversation from server
        await selectConversation(currentConversationId);
        await loadConversations();
    } catch (error) {
        // Fallback local messaging
        const convo = allConversations.find(c => c.id === currentConversationId);
        if (convo) {
            localMsg.status = 'read';
            if (!convo.messages) convo.messages = [];
            convo.messages.push(localMsg);

            // Generate auto reply
            setTimeout(() => {
                const reply = {
                    sender: 'provider',
                    text: `Thanks for messaging! I'll get back to you shortly regarding "${messageText}".`,
                    timestamp: Date.now(),
                    providerName: convo.providerName,
                    providerAvatar: convo.providerAvatar
                };
                convo.messages.push(reply);
                convo.updatedAt = Date.now();
                localStorage.setItem('localConversations', JSON.stringify(allConversations));

                if (currentConversationId === convo.id) {
                    messagesContainer.appendChild(renderMessageElement(reply));
                    messagesContainer.scrollTop = messagesContainer.scrollHeight;
                }
                displayConversations(allConversations); // Update sidebar
            }, 1000);

            convo.updatedAt = Date.now();
            localStorage.setItem('localConversations', JSON.stringify(allConversations));
        }

        // Update optimistic UI success
        const last = messagesContainer.lastChild;
        if (last) {
            const statusEl = last.querySelector('.msg-status');
            if (statusEl) statusEl.innerHTML = '<i class="fas fa-check-double"></i>';
        }
    }
}

// Update conversation UI
function updateConversationUI() {
    const convos = document.querySelectorAll('.chat-convo');
    convos.forEach(convo => {
        convo.classList.remove('active');
    });

    const activeConvo = document.querySelector(`[onclick*="${currentConversationId}"]`);
    if (activeConvo) {
        activeConvo.classList.add('active');
    }
}

// Utility functions
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Auto open conversation for a specific provider
async function autoOpenConversation(providerName) {
    if (!allConversations) allConversations = [];

    const existing = allConversations.find(c =>
        c.providerName.toLowerCase() === providerName.toLowerCase()
    );

    if (existing) {
        // We found an existing conversation with this provider, open it
        selectConversation(existing.id);
    } else {
        // Create a new conversation if it doesn't exist
        await createNewConversation(providerName);
    }
}
document.addEventListener("DOMContentLoaded", function () {

    const providerButtons = document.querySelectorAll(".provider-chat-btn");
    const chatBox = document.getElementById("floatingChatBox");
    const chatTitle = document.getElementById("floatingChatTitle");
    const closeBtn = document.getElementById("floatingChatClose");

    // Open chat box when provider button clicked
    providerButtons.forEach(function(button){

        button.addEventListener("click", function(e){

            e.preventDefault(); // prevents page redirect

            const providerName = this.getAttribute("data-name");

            chatTitle.textContent = "Chat with " + providerName;

            chatBox.style.display = "block";

        });

    });

    // Close chat
    closeBtn.addEventListener("click", function(){

        chatBox.style.display = "none";

    });

});