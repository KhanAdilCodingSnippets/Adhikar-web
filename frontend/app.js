// --- Initialize Icons ---
lucide.createIcons();

// --- DOM Elements ---
const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const languageSelector = document.getElementById('language-selector');

const triggerUploadBtn = document.getElementById('trigger-upload-btn');
const fileUpload = document.getElementById('file-upload');
const filePreview = document.getElementById('file-preview');
const fileNameDisplay = document.getElementById('file-name');
const removeFileBtn = document.getElementById('remove-file-btn');

const API_BASE_URL = 'http://127.0.0.1:8000';

// --- NEW: CHAT HISTORY ARRAY ---
// This is Adhikar's short-term memory!
let chatHistory = [];

// --- Multi-Language Welcome Message Translations (Preserving Icons) ---
const translations = {
    "English": {
        title: "System Initialized",
        greeting: "Namaste. I am Adhikar, your grounded legal counsel. My knowledge is anchored in verified Indian Statutes (BNS, BNSS, IPC). How can I assist you today?",
        b1: '<i data-lucide="search" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> Ask a question about your rights.',
        b2: '<i data-lucide="shield-alert" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> Describe a dispute for strategic counsel.',
        b3: '<i data-lucide="file-search" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> Upload a contract for forensic analysis.'
    },
    "Hindi": {
        title: "सिस्टम प्रारंभ",
        greeting: "नमस्ते। मैं अधिकार हूँ, आपका कानूनी सलाहकार। मेरा ज्ञान भारतीय कानूनों (BNS, BNSS, IPC) पर आधारित है। मैं आपकी कैसे सहायता कर सकता हूँ?",
        b1: '<i data-lucide="search" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> अपने अधिकारों के बारे में प्रश्न पूछें।',
        b2: '<i data-lucide="shield-alert" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> कानूनी सलाह के लिए विवाद का वर्णन करें।',
        b3: '<i data-lucide="file-search" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> विश्लेषण के लिए अनुबंध (PDF) अपलोड करें।'
    },
    "Gujarati": {
        title: "સિસ્ટમ પ્રારંભ",
        greeting: "નમસ્તે. હું અધિકાર છું, તમારો કાનૂની સલાહકાર. મારું જ્ઞાન ભારતીય કાયદાઓ (BNS, BNSS, IPC) પર આધારિત છે. હું તમારી કેવી રીતે મદદ કરી શકું?",
        b1: '<i data-lucide="search" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> તમારા અધિકારો વિશે પ્રશ્ન પૂછો.',
        b2: '<i data-lucide="shield-alert" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> કાનૂની સલાહ માટે વિવાદનું વર્ણન કરો.',
        b3: '<i data-lucide="file-search" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> વિશ્લેષણ માટે કરાર (PDF) અપલોડ કરો.'
    },
    "Marathi": {
        title: "सिस्टम सुरू",
        greeting: "नमस्कार. मी अधिकार आहे, तुमचा कायदेशीर सल्लागार. माझे ज्ञान भारतीय कायद्यांवर (BNS, BNSS, IPC) आधारित आहे. मी तुमची कशी मदत करू शकतो?",
        b1: '<i data-lucide="search" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> तुमच्या अधिकारांबद्दल प्रश्न विचारा.',
        b2: '<i data-lucide="shield-alert" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> कायदेशीर सल्ल्यासाठी वादाचे वर्णन करा.',
        b3: '<i data-lucide="file-search" class="w-3 h-3 md:w-4 md:h-4 mr-2 text-white"></i> विश्लेषणासाठी करार (PDF) अपलोड करा.'
    }
};

languageSelector.addEventListener('change', (e) => {
    const lang = e.target.value;
    document.getElementById('welcome-title').textContent = translations[lang].title;
    document.getElementById('welcome-greeting').textContent = translations[lang].greeting;
    document.getElementById('welcome-bullet-1').innerHTML = translations[lang].b1;
    document.getElementById('welcome-bullet-2').innerHTML = translations[lang].b2;
    document.getElementById('welcome-bullet-3').innerHTML = translations[lang].b3;
    lucide.createIcons(); 
});

// --- Helper Functions ---
userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
});

function formatResponse(text) {
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>'); 
    formatted = formatted.replace(/\*(.*?)\*/g, '<em class="text-gray-300">$1</em>');           
    formatted = formatted.replace(/\n/g, '<br>');                         
    return formatted;
}


function scrollToBottom() {
    chatBox.scrollTo({ top: chatBox.scrollHeight, behavior: 'smooth' });
}

