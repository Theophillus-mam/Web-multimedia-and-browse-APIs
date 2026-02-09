// ============================================
// PART A: Audio File Loading and Playback
// ============================================

const audioPlayer = document.getElementById('audioPlayer');
const audioFileInput = document.getElementById('audioFile');
const audioFileName = document.getElementById('audioFileName');
const saveNameButton = document.getElementById('saveName')
const playBtn = document.getElementById('playBtn');
const pauseBtn = document.getElementById('pauseBtn');
const stopBtn = document.getElementById('stopBtn');
const volumeSlider = document.getElementById('volumeSlider');
const volumeLabel = document.getElementById('volumeLabel');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const debugConsole = document.getElementById('debugConsole');
const dropZone = document.getElementById('dropZone');

const videoPlayer = document.getElementById('videoPlayer');
const videoFileInput = document.getElementById('videoFile');
const videoFileName = document.getElementById('videoFileName');

// Preferences display elements
const prefSongName = document.getElementById('prefSongName');
const prefVolume = document.getElementById('prefVolume');
const prefStatus = document.getElementById('prefStatus');
const clearPrefsBtn = document.getElementById('clearPrefsBtn');

// ============================================
// UTILITY: Debug Logger
// ============================================

function logDebug(message, type = 'info') {
    const debugMsg = document.createElement('div');
    debugMsg.className = `debug-message ${type}`;
    debugMsg.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    debugConsole.appendChild(debugMsg);
    debugConsole.scrollTop = debugConsole.scrollHeight;
    console.log(`[${type.toUpperCase()}] ${message}`);
}

// ============================================
// UTILITY: Notification System
// ============================================

function showNotification(message, type = 'info', duration = 4000) {
    const container = document.getElementById('notificationContainer');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    // Add appropriate icon based on type
    let iconClass = '';
    switch(type) {
        case 'success':
            iconClass = 'fa-check-circle';
            break;
        case 'error':
            iconClass = 'fa-exclamation-circle';
            break;
        case 'warning':
            iconClass = 'fa-exclamation-triangle';
            break;
        case 'info':
            iconClass = 'fa-info-circle';
            break;
        case 'offline':
            iconClass = 'fa-wifi-off';
            break;
        default:
            iconClass = 'fa-check-circle';
    }
    
    notification.innerHTML = `
        <i class="fa-solid ${iconClass} notification-icon"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(notification);
    
    // Auto remove after duration
    if (duration > 0) {
        setTimeout(() => {
            notification.classList.add('exit');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, duration);
    }
    
    return notification;
}

// ============================================
// PART A: Audio File Selection and Loading
// ============================================

audioFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const fileName = file.name;
        audioFileName.textContent = fileName;
        
        // Create object URL for the file
        const fileURL = URL.createObjectURL(file);
        audioPlayer.src = fileURL;
        
        // Automatically save to preferences
        saveUserPreference('lastSongName', fileName);
        
        logDebug(`Audio file loaded: ${fileName}`, 'success');
    } else {
        audioFileName.textContent = 'No file selected';
        logDebug('Audio file selection cancelled', 'warning');
    }
});

saveNameButton.addEventListener('click', async()=>{
    if(audioFileInput.files.length === 0){
        alert('Please select an audio file first.')
        return;
    }

    const fileName = audioFileInput.files[0].name;

    try {
        const handle = await window.showSaveFilePicker({
            suggestedName: 'saved_audio_filename.txt',
            types: [{
                description: 'Text Files',
                accept: {'text/plain': ['.txt']},
            }],
        });

        const writable = await handle.createWritable();

        await writable.write(fileName);

        // Save to localStorage
        localStorage.setItem('savedSongName', fileName);
        logDebug(`Song name saved to localStorage: ${fileName}`, 'success');

        alert(`Successfully saved the name: '${fileName}' to a local file`)
    } catch (err) {
        console.error('Error saving file name:', err)
        if(err.name !== 'AbortError'){
            alert('Failed to save the file name. Check the console for details.')
        }
    }
})

// ============================================
// PART A: Audio Playback Controls
// ============================================

playBtn.addEventListener('click', () => {
    audioPlayer.play();
    logDebug('Audio playback started', 'success');
});

pauseBtn.addEventListener('click', () => {
    audioPlayer.pause();
    logDebug('Audio playback paused', 'info');
});

stopBtn.addEventListener('click', () => {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    logDebug('Audio playback stopped', 'info');
});

// Clear preferences button
if (clearPrefsBtn) {
    clearPrefsBtn.addEventListener('click', clearAllPreferences);
}

// Volume control
volumeSlider.addEventListener('input', (e) => {
    const volume = e.target.value;
    audioPlayer.volume = volume / 100;
    volumeLabel.textContent = volume + '%';
    
    // Save volume preference
    saveUserPreference('volume', volume);
});

// Update time display
audioPlayer.addEventListener('timeupdate', () => {
    currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
});

audioPlayer.addEventListener('loadedmetadata', () => {
    durationEl.textContent = formatTime(audioPlayer.duration);
});

// ============================================
// PART C: Video File Selection and Playback
// ============================================

videoFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const fileName = file.name;
        videoFileName.textContent = fileName;
        
        // Create object URL for the video file
        const fileURL = URL.createObjectURL(file);
        videoPlayer.src = fileURL;
        
        logDebug(`Video file loaded: ${fileName}`, 'success');
    } else {
        videoFileName.textContent = 'No file selected';
        logDebug('Video file selection cancelled', 'warning');
    }
});

// ============================================
// PART D: Drag and Drop Support
// ============================================

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('drag-over');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        
        if (file.type.startsWith('audio/')) {
            audioFileName.textContent = file.name;
            const fileURL = URL.createObjectURL(file);
            audioPlayer.src = fileURL;
            
            // Save to preferences
            saveUserPreference('lastSongName', file.name);
            
            logDebug(`Audio file dragged and loaded: ${file.name}`, 'success');
            
            // Auto play
            setTimeout(() => {
                audioPlayer.play();
                logDebug('Auto-play triggered', 'success');
            }, 500);
        } else if (file.type.startsWith('video/')) {
            videoFileName.textContent = file.name;
            const fileURL = URL.createObjectURL(file);
            videoPlayer.src = fileURL;
            logDebug(`Video file dragged and loaded: ${file.name}`, 'success');
        } else {
            logDebug(`Invalid file type: ${file.type}`, 'error');
        }
    }
});

// ============================================
// PART B: Geolocation API
// ============================================

function initGeolocation() {
    const locationInfo = document.getElementById('locationStatus');
    
    if (navigator.geolocation) {
        logDebug('Geolocation API is supported', 'info');
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const latitude = position.coords.latitude.toFixed(6);
                const longitude = position.coords.longitude.toFixed(6);
                const accuracy = position.coords.accuracy.toFixed(2);
                
                locationInfo.innerHTML = `
                    <strong>Your Location:</strong><br>
                    Latitude: ${latitude} | Longitude: ${longitude}<br>
                    Accuracy: ±${accuracy}m
                `;
                
                logDebug(`Location obtained: ${latitude}, ${longitude}`, 'success');
            },
            (error) => {
                let errorMessage = '';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Location permission denied by user';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Location information unavailable';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'Location request timeout';
                        break;
                    default:
                        errorMessage = 'Unknown location error';
                }
                
                locationInfo.textContent = errorMessage;
                logDebug(`Geolocation error: ${errorMessage}`, 'warning');
            }
        );
    } else {
        locationInfo.textContent = 'Geolocation not supported by this browser';
        logDebug('Geolocation API not supported', 'error');
    }
}

// ============================================
// UTILITY: Format Time Helper
// ============================================

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

// ============================================
// UTILITY: Service Worker Registration
// ============================================

function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            // Register service worker with a scope limited to this folder
            navigator.serviceWorker.register('./service-worker.js', { scope: './' })
                .then((registration) => {
                    logDebug('Service Worker registered successfully (scoped to project folder)', 'success');
                })
                .catch((error) => {
                    logDebug(`Service Worker registration failed: ${error.message}`, 'warning');
                });
        });
    } else {
        logDebug('Service Worker not supported in this browser', 'warning');
    }
}

// ============================================
// UTILITY: Offline Detection
// ============================================

function setupOfflineDetection() {
    window.addEventListener('online', () => {
        logDebug('You are now online', 'success');
        showNotification('✓ Connection restored - Online mode', 'success', 3000);
    });

    window.addEventListener('offline', () => {
        logDebug('You are now offline - App will continue to work with cached data', 'warning');
        showNotification('⚠ Offline mode - Using cached data and saved preferences', 'offline', 0);
    });

    // Log initial connectivity status and show notification
    if (navigator.onLine) {
        logDebug('Network connection active', 'info');
        showNotification('✓ Online - App ready', 'info', 2000);
    } else {
        logDebug('Offline mode - using cached data', 'warning');
        showNotification('⚠ Offline mode - Using cached data and saved preferences', 'offline', 0);
    }
}

// ============================================
// UTILITY: User Preferences Management
// ============================================

function saveUserPreference(key, value) {
    try {
        const preferences = JSON.parse(localStorage.getItem('userPreferences')) || {};
        preferences[key] = value;
        localStorage.setItem('userPreferences', JSON.stringify(preferences));
        console.log(`Preference saved: ${key} = ${value}`);
        
        // Show success notification
        let message = '';
        if (key === 'lastSongName') {
            message = `✓ Song saved: ${value}`;
        } else if (key === 'volume') {
            message = `✓ Volume saved: ${value}%`;
        } else {
            message = `✓ Setting saved`;
        }
        showNotification(message, 'success', 3000);
        logDebug(`Data saved: ${message}`, 'success');
        
        updatePreferencesDisplay();
    } catch (error) {
        console.error('Error saving user preference:', error);
        showNotification('✗ Failed to save data', 'error', 3000);
        logDebug(`Error saving preference: ${error.message}`, 'error');
    }
}

function getUserPreference(key, defaultValue) {
    try {
        const preferences = JSON.parse(localStorage.getItem('userPreferences')) || {};
        return preferences[key] !== undefined ? preferences[key] : defaultValue;
    } catch (error) {
        console.error('Error retrieving user preference:', error);
        return defaultValue;
    }
}

function updatePreferencesDisplay() {
    const lastSongName = getUserPreference('lastSongName', null);
    const volume = getUserPreference('volume', null);
    
    if (prefSongName) {
        prefSongName.textContent = lastSongName || '-';
    }
    
    if (prefVolume) {
        prefVolume.textContent = volume ? `${volume}%` : '-';
    }
    
    if (prefStatus) {
        if (lastSongName || volume) {
            prefStatus.textContent = '✓ Saved';
            prefStatus.style.color = '#4caf50';
        } else {
            prefStatus.textContent = 'Not saved';
            prefStatus.style.color = '#999';
        }
    }
}

function clearAllPreferences() {
    if (confirm('Are you sure you want to clear all saved preferences? This cannot be undone.')) {
        try {
            localStorage.removeItem('userPreferences');
            audioFileName.textContent = 'No file selected';
            volumeSlider.value = 70;
            audioPlayer.volume = 0.7;
            volumeLabel.textContent = '70%';
            updatePreferencesDisplay();
            logDebug('All preferences cleared', 'warning');
        } catch (error) {
            console.error('Error clearing preferences:', error);
            logDebug('Failed to clear preferences', 'error');
        }
    }
}

function loadUserPreferences() {
    // Load last selected song name
    const lastSongName = getUserPreference('lastSongName', null);
    if (lastSongName) {
        audioFileName.textContent = lastSongName;
        logDebug(`Loaded last selected song: ${lastSongName}`, 'success');
    }
    
    // Load last volume setting
    const savedVolume = getUserPreference('volume', 70);
    volumeSlider.value = savedVolume;
    audioPlayer.volume = savedVolume / 100;
    volumeLabel.textContent = savedVolume + '%';
    logDebug(`Restored volume: ${savedVolume}%`, 'info');
    
    // Show notification if data was loaded
    const preferences = JSON.parse(localStorage.getItem('userPreferences')) || {};
    if (Object.keys(preferences).length > 0) {
        showNotification('✓ Preferences restored from storage', 'info', 2500);
        logDebug('Data loaded from storage', 'success');
    }
    
    // Update the preferences display
    updatePreferencesDisplay();
}

// Keep for backward compatibility
function loadSavedSongInfo() {
    loadUserPreferences();
}

// ============================================
// Initialization
// ============================================

window.addEventListener('DOMContentLoaded', () => {
    logDebug('DOM Content Loaded', 'info');
    registerServiceWorker();
    setupOfflineDetection();
    initGeolocation();
    loadUserPreferences();
    
    logDebug('User preferences restored', 'success');
});

// ============================================
// PART E: Debugging - Error Handling
// ============================================

window.addEventListener('error', (event) => {
    logDebug(`JavaScript Error: ${event.message} at line ${event.lineno}`, 'error');
});

audioPlayer.addEventListener('error', (e) => {
    const errorMessages = {
        1: 'MEDIA_ERR_ABORTED: Fetching was aborted',
        2: 'MEDIA_ERR_NETWORK: Network error',
        3: 'MEDIA_ERR_DECODE: Decoding error',
        4: 'MEDIA_ERR_SRC_NOT_SUPPORTED: Source not supported'
    };
    
    const errorCode = audioPlayer.error.code;
    const errorMsg = errorMessages[errorCode] || 'Unknown error';
    logDebug(`Audio Error: ${errorMsg}`, 'error');
});

videoPlayer.addEventListener('error', (e) => {
    const errorMessages = {
        1: 'MEDIA_ERR_ABORTED: Fetching was aborted',
        2: 'MEDIA_ERR_NETWORK: Network error',
        3: 'MEDIA_ERR_DECODE: Decoding error',
        4: 'MEDIA_ERR_SRC_NOT_SUPPORTED: Source not supported'
    };
    
    if (videoPlayer.error) {
        const errorCode = videoPlayer.error.code;
        const errorMsg = errorMessages[errorCode] || 'Unknown error';
        logDebug(`Video Error: ${errorMsg}`, 'error');
    }
});

// Monitor network activity
audioPlayer.addEventListener('loadstart', () => {
    logDebug('Audio loading started', 'info');
});

audioPlayer.addEventListener('loadeddata', () => {
    logDebug('Audio data loaded', 'success');
});

audioPlayer.addEventListener('canplay', () => {
    logDebug('Audio can play', 'success');
});

videoPlayer.addEventListener('loadstart', () => {
    logDebug('Video loading started', 'info');
});

videoPlayer.addEventListener('loadeddata', () => {
    logDebug('Video data loaded', 'success');
});

videoPlayer.addEventListener('canplay', () => {
    logDebug('Video can play', 'success');
});

logDebug('Script initialized - Ready to use', 'success');
