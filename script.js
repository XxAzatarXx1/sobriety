// ============================
// SOBRIETY APP - FULLY FUNCTIONAL
// ============================

// Motivation Messages
const motivationMessages = [
    "Every moment sober is a victory. You're doing great! 💪",
    "Recovery is not a straight line, but you're moving forward. Keep going!",
    "Your future self will thank you for staying strong today.",
    "You are stronger than your cravings. Believe in yourself.",
    "This is temporary. You can make it through. Just for today.",
    "You've come so far. Don't give up now. You've got this!",
    "Sobriety is a gift you give yourself every single day.",
    "Your life is worth fighting for. You are worth it.",
    "Progress over perfection. Keep moving forward.",
    "Each day clean is a day you're reclaiming your life.",
    "You're not alone in this journey. Millions have recovered.",
    "Your presence matters. Your recovery matters. YOU matter.",
    "Today is a new opportunity to build a better tomorrow.",
    "Cravings come and go, but your strength is permanent.",
    "You are rewriting your story. Make it a good one.",
];

// Data Storage Keys
const STORAGE_KEYS = {
    START_DATE: 'sobrietyStartDate',
    JOURNAL_ENTRIES: 'journalEntries',
    CHECKIN_LOG: 'checkinLog',
    USER_CONTACTS: 'userContacts',
};

// ============================
// INITIALIZATION
// ============================

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    updateCounters();
    loadJournalEntries();
    loadUserContacts();
    
    // Update counters every minute
    setInterval(updateCounters, 60000);
});

function initializeApp() {
    const startDate = localStorage.getItem(STORAGE_KEYS.START_DATE);
    if (!startDate) {
        const today = new Date();
        localStorage.setItem(STORAGE_KEYS.START_DATE, today.toISOString());
        updateStartDateDisplay();
    } else {
        updateStartDateDisplay();
    }
}

// ============================
// EVENT LISTENERS
// ============================

function setupEventListeners() {
    // Quick Actions
    document.getElementById('startBtn').addEventListener('click', startFresh);
    document.getElementById('editDateBtn').addEventListener('click', openDateModal);
    document.getElementById('crisisBtn').addEventListener('click', openCrisisModal);
    document.getElementById('celebrateBtn').addEventListener('click', celebrate);

    // Check-in Options
    document.getElementById('moralGood').addEventListener('click', () => checkin('strong'));
    document.getElementById('moralAverage').addEventListener('click', () => checkin('average'));
    document.getElementById('moralBad').addEventListener('click', () => checkin('struggling'));

    // Toolkit
    document.getElementById('breathingBtn').addEventListener('click', openBreathingModal);
    document.getElementById('motivationBtn').addEventListener('click', openMotivationModal);
    document.getElementById('distractionBtn').addEventListener('click', openDistractionModal);
    document.getElementById('contactBtn').addEventListener('click', openContactModal);

    // Journal
    document.getElementById('journalSaveBtn').addEventListener('click', saveJournalEntry);
    document.getElementById('journalEntry').addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'Enter') {
            saveJournalEntry();
        }
    });

    // Modal Close Buttons
    document.getElementById('closeBreathing').addEventListener('click', closeBreathingModal);
    document.getElementById('closeCrisis').addEventListener('click', closeCrisisModal);
    document.getElementById('closeDistraction').addEventListener('click', closeDistractionModal);
    document.getElementById('closeMotivation').addEventListener('click', closeMotivationModal);
    document.getElementById('closeContacts').addEventListener('click', closeContactModal);
    document.getElementById('closeDate').addEventListener('click', closeDateModal);
    document.getElementById('confirmDateBtn').addEventListener('click', confirmDate);
    document.getElementById('cancelDateBtn').addEventListener('click', closeDateModal);

    // Breathing Exercise
    document.getElementById('endBreathing').addEventListener('click', closeBreathingModal);

    // Motivation Modal
    document.getElementById('nextMotivation').addEventListener('click', displayMotivation);

    // Contact Modal
    document.getElementById('addContactBtn').addEventListener('click', addContact);
    document.getElementById('contactName').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addContact();
    });
    document.getElementById('contactPhone').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addContact();
    });

    // Date Modal
    document.getElementById('customDate').addEventListener('change', updateDatePreview);

    // Reset (development)
    document.getElementById('resetBtn').addEventListener('click', resetAllData);
}

// ============================
// SOBRIETY COUNTER
// ============================

function updateCounters() {
    const startDate = localStorage.getItem(STORAGE_KEYS.START_DATE);
    if (!startDate) return;

    const start = new Date(startDate);
    const now = new Date();
    
    const diff = now - start;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    document.getElementById('days').textContent = days;
    document.getElementById('hours').textContent = hours;
    document.getElementById('minutes').textContent = minutes;
    
    // Update strongest day if needed
    const strongestDay = localStorage.getItem('strongestDay') || 0;
    if (days > parseInt(strongestDay)) {
        localStorage.setItem('strongestDay', days);
        document.getElementById('strongestDay').textContent = days;
    }
}

function updateStartDateDisplay() {
    const startDate = localStorage.getItem(STORAGE_KEYS.START_DATE);
    if (startDate) {
        const date = new Date(startDate);
        const formatted = date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
        document.getElementById('startDate').textContent = formatted;
    }
}

// ============================
// QUICK ACTIONS
// ============================

function startFresh() {
    const confirmed = confirm(
        '⚠️ Are you sure? This will reset your sobriety counter to today.\n\nIf you\'re struggling, please use the Crisis button instead - you don\'t have to reset!'
    );
    
    if (confirmed) {
        const today = new Date();
        localStorage.setItem(STORAGE_KEYS.START_DATE, today.toISOString());
        updateCounters();
        updateStartDateDisplay();
        
        addCheckin('reset');
        
        alert('✨ Fresh start! You\'ve got this. One day at a time.');
    }
}

function celebrate() {
    const days = parseInt(document.getElementById('days').textContent);
    const messages = [
        `🎉 ${days} days clean! That's AMAZING!`,
        `🏆 You're on fire! ${days} days sober!`,
        `💪 INCREDIBLE! ${days} consecutive days!`,
        `🌟 You deserve this win! ${days} days free!`,
    ];
    
    const message = messages[Math.floor(Math.random() * messages.length)];
    alert(message + '\n\nKeep pushing forward! 🚀');
}

// ============================
// CHECK-IN FUNCTIONALITY
// ============================

function checkin(mood) {
    addCheckin(mood);
    
    const moodEmoji = {
        'strong': '💪',
        'average': '😐',
        'struggling': '😰',
    };
    
    const moodText = {
        'strong': 'Feeling Strong',
        'average': 'Average Day',
        'struggling': 'Struggling',
    };
    
    const messages = {
        'strong': [
            '🎉 That\'s the spirit! Keep that momentum going!',
            '💪 You\'re crushing it today!',
            '⭐ Your strength is inspiring!',
        ],
        'average': [
            '✅ You\'re still here. That\'s what matters.',
            '🌱 Every day counts, even the average ones.',
            '💙 This too shall pass. You\'ve got this.',
        ],
        'struggling': [
            '🤝 It\'s okay to struggle. Reach out for support.',
            '❤️ These feelings are temporary. You\'re stronger than this.',
            '📞 Consider calling the helpline: 1-800-662-4357',
            '🆘 Use the Crisis button if you need immediate help.',
        ],
    };
    
    const randomMessage = messages[mood][Math.floor(Math.random() * messages[mood].length)];
    
    const resultDiv = document.getElementById('checkResult');
    resultDiv.innerHTML = `<strong>${moodEmoji[mood]} ${moodText[mood]}:</strong> ${randomMessage}`;
    resultDiv.classList.remove('hidden');
    resultDiv.classList.add('show');
    
    // Update today's mood
    document.getElementById('moodToday').textContent = moodText[mood];
    
    setTimeout(() => {
        resultDiv.classList.remove('show');
        setTimeout(() => {
            resultDiv.classList.add('hidden');
        }, 500);
    }, 5000);
}

function addCheckin(mood) {
    const checkinLog = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHECKIN_LOG) || '[]');
    const today = new Date().toISOString().split('T')[0];
    
    // Remove existing entry for today
    const filtered = checkinLog.filter(entry => entry.date !== today);
    
    filtered.push({
        date: today,
        mood: mood,
        timestamp: new Date().toISOString(),
    });
    
    localStorage.setItem(STORAGE_KEYS.CHECKIN_LOG, JSON.stringify(filtered));
    document.getElementById('checkinCount').textContent = filtered.length;
}

// ============================
// BREATHING EXERCISE
// ============================

function openBreathingModal() {
    document.getElementById('breathingModal').classList.remove('hidden');
    startBreathingAnimation();
}

function closeBreathingModal() {
    document.getElementById('breathingModal').classList.add('hidden');
}

function startBreathingAnimation() {
    const breathingText = document.getElementById('breathingText');
    const sequence = ['Breathe In...', 'Hold...', 'Breathe Out...', 'Hold...'];
    const durations = [4, 2, 4, 2]; // seconds
    let index = 0;
    
    function updateText() {
        breathingText.textContent = sequence[index % sequence.length];
        const nextIndex = (index + 1) % sequence.length;
        index++;
        
        setTimeout(updateText, durations[(index - 1) % durations.length] * 1000);
    }
    
    updateText();
}

// ============================
// CRISIS MODAL
// ============================

function openCrisisModal() {
    document.getElementById('crisisModal').classList.remove('hidden');
    // Log crisis access
    console.log('Crisis resources accessed at:', new Date().toISOString());
}

function closeCrisisModal() {
    document.getElementById('crisisModal').classList.add('hidden');
}

// ============================
// DISTRACTION MODAL
// ============================

function openDistractionModal() {
    document.getElementById('distractionModal').classList.remove('hidden');
}

function closeDistractionModal() {
    document.getElementById('distractionModal').classList.add('hidden');
}

// ============================
// MOTIVATION MODAL
// ============================

function openMotivationModal() {
    document.getElementById('motivationModal').classList.remove('hidden');
    displayMotivation();
}

function closeMotivationModal() {
    document.getElementById('motivationModal').classList.add('hidden');
}

function displayMotivation() {
    const message = motivationMessages[Math.floor(Math.random() * motivationMessages.length)];
    document.getElementById('motivationMessage').textContent = message;
}

// ============================
// CONTACT MODAL
// ============================

function openContactModal() {
    document.getElementById('contactModal').classList.remove('hidden');
}

function closeContactModal() {
    document.getElementById('contactModal').classList.add('hidden');
}

function addContact() {
    const name = document.getElementById('contactName').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    
    if (!name || !phone) {
        alert('Please enter both name and phone number');
        return;
    }
    
    // Validate phone format (basic)
    if (!/^\d{3}-?\d{3}-?\d{4}$/.test(phone.replace(/\D/g, ''))) {
        alert('Please enter a valid phone number (e.g., 555-123-4567)');
        return;
    }
    
    const contacts = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_CONTACTS) || '[]');
    
    contacts.push({
        id: Date.now(),
        name: name,
        phone: phone,
    });
    
    localStorage.setItem(STORAGE_KEYS.USER_CONTACTS, JSON.stringify(contacts));
    
    document.getElementById('contactName').value = '';
    document.getElementById('contactPhone').value = '';
    
    loadUserContacts();
    alert(`✅ ${name} added to emergency contacts!`);
}

function loadUserContacts() {
    const contacts = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_CONTACTS) || '[]');
    const container = document.getElementById('userContacts');
    
    if (contacts.length === 0) {
        container.innerHTML = '<p style="color: #718096;">No emergency contacts yet. Add some now!</p>';
        return;
    }
    
    container.innerHTML = contacts.map(contact => {
        const formatted = contact.phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
        return `
            <div class="user-contact">
                <span>
                    <strong>${contact.name}</strong><br>
                    <a href="tel:${contact.phone}">${formatted}</a>
                </span>
                <button class="delete-contact" onclick="deleteContact(${contact.id})">Delete</button>
            </div>
        `;
    }).join('');
}

function deleteContact(id) {
    if (confirm('Are you sure you want to delete this contact?')) {
        let contacts = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_CONTACTS) || '[]');
        contacts = contacts.filter(c => c.id !== id);
        localStorage.setItem(STORAGE_KEYS.USER_CONTACTS, JSON.stringify(contacts));
        loadUserContacts();
    }
}

// ============================
// JOURNAL FUNCTIONALITY
// ============================

function saveJournalEntry() {
    const text = document.getElementById('journalEntry').value.trim();
    
    if (!text) {
        alert('Please write something before saving');
        return;
    }
    
    const entries = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOURNAL_ENTRIES) || '[]');
    
    entries.unshift({
        id: Date.now(),
        text: text,
        date: new Date().toISOString(),
    });
    
    // Keep only last 100 entries
    if (entries.length > 100) {
        entries.pop();
    }
    
    localStorage.setItem(STORAGE_KEYS.JOURNAL_ENTRIES, JSON.stringify(entries));
    document.getElementById('journalEntry').value = '';
    
    loadJournalEntries();
    document.getElementById('journalCount').textContent = entries.length;
    
    alert('✅ Entry saved!');
}

function loadJournalEntries() {
    const entries = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOURNAL_ENTRIES) || '[]');
    const container = document.getElementById('journalList');
    
    document.getElementById('journalCount').textContent = entries.length;
    
    if (entries.length === 0) {
        container.innerHTML = '<p style="color: #718096;">No journal entries yet. Start writing!</p>';
        return;
    }
    
    container.innerHTML = entries.map(entry => {
        const date = new Date(entry.date);
        const formatted = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
        
        return `
            <div class="journal-entry-item">
                <div class="journal-entry-date">${formatted}</div>
                <div class="journal-entry-text">${entry.text}</div>
            </div>
        `;
    }).join('');
}

// ============================
// RESET DATA
// ============================

function resetAllData() {
    const confirmed = confirm(
        '⚠️ WARNING: This will delete ALL data (sobriety counter, journal, contacts, check-ins).\n\nThis cannot be undone. Are you sure?'
    );
    
    if (!confirmed) return;
    
    const doubleConfirm = confirm('Are you absolutely sure? Type OK in the next prompt to confirm.');
    
    if (doubleConfirm) {
        localStorage.clear();
        location.reload();
    }
}

// ============================
// Close modals when clicking outside
// ============================

window.addEventListener('click', function(event) {
    const breathingModal = document.getElementById('breathingModal');
    const crisisModal = document.getElementById('crisisModal');
    const distractionModal = document.getElementById('distractionModal');
    const motivationModal = document.getElementById('motivationModal');
    const contactModal = document.getElementById('contactModal');
    const dateModal = document.getElementById('dateModal');
    
    if (event.target === breathingModal) closureBreathingModal();
    if (event.target === crisisModal) closeCrisisModal();
    if (event.target === distractionModal) closeDistractionModal();
    if (event.target === motivationModal) closeMotivationModal();
    if (event.target === contactModal) closeContactModal();
    if (event.target === dateModal) closeDateModal();
});

// Fix typo function name
function closureBreathingModal() {
    closeBreathingModal();
}

// ============================
// DATE MODAL FUNCTIONALITY
// ============================

function openDateModal() {
    document.getElementById('dateModal').classList.remove('hidden');
    
    // Set the input to current date
    const startDate = localStorage.getItem(STORAGE_KEYS.START_DATE);
    if (startDate) {
        const date = new Date(startDate);
        const dateString = date.toISOString().split('T')[0];
        document.getElementById('customDate').value = dateString;
        updateDatePreview();
    } else {
        const today = new Date();
        const dateString = today.toISOString().split('T')[0];
        document.getElementById('customDate').value = dateString;
        updateDatePreview();
    }
}

function closeDateModal() {
    document.getElementById('dateModal').classList.add('hidden');
}

function updateDatePreview() {
    const dateInput = document.getElementById('customDate').value;
    if (!dateInput) return;
    
    const selectedDate = new Date(dateInput + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const diff = today - selectedDate;
    const daysClean = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    const formatted = selectedDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
    
    let preview = `📅 ${formatted}<br>`;
    if (daysClean === 0) {
        preview += '✨ Starting today!';
    } else if (daysClean === 1) {
        preview += '🎯 1 day clean!';
    } else if (daysClean > 0) {
        preview += `🏆 ${daysClean} days clean!`;
    } else {
        preview += '⚠️ Please select today or earlier';
    }
    
    document.getElementById('datePreview').innerHTML = preview;
}

function confirmDate() {
    const dateInput = document.getElementById('customDate').value;
    if (!dateInput) {
        alert('Please select a date');
        return;
    }
    
    const selectedDate = new Date(dateInput + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate > today) {
        alert('⚠️ Please select today or earlier');
        return;
    }
    
    localStorage.setItem(STORAGE_KEYS.START_DATE, selectedDate.toISOString());
    updateCounters();
    updateStartDateDisplay();
    closeDateModal();
    
    const daysClean = Math.floor((today - selectedDate) / (1000 * 60 * 60 * 24));
    alert(`✅ Sobriety date set! You're ${daysClean} days clean! Keep pushing! 💪`);
}

console.log('🎯 Sobriety Champion App Loaded Successfully!');
console.log('💪 You can do this!');