function appendMessage(sender, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'flex items-start max-w-[95%] md:max-w-[85%] ' + (sender === 'user' ? 'ml-auto justify-end' : '');

    if (sender === 'user') {
        msgDiv.innerHTML = `
            <div class="mr-3 md:mr-4 bg-[#2A2A2A] border border-subtle text-white rounded-2xl rounded-tr-sm p-4 shadow-md">
                <p class="text-sm md:text-base leading-relaxed">${formatResponse(text)}</p>
            </div>
            <div class="bg-card text-muted rounded-sm w-8 h-8 md:w-10 md:h-10 flex items-center justify-center shrink-0 border border-subtle mt-1">
                <i data-lucide="user" class="w-4 h-4 md:w-5 md:h-5"></i>
            </div>
        `;
    } else {
        msgDiv.innerHTML = `
            <div class="bg-white text-black rounded-sm w-8 h-8 md:w-10 md:h-10 flex items-center justify-center shrink-0 mt-1">
                <i data-lucide="scale" class="w-4 h-4 md:w-5 md:h-5"></i>
            </div>
            <div class="ml-3 md:ml-4 bg-card border border-subtle text-white rounded-2xl rounded-tl-sm p-4 md:p-5 shadow-lg w-full">
                <p class="font-display font-bold text-xs md:text-sm mb-2 border-b border-subtle pb-2 uppercase tracking-widest text-muted">Adhikar Counsel</p>
                <p class="text-sm md:text-base leading-relaxed text-gray-200">${formatResponse(text)}</p>
            </div>
        `;
    }

    chatBox.appendChild(msgDiv);
    lucide.createIcons(); 
    scrollToBottom();
}

function showTypingIndicator() {
    const loaderDiv = document.createElement('div');
    loaderDiv.id = 'typing-indicator';
    loaderDiv.className = 'flex items-start max-w-[95%] md:max-w-[85%]';
    loaderDiv.innerHTML = `
        <div class="bg-white text-black rounded-sm w-8 h-8 md:w-10 md:h-10 flex items-center justify-center shrink-0 mt-1">
            <i data-lucide="cpu" class="w-4 h-4 md:w-5 md:h-5"></i>
        </div>
        <div class="ml-3 md:ml-4 bg-card border border-subtle text-muted rounded-2xl rounded-tl-sm p-4 md:p-5 shadow-lg flex items-center space-x-2">
            <div class="w-2 h-2 bg-muted rounded-full animate-bounce"></div>
            <div class="w-2 h-2 bg-muted rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
            <div class="w-2 h-2 bg-muted rounded-full animate-bounce" style="animation-delay: 0.4s"></div>
        </div>
    `;
    chatBox.appendChild(loaderDiv);
    lucide.createIcons();
    scrollToBottom();
}

function removeTypingIndicator() {
    const loader = document.getElementById('typing-indicator');
    if (loader) loader.remove();
}

// --- File Upload Logic ---
triggerUploadBtn.addEventListener('click', () => { fileUpload.click(); });

fileUpload.addEventListener('change', function() {
    if (this.files && this.files[0]) {
        fileNameDisplay.textContent = this.files[0].name;
        filePreview.style.display = 'inline-flex'; 
        userInput.placeholder = "Add a note about this document...";
    }
});

removeFileBtn.addEventListener('click', () => {
    fileUpload.value = ''; 
    filePreview.style.display = 'none'; 
    userInput.placeholder = "Explain your situation...";
});


// --- Main Send Logic ---
async function handleSend() {
    const text = userInput.value.trim();
    const file = fileUpload.files[0];
    const language = languageSelector.value;

    if (!text && !file) return;

    let displayMsg = text;
    if (file) { displayMsg = `<strong class="text-white">[Attached Document: ${file.name}]</strong><br>` + text; }
    
    appendMessage('user', displayMsg);
    
    // SAVE USER MESSAGE TO MEMORY
    if (!file && text) {
        chatHistory.push({ role: "user", content: text });
    }

    userInput.value = '';
    userInput.style.height = 'auto'; 
    removeFileBtn.click(); 
    
    showTypingIndicator();

    try {
        let response;
        if (file) {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("language", language);
            
            response = await fetch(`${API_BASE_URL}/api/analyze-document`, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            removeTypingIndicator();
            if (response.ok) {
                appendMessage('bot', data.analysis);
                
            } else {
                appendMessage('bot', `**Error:** ${data.detail}`);
            }
            
        } else {
            // SEND HISTORY ALONG WITH THE NEW QUESTION
            response = await fetch(`${API_BASE_URL}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    question: text, 
                    language: language,
                    history: chatHistory // <-- Sending the memory!
                })
            });
            const data = await response.json();
            removeTypingIndicator();
            if (response.ok) {
                appendMessage('bot', data.reply);
                // SAVE AI RESPONSE TO MEMORY
                chatHistory.push({ role: "assistant", content: data.reply });
            } else {
                appendMessage('bot', `**Error:** ${data.detail}`);
            }
        }
    } catch (error) {
        removeTypingIndicator();
        appendMessage('bot', `**Connection Error:** Server is offline or unreachable.`);
    }
}

sendBtn.addEventListener('click', handleSend);

userInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault(); 
        handleSend();
    }
});