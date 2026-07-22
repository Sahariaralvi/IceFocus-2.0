/**
 * IceFocus — Unified Production Controller with Cloud Synchronization
 * Configured with Firebase Authentication, Real-Time Database State Sync & Lobby Systems
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { 
    getAuth, 
    signInWithPopup, 
    GoogleAuthProvider, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { 
    getFirestore, 
    doc, 
    setDoc, 
    getDoc, 
    collection, 
    onSnapshot, 
    query, 
    orderBy, 
    limit, 
    deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// !!! PLACE YOUR FIREBASE PROJECT CREDENTIALS CONFIGURATION HERE !!!
// !!! PLACE YOUR FIREBASE PROJECT CREDENTIALS CONFIGURATION HERE !!!
const firebaseConfig = {
    apiKey: "AIzaSyDd2JuMwTHIZzHKE8vXJy9FFDmqLisbHUo",
    authDomain: "icefocus-18d67.firebaseapp.com",
    projectId: "icefocus-18d67",
    storageBucket: "icefocus-18d67.firebasestorage.app",
    messagingSenderId: "433152964681",
    appId: "1:433152964681:web:0de76437192d525da96798",
    measurementId: "G-HW572SREQ3"
};
// Initialize Firebase Core
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// --- ENHANCED AUDIO SYNTHESIZER ENGINE ---
const AudioEngine = {
    ctx: null,
    activeNodes: {},

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },

    playClick() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(650, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.08);
    },

    playDrip() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1500, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(900, this.ctx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.06);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.06);
    },

    playSuccess() {
        this.init();
        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, index) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + index * 0.1);
            gain.gain.setValueAtTime(0.12, now + index * 0.1);
            gain.gain.linearRampToValueAtTime(0, now + index * 0.1 + 0.5);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + index * 0.1);
            osc.stop(now + index * 0.1 + 0.5);
        });
    },

    playNotification() {
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(660, now + 0.12);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
    },

    startAmbient(type, volumeValue) {
        this.init();
        if (this.activeNodes[type]) return;

        const bufferSize = 2 * this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            if (type === 'rain' || type === 'ocean') {
                output[i] = lastOut * 0.95 + white * 0.05;
                lastOut = output[i];
            } else {
                output[i] = white * 0.04;
            }
        }

        const noiseNode = this.ctx.createBufferSource();
        noiseNode.buffer = noiseBuffer;
        noiseNode.loop = true;

        const filter = this.ctx.createBiquadFilter();
        if (type === 'rain') {
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(850, this.ctx.currentTime);
        } else {
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(350, this.ctx.currentTime);
        }

        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(volumeValue, this.ctx.currentTime);

        noiseNode.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.ctx.destination);
        
        noiseNode.start();
        this.activeNodes[type] = { source: noiseNode, gain: gainNode };
    },

    stopAmbient(type) {
        if (this.activeNodes[type]) {
            try { this.activeNodes[type].source.stop(); } catch(e){}
            delete this.activeNodes[type];
        }
    },

    adjustVolume(type, volumeValue) {
        if (this.activeNodes[type]) {
            this.activeNodes[type].gain.gain.linearRampToValueAtTime(volumeValue, this.ctx.currentTime + 0.1);
        }
    }
};

// --- DATA & METRICS ENGINE ---
const LocalStorageEngine = {
    SCHEMA_KEY: 'ICEFOCUS_USER_METRICS_PROD1',

    get() {
        const blankData = {
            todayTime: 0, 
            weeklyTime: 0,
            monthlyTime: 0,
            longestSession: 0,
            totalSessions: 0,
            currentStreak: 0,
            bestStreak: 0,
            unlockedBadges: [],
            lastActiveTimestamp: new Date().toDateString()
        };
        try {
            const raw = localStorage.getItem(this.SCHEMA_KEY);
            if (!raw) return blankData;
            const parsed = JSON.parse(raw);
            return { ...blankData, ...parsed };
        } catch(e) {
            return blankData;
        }
    },

    save(data) {
        localStorage.setItem(this.SCHEMA_KEY, JSON.stringify(data));
    }
};

// --- APPLICATION MAIN STATE ---
const AppState = {
    durationSeconds: 25 * 60,
    timeRemaining: 25 * 60,
    timerIntervalId: null,
    isCounting: false,
    currentSessionIndex: 1,

    flag5mNotified: false,
    flag1mNotified: false,

    userMetrics: null,
    dailyGoalHours: 2,
    currentUser: null, // Holds Firebase user objects
    activeRoomId: null,

    quotesList: [
        "Small progress is still progress.",
        "Stay focused. Melt the task down.",
        "One deep breath, one session at a time.",
        "A frozen focus cuts through distractions.",
        "Build momentum quietly, finish strong."
    ],
    quoteIntervalId: null,

    init() {
        this.userMetrics = LocalStorageEngine.get();
        this.validateAndCalculateStreaks();
    },

    validateAndCalculateStreaks() {
        const todayStr = new Date().toDateString();
        const lastActiveStr = this.userMetrics.lastActiveTimestamp;
        
        if (lastActiveStr !== todayStr) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (lastActiveStr !== yesterday.toDateString()) {
                // If they missed a day, reset streak
                this.userMetrics.currentStreak = 0; 
            }
            this.userMetrics.lastActiveTimestamp = todayStr;
            this.userMetrics.todayTime = 0; 
            LocalStorageEngine.save(this.userMetrics);
        }
    }
};

// --- DOCUMENT DOM MAPPINGS ---
const DOM = {
    themeToggle: document.getElementById('themeToggle'),
    sunIcon: document.querySelector('.sun-icon'),
    moonIcon: document.querySelector('.moon-icon'),
    heroStartBtn: document.getElementById('heroStartBtn'),
    
    // Auth UI Elements
    loginBtn: document.getElementById('loginBtn'),
    logoutBtn: document.getElementById('logoutBtn'),
    userProfile: document.getElementById('userProfile'),
    userAvatar: document.getElementById('userAvatar'),
    userName: document.getElementById('userName'),

    // Timer Config Panel
    timePresets: document.querySelectorAll('.time-preset-btn'),
    customTimeInput: document.getElementById('customTimeInput'),
    applyCustomTime: document.getElementById('applyCustomTime'),
    dailyGoalSelect: document.getElementById('dailyGoalSelect'),
    goalProgressBarFill: document.getElementById('goalProgressBarFill'),
    goalProgressText: document.getElementById('goalProgressText'),
    ambientRows: document.querySelectorAll('.ambient-row'),

    // Visual Simulation Elements
    motivationalQuote: document.getElementById('motivationalQuote'),
    progressRingCircle: document.getElementById('progressRingCircle'),
    dripEmitter: document.getElementById('dripEmitter'),
    iceCubeWrapper: document.getElementById('iceCubeWrapper'),
    waterPuddle: document.getElementById('waterPuddle'),
    successSplash: document.getElementById('successSplash'),
    timeDisplayString: document.getElementById('timeDisplayString'),
    sessionCounterTag: document.getElementById('sessionCounterTag'),
    
    // Action Inputs
    startPauseBtn: document.getElementById('startPauseBtn'),
    resetBtn: document.getElementById('resetBtn'),
    fullscreenToggleBtn: document.getElementById('fullscreenToggleBtn'),

    // Study Rooms Elements
    roomsList: document.getElementById('roomsList'),
    newRoomName: document.getElementById('newRoomName'),
    createRoomBtn: document.getElementById('createRoomBtn'),
    noRoomActive: document.getElementById('noRoomActive'),
    activeRoomContainer: document.getElementById('activeRoomContainer'),
    activeRoomTitle: document.getElementById('activeRoomTitle'),
    leaveRoomBtn: document.getElementById('leaveRoomBtn'),
    roomUsersGrid: document.getElementById('roomUsersGrid'),

    // Dashboard Elements
    statTodayTime: document.getElementById('statTodayTime'),
    statWeeklyTime: document.getElementById('statWeeklyTime'),
    statCurrentStreak: document.getElementById('statCurrentStreak'),
    statBestStreak: document.getElementById('statBestStreak'),
    badgesGrid: document.getElementById('badgesGrid'),
    leaderboardBody: document.getElementById('leaderboardBody'),

    // Toast/Popup System
    toastNotification: document.getElementById('toastNotification'),
    achievementPopup: document.getElementById('achievementPopup'),
    achievementTitle: document.getElementById('achievementTitle'),
    particleCanvas: document.getElementById('particleCanvas')
};

// --- REAL-TIME DATA CLOUD CONNECTOR ---
const CloudSyncManager = {
    async pushLocalUserDataToCloud() {
        if (!AppState.currentUser) return;
        const uid = AppState.currentUser.uid;
        
        try {
            await setDoc(doc(db, "users", uid), {
                displayName: AppState.currentUser.displayName || "Anonymous Melter",
                photoURL: AppState.currentUser.photoURL || "",
                todayTime: AppState.userMetrics.todayTime,
                weeklyTime: AppState.userMetrics.weeklyTime,
                monthlyTime: AppState.userMetrics.monthlyTime,
                longestSession: AppState.userMetrics.longestSession,
                totalSessions: AppState.userMetrics.totalSessions,
                currentStreak: AppState.userMetrics.currentStreak,
                bestStreak: AppState.userMetrics.bestStreak,
                unlockedBadges: AppState.userMetrics.unlockedBadges,
                lastUpdated: new Date().getTime()
            }, { merge: true });
        } catch (error) {
            console.error("Cloud syncing failed: ", error);
        }
    },

    async fetchUserDataFromCloud(user) {
        try {
            const docRef = doc(db, "users", user.uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const cloudData = docSnap.data();
                // Merge strategies (keep highest values to prevent progress loss)
                AppState.userMetrics.todayTime = Math.max(AppState.userMetrics.todayTime, cloudData.todayTime || 0);
                AppState.userMetrics.weeklyTime = Math.max(AppState.userMetrics.weeklyTime, cloudData.weeklyTime || 0);
                AppState.userMetrics.monthlyTime = Math.max(AppState.userMetrics.monthlyTime, cloudData.monthlyTime || 0);
                AppState.userMetrics.longestSession = Math.max(AppState.userMetrics.longestSession, cloudData.longestSession || 0);
                AppState.userMetrics.totalSessions = Math.max(AppState.userMetrics.totalSessions, cloudData.totalSessions || 0);
                AppState.userMetrics.currentStreak = Math.max(AppState.userMetrics.currentStreak, cloudData.currentStreak || 0);
                AppState.userMetrics.bestStreak = Math.max(AppState.userMetrics.bestStreak, cloudData.bestStreak || 0);
                
                // Union of array values
                const localBadges = new Set(AppState.userMetrics.unlockedBadges);
                if (cloudData.unlockedBadges) {
                    cloudData.unlockedBadges.forEach(b => localBadges.add(b));
                }
                AppState.userMetrics.unlockedBadges = Array.from(localBadges);

                LocalStorageEngine.save(AppState.userMetrics);
                UIRenderer.renderDashboardMetrics();
            } else {
                // First-time cloud registration
                this.pushLocalUserDataToCloud();
            }
        } catch (error) {
            console.error("Error downloading cloud metrics: ", error);
        }
    },

    bindGlobalLeaderboard() {
        const leaderboardQuery = query(
            collection(db, "users"),
            orderBy("weeklyTime", "desc"),
            limit(10)
        );

        onSnapshot(leaderboardQuery, (snapshot) => {
            DOM.leaderboardBody.innerHTML = "";
            let rank = 1;
            
            if (snapshot.empty) {
                DOM.leaderboardBody.innerHTML = `<tr><td colspan="4" class="table-loading">No active focus logs recorded.</td></tr>`;
                return;
            }

            snapshot.forEach((doc) => {
                const data = doc.data();
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>#${rank++}</strong></td>
                    <td class="user-cell">
                        <img src="${data.photoURL || 'https://via.placeholder.com/30'}" style="width:24px; height:24px; border-radius:50%; margin-right:8px; vertical-align:middle;">
                        <span>${data.displayName || 'Anonymous'}</span>
                    </td>
                    <td>${data.weeklyTime || 0}m</td>
                    <td>🔥 ${data.currentStreak || 0} days</td>
                `;
                DOM.leaderboardBody.appendChild(tr);
            });
        });
    }
};

// --- CO-WORKING LOBBY ROOMS SYSTEM ---
const StudyRoomsManager = {
    roomsListener: null,
    activeRoomUsersListener: null,

    init() {
        this.bindLobbyList();
    },

    bindLobbyList() {
        const roomsQuery = query(collection(db, "study_rooms"), limit(20));
        onSnapshot(roomsQuery, (snapshot) => {
            DOM.roomsList.innerHTML = "";
            snapshot.forEach((roomDoc) => {
                const room = roomDoc.data();
                const roomCard = document.createElement('div');
                roomCard.className = `room-card ${AppState.activeRoomId === roomDoc.id ? 'active' : ''}`;
                roomCard.innerHTML = `
                    <span>🚪 ${room.name}</span>
                    <span class="room-count">${room.usersCount || 0} active</span>
                `;
                roomCard.addEventListener('click', () => this.joinRoom(roomDoc.id, room.name));
                DOM.roomsList.appendChild(roomCard);
            });
        });
    },

    async createRoom() {
        const rName = DOM.newRoomName.value.trim();
        if (!rName) return;
        
        const roomId = rName.toLowerCase().replace(/[^a-z0-9]/g, "-");
        try {
            await setDoc(doc(db, "study_rooms", roomId), {
                name: rName,
                usersCount: 0,
                createdAt: new Date().getTime()
            }, { merge: true });
            
            DOM.newRoomName.value = "";
            UIRenderer.showToast(`Room "${rName}" initialized!`);
            this.joinRoom(roomId, rName);
        } catch (error) {
            console.error("Room construction failed: ", error);
        }
    },

    async joinRoom(roomId, roomName) {
        if (!AppState.currentUser) {
            UIRenderer.showToast("Sign in with Google to join online rooms!");
            return;
        }

        if (AppState.activeRoomId) {
            await this.leaveActiveRoom();
        }

        AppState.activeRoomId = roomId;
        DOM.activeRoomTitle.textContent = `Room: ${roomName}`;
        DOM.noRoomActive.classList.add('hidden');
        DOM.activeRoomContainer.classList.remove('hidden');

        // Track user presence inside the room
        await this.syncPresence(true);
        this.bindRoomPresenceListener(roomId);
        
        // Trigger Co-Worker badge checking
        if (!AppState.userMetrics.unlockedBadges.includes('co_worker')) {
            AppState.userMetrics.unlockedBadges.push('co_worker');
            LocalStorageEngine.save(AppState.userMetrics);
            CloudSyncManager.pushLocalUserDataToCloud();
            UIRenderer.showAchievementUnlock('Melt Crew (Studying with others)');
        }
    },

    async leaveActiveRoom() {
        if (!AppState.activeRoomId) return;
        await this.syncPresence(false);
        AppState.activeRoomId = null;

        if (this.activeRoomUsersListener) {
            this.activeRoomUsersListener(); // Unsubscribe
        }

        DOM.activeRoomContainer.classList.add('hidden');
        DOM.noRoomActive.classList.remove('hidden');
        this.bindLobbyList();
    },

    async syncPresence(isJoining) {
        if (!AppState.currentUser || !AppState.activeRoomId) return;
        const userRef = doc(db, "study_rooms", AppState.activeRoomId, "presence", AppState.currentUser.uid);
        
        if (isJoining) {
            await setDoc(userRef, {
                uid: AppState.currentUser.uid,
                displayName: AppState.currentUser.displayName,
                photoURL: AppState.currentUser.photoURL,
                isFocusing: AppState.isCounting,
                lastHeartbeat: new Date().getTime()
            });
        } else {
            await deleteDoc(userRef);
        }
        await this.recalculateRoomCount();
    },

    async recalculateRoomCount() {
        if (!AppState.activeRoomId) return;
        // Simple counter update placeholder (recalculates actively on snapshots inside Firebase Firestore)
    },

    bindRoomPresenceListener(roomId) {
        const presenceCol = collection(db, "study_rooms", roomId, "presence");
        this.activeRoomUsersListener = onSnapshot(presenceCol, (snapshot) => {
            DOM.roomUsersGrid.innerHTML = "";
            let count = 0;
            snapshot.forEach((uDoc) => {
                const u = uDoc.data();
                count++;
                const userCard = document.createElement('div');
                userCard.className = `room-user-card ${u.isFocusing ? 'focusing' : ''}`;
                userCard.innerHTML = `
                    <img src="${u.photoURL || 'https://via.placeholder.com/48'}" alt="User Avatar">
                    <strong>${u.displayName.split(" ")[0]}</strong>
                    <span class="user-status-dot">${u.isFocusing ? 'Focusing 🧊' : 'Idle'}</span>
                `;
                DOM.roomUsersGrid.appendChild(userCard);
            });
            // Update counter record globally inside parent
            setDoc(doc(db, "study_rooms", roomId), { usersCount: count }, { merge: true });
        });
    }
};

// --- VISUAL PRESENTATION RENDERING ENGINES ---
const UIRenderer = {
    updateTimerString(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        const display = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        DOM.timeDisplayString.textContent = display;
        document.title = `[${display}] IceFocus`;
    },

    updateSimulationGraphics(progressFraction) {
        if (progressFraction <= 0) {
            DOM.iceCubeWrapper.style.opacity = '0';
            DOM.iceCubeWrapper.style.transform = 'scale(0)';
            DOM.iceCubeWrapper.style.filter = 'blur(10px)';
        } else {
            DOM.iceCubeWrapper.style.opacity = '1';
            DOM.iceCubeWrapper.style.filter = `blur(${(1 - progressFraction) * 2}px)`;
            const scaleFactor = 0.15 + (progressFraction * 0.85); 
            DOM.iceCubeWrapper.style.transform = `scale(${scaleFactor})`;
            
            const cubeFaces = document.querySelectorAll('.face');
            const targetBorderRadius = `${Math.min(50, (1 - progressFraction) * 60)}px`;
            cubeFaces.forEach(face => {
                face.style.borderRadius = targetBorderRadius;
            });
        }

        const puddleHeight = (1 - progressFraction) * 48;
        DOM.waterPuddle.style.height = `${puddleHeight}%`;

        const totalCircumference = 2 * Math.PI * 185;
        const offset = totalCircumference * (1 - progressFraction);
        DOM.progressRingCircle.style.strokeDashoffset = offset;
    },

    triggerDripAnimation() {
        const drip = document.createElement('div');
        drip.classList.add('water-drip');
        drip.style.left = `${Math.floor(Math.random() * 50) + 115}px`; 
        DOM.dripEmitter.appendChild(drip);
        
        AudioEngine.playDrip();
        setTimeout(() => drip.remove(), 750);
    },

    cycleQuote() {
        DOM.motivationalQuote.classList.remove('animate-fade');
        void DOM.motivationalQuote.offsetWidth;
        const idx = Math.floor(Math.random() * AppState.quotesList.length);
        DOM.motivationalQuote.textContent = `"${AppState.quotesList[idx]}"`;
        DOM.motivationalQuote.classList.add('animate-fade');
    },

    renderDashboardMetrics() {
        const m = AppState.userMetrics;
        
        DOM.statTodayTime.textContent = `${m.todayTime}m`;
        DOM.statWeeklyTime.textContent = `${Math.floor(m.weeklyTime / 60)}h ${m.weeklyTime % 60}m`;
        DOM.statCurrentStreak.textContent = `${m.currentStreak} Days`;
        DOM.statBestStreak.textContent = `${m.bestStreak} Days`;

        const goalMinutes = AppState.dailyGoalHours * 60;
        const progressPct = Math.min(100, Math.floor((m.todayTime / goalMinutes) * 100));
        DOM.goalProgressBarFill.style.width = `${progressPct}%`;
        DOM.goalProgressText.textContent = `${progressPct}% completed today`;

        const badgeElements = DOM.badgesGrid.querySelectorAll('.badge-item');
        badgeElements.forEach(badge => {
            const badgeId = badge.getAttribute('data-badge');
            if (m.unlockedBadges.includes(badgeId)) {
                badge.classList.remove('locked');
            } else {
                badge.classList.add('locked');
            }
        });
    },

    showToast(message) {
        DOM.toastNotification.textContent = message;
        DOM.toastNotification.classList.remove('hidden');
        AudioEngine.playNotification();
        setTimeout(() => DOM.toastNotification.classList.add('hidden'), 4000);
    },

    showAchievementUnlock(title) {
        DOM.achievementTitle.textContent = title;
        DOM.achievementPopup.classList.remove('hidden');
        setTimeout(() => DOM.achievementPopup.classList.add('hidden'), 5000);
    }
};

// --- CORE SYSTEM PROCESSING OPERATIONS ENGINE ---
const CoreTimerController = {
    setDuration(minutes) {
        if (AppState.isCounting) return;
        AppState.durationSeconds = minutes * 60;
        AppState.timeRemaining = AppState.durationSeconds;
        UIRenderer.updateTimerString(AppState.timeRemaining);
        UIRenderer.updateSimulationGraphics(1.0);
        DOM.resetBtn.setAttribute('disabled', 'true');
        DOM.successSplash.classList.add('hidden');
        
        AppState.flag5mNotified = false;
        AppState.flag1mNotified = false;
    },

    start() {
        AudioEngine.init();
        if (AppState.isCounting) return;
        
        AppState.isCounting = true;
        DOM.startPauseBtn.textContent = "Pause Session";
        DOM.startPauseBtn.classList.remove('btn-primary');
        DOM.startPauseBtn.classList.add('btn-secondary');
        DOM.resetBtn.removeAttribute('disabled');

        if (Notification.permission === "default") {
            Notification.requestPermission();
        }

        AppState.timerIntervalId = setInterval(() => {
            AppState.timeRemaining--;
            UIRenderer.updateTimerString(AppState.timeRemaining);
            
            const calculatedFraction = AppState.timeRemaining / AppState.durationSeconds;
            UIRenderer.updateSimulationGraphics(calculatedFraction);

            const dripInterval = calculatedFraction > 0.5 ? 4 : 2;
            if (AppState.timeRemaining % dripInterval === 0 && AppState.timeRemaining > 0) {
                UIRenderer.triggerDripAnimation();
            }

            CoreTimerController.checkMilestoneNotifications();

            if (AppState.timeRemaining <= 0) {
                CoreTimerController.completeSessionSequence();
            }
        }, 1000);

        AppState.quoteIntervalId = setInterval(() => {
            UIRenderer.cycleQuote();
        }, 90000);

        // Update presence states across co-working sockets
        StudyRoomsManager.syncPresence(true);
    },

    pause() {
        if (!AppState.isCounting) return;
        AppState.isCounting = false;
        DOM.startPauseBtn.textContent = "Resume Focus";
        DOM.startPauseBtn.classList.remove('btn-secondary');
        DOM.startPauseBtn.classList.add('btn-primary');
        clearInterval(AppState.timerIntervalId);
        clearInterval(AppState.quoteIntervalId);
        
        StudyRoomsManager.syncPresence(true); // Sync presence as idle
    },

    reset() {
        this.pause();
        AppState.timeRemaining = AppState.durationSeconds;
        UIRenderer.updateTimerString(AppState.timeRemaining);
        UIRenderer.updateSimulationGraphics(1.0);
        DOM.startPauseBtn.textContent = "Start Session";
        DOM.resetBtn.setAttribute('disabled', 'true');
        DOM.successSplash.classList.add('hidden');
        AppState.flag5mNotified = false;
        AppState.flag1mNotified = false;
    },

    checkMilestoneNotifications() {
        const minsLeft = Math.floor(AppState.timeRemaining / 60);
        const secsLeft = AppState.timeRemaining % 60;

        if (minsLeft === 5 && secsLeft === 0 && !AppState.flag5mNotified) {
            AppState.flag5mNotified = true;
            this.sendSystemAlert("5 Minutes Remaining!", "Ice structures are getting thin.");
        }
    },

    sendSystemAlert(title, text) {
        UIRenderer.showToast(`${title} ${text}`);
        if (Notification.permission === "granted") {
            new Notification(title, { body: text });
        }
    },

    completeSessionSequence() {
        this.pause();
        DOM.successSplash.classList.remove('hidden');
        AudioEngine.playSuccess();
        this.sendSystemAlert("Session Complete! 🎉", "Great work!");

        const minsLogged = Math.ceil(AppState.durationSeconds / 60);
        const m = AppState.userMetrics;

        m.todayTime += minsLogged;
        m.weeklyTime += minsLogged;
        m.monthlyTime += minsLogged;
        m.totalSessions += 1;
        
        // Dynamic streak adjustments
        const todayStr = new Date().toDateString();
        if (m.lastActiveTimestamp !== todayStr) {
            m.currentStreak += 1;
            m.lastActiveTimestamp = todayStr;
        } else if (m.currentStreak === 0) {
            m.currentStreak = 1;
        }

        if (m.currentStreak > m.bestStreak) {
            m.bestStreak = m.currentStreak;
        }

        LocalStorageEngine.save(m);
        CoreTimerController.evaluateGamificationBadges(m);
        UIRenderer.renderDashboardMetrics();

        // Direct push state up to Google Firestore instance
        CloudSyncManager.pushLocalUserDataToCloud();

        AppState.currentSessionIndex++;
        DOM.sessionCounterTag.textContent = `Session #${AppState.currentSessionIndex}`;
    },

    evaluateGamificationBadges(m) {
        const targetChecks = [
            { id: 'first_session', condition: m.totalSessions >= 1, title: 'First Session Completed!' },
            { id: 'two_hours', condition: m.weeklyTime >= 120, title: 'Deep River (2 Hours Passed)' },
            { id: 'seven_streak', condition: m.currentStreak >= 7, title: '7-Day Concentration Peak!' }
        ];

        targetChecks.forEach(badge => {
            if (badge.condition && !m.unlockedBadges.includes(badge.id)) {
                m.unlockedBadges.push(badge.id);
                LocalStorageEngine.save(m);
                UIRenderer.showAchievementUnlock(badge.title);
            }
        });
    }
};

// --- FIREBASE ACCOUNT MANAGEMENT ---
// --- FIREBASE ACCOUNT MANAGEMENT ---
const AuthController = {
    init() {
        onAuthStateChanged(auth, (user) => {
            if (user) {
                AppState.currentUser = user;
                DOM.loginBtn.classList.add('hidden');
                DOM.userProfile.classList.remove('hidden');
                DOM.userAvatar.src = user.photoURL || "https://via.placeholder.com/32";
                DOM.userName.textContent = user.displayName.split(" ")[0];
                
                UIRenderer.showToast(`Logged in as ${user.displayName}`);
                CloudSyncManager.fetchUserDataFromCloud(user);
            } else {
                AppState.currentUser = null;
                DOM.loginBtn.classList.remove('hidden');
                DOM.userProfile.classList.add('hidden');
            }
        });

        DOM.loginBtn.addEventListener('click', async () => {
            AudioEngine.playClick();
            try {
                await signInWithPopup(auth, provider);
            } catch (error) {
                // TEMPORARY DIAGNOSTIC ALERT:
                alert("🚨 FIREBASE AUTH ERROR!\n\nCode: " + error.code + "\nMessage: " + error.message);
                console.error("Auth popup closed: ", error);
            }
        });

        DOM.logoutBtn.addEventListener('click', async () => {
            AudioEngine.playClick();
            if (AppState.activeRoomId) {
                await StudyRoomsManager.leaveActiveRoom();
            }
            await signOut(auth);
            UIRenderer.showToast("Signed out successfully.");
        });
    }
};

// --- SYSTEM INTERACTIVE EVENT LISTENERS ---
function initEventBindings() {
    DOM.heroStartBtn.addEventListener('click', () => {
        AudioEngine.playClick();
        document.getElementById('timer-section').scrollIntoView({ behavior: 'smooth' });
    });

    DOM.themeToggle.addEventListener('click', () => {
        AudioEngine.playClick();
        const currentTheme = document.documentElement.getAttribute('data-theme');
        if (currentTheme === 'dark') {
            document.documentElement.removeAttribute('data-theme');
            DOM.sunIcon.classList.remove('hidden');
            DOM.moonIcon.classList.add('hidden');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            DOM.sunIcon.classList.add('hidden');
            DOM.moonIcon.classList.remove('hidden');
        }
    });

    DOM.timePresets.forEach(btn => {
        btn.addEventListener('click', (e) => {
            AudioEngine.playClick();
            DOM.timePresets.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            const mins = parseInt(e.target.getAttribute('data-mins'), 10);
            CoreTimerController.setDuration(mins);
        });
    });

    DOM.applyCustomTime.addEventListener('click', () => {
        AudioEngine.playClick();
        const val = parseInt(DOM.customTimeInput.value, 10);
        if (val >= 1 && val <= 720) {
            DOM.timePresets.forEach(b => b.classList.remove('active'));
            CoreTimerController.setDuration(val);
        }
    });

    DOM.dailyGoalSelect.addEventListener('change', (e) => {
        AppState.dailyGoalHours = parseInt(e.target.value, 10);
        UIRenderer.renderDashboardMetrics();
    });

    DOM.startPauseBtn.addEventListener('click', () => {
        AudioEngine.playClick();
        if (AppState.isCounting) {
            CoreTimerController.pause();
        } else {
            CoreTimerController.start();
        }
    });

    DOM.resetBtn.addEventListener('click', () => {
        AudioEngine.playClick();
        CoreTimerController.reset();
    });

    // Room Creation triggers
    DOM.createRoomBtn.addEventListener('click', () => {
        AudioEngine.playClick();
        StudyRoomsManager.createRoom();
    });

    DOM.leaveRoomBtn.addEventListener('click', () => {
        AudioEngine.playClick();
        StudyRoomsManager.leaveActiveRoom();
    });

    DOM.fullscreenToggleBtn.addEventListener('click', () => {
        AudioEngine.playClick();
        if (!document.body.classList.contains('deep-focus-active')) {
            document.body.classList.add('deep-focus-active');
            if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen();
            }
        } else {
            document.body.classList.remove('deep-focus-active');
            if (document.exitFullscreen) {
                document.exitFullscreen().catch(()=>{});
            }
        }
    });

    DOM.ambientRows.forEach(row => {
        const soundType = row.getAttribute('data-sound');
        const toggleBtn = row.querySelector('.ambient-toggle-btn');
        const volSlider = row.querySelector('.ambient-volume');

        toggleBtn.addEventListener('click', () => {
            AudioEngine.init();
            if (row.classList.contains('playing')) {
                row.classList.remove('playing');
                toggleBtn.textContent = "Play";
                AudioEngine.stopAmbient(soundType);
            } else {
                row.classList.add('playing');
                toggleBtn.textContent = "Stop";
                AudioEngine.startAmbient(soundType, parseFloat(volSlider.value));
            }
        });

        volSlider.addEventListener('input', (e) => {
            AudioEngine.adjustVolume(soundType, parseFloat(e.target.value));
        });
    });

    document.addEventListener('keydown', (e) => {
        if (document.activeElement === DOM.customTimeInput || document.activeElement === DOM.newRoomName) return;
        const key = e.key.toLowerCase();
        if (e.code === "Space" || key === " ") {
            e.preventDefault();
            DOM.startPauseBtn.click();
        }
    });
}

// --- OPTIMIZED BACKGROUND PARTICLES CANVAS ENGINE ---
const ParticleSystemEngine = {
    canvas: null,
    ctx: null,
    pointsArray: [],
    maxPoints: 15,

    init() {
        this.canvas = DOM.particleCanvas;
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());

        for (let i = 0; i < this.maxPoints; i++) {
            this.pointsArray.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: Math.random() * 3 + 1,
                opacity: Math.random() * 0.2 + 0.1,
                speedY: -(Math.random() * 0.2 + 0.05)
            });
        }
        this.animateLoop();
    },

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },

    animateLoop() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        const isDark = document.documentElement.hasAttribute('data-theme');
        this.ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 122, 255, 0.08)';

        for (let i = 0; i < this.maxPoints; i++) {
            const p = this.pointsArray[i];
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fill();

            p.y += p.speedY;
            if (p.y < -10) {
                p.y = this.canvas.height + 10;
                p.x = Math.random() * this.canvas.width;
            }
        }
        requestAnimationFrame(() => this.animateLoop());
    }
};

// --- INITIALIZE APPLICATION ENGINE ---
window.addEventListener('DOMContentLoaded', () => {
    AppState.init();
    AuthController.init();
    initEventBindings();
    ParticleSystemEngine.init();
    StudyRoomsManager.init();
    CloudSyncManager.bindGlobalLeaderboard();
    
    CoreTimerController.setDuration(25);
    UIRenderer.renderDashboardMetrics();
});