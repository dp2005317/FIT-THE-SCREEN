const MODES = {
  ORIGINAL: 'Original',
  FIT_WIDTH: 'Fit Width',
  FIT_HEIGHT: 'Fit Height',
  SMART_FILL: 'Smart Fill',
  ULTRAWIDE: '21:9 Zoom'
};

let currentMode = MODES.SMART_FILL;
let isEnabled = true;

let videoElement = null;
let uiContainer = null;
let toggleButton = null;
let modeButton = null;
let hideUiTimeout = null;

const modesList = [MODES.SMART_FILL, MODES.ULTRAWIDE, MODES.FIT_WIDTH, MODES.FIT_HEIGHT, MODES.ORIGINAL];

function showUI() {
  if (uiContainer) {
    uiContainer.classList.add('show-ui');
    clearTimeout(hideUiTimeout);
    hideUiTimeout = setTimeout(() => {
      if (uiContainer && !uiContainer.matches(':hover')) {
        uiContainer.classList.remove('show-ui');
      }
    }, 3000);
  }
}

document.addEventListener('mousemove', () => {
  showUI();
});

chrome.storage.local.get(['cinematicMode', 'cinematicEnabled'], (result) => {
  if (result.cinematicMode) currentMode = result.cinematicMode;
  if (result.cinematicEnabled !== undefined) isEnabled = result.cinematicEnabled;
  applyVideoFit();
});

chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local') {
    if (changes.cinematicEnabled !== undefined) isEnabled = changes.cinematicEnabled.newValue;
    if (changes.cinematicMode !== undefined) currentMode = changes.cinematicMode.newValue;
    updateUI();
    applyVideoFit();
  }
});

function saveSettings() {
  chrome.storage.local.set({ cinematicMode: currentMode, cinematicEnabled: isEnabled });
}

function updateUI() {
  if (toggleButton) {
    toggleButton.textContent = isEnabled ? 'Fit: ON' : 'Fit: OFF';
    toggleButton.classList.toggle('active', isEnabled);
  }
  if (modeButton) modeButton.textContent = currentMode;
}

function detectVideo() {
  const videos = Array.from(document.querySelectorAll('video'));
  if (videos.length === 0) return;
  
  let bestVideo = videos[0];
  let maxArea = 0;
  for (const v of videos) {
    const rect = v.getBoundingClientRect();
    const area = rect.width * rect.height;
    if (area > maxArea) {
      maxArea = area;
      bestVideo = v;
    }
  }

  if (videoElement !== bestVideo) {
    if (videoElement) {
      videoElement.removeEventListener('loadedmetadata', applyVideoFit);
      videoElement.removeEventListener('playing', applyVideoFit);
      videoElement.classList.remove('fts-active-video');
      videoElement.style.removeProperty('object-fit');
      videoElement.style.removeProperty('transform');
    }
    videoElement = bestVideo;
    videoElement.addEventListener('loadedmetadata', applyVideoFit);
    videoElement.addEventListener('playing', applyVideoFit);
  }
}

function createUI() {
  if (document.querySelector('.yt-cinematic-container')) return;

  uiContainer = document.createElement('div');
  uiContainer.className = 'yt-cinematic-container';

  toggleButton = document.createElement('button');
  toggleButton.className = 'yt-cinematic-btn';
  toggleButton.onclick = (e) => {
    e.stopPropagation();
    isEnabled = !isEnabled;
    saveSettings();
  };

  modeButton = document.createElement('button');
  modeButton.className = 'yt-cinematic-btn';
  modeButton.onclick = (e) => {
    e.stopPropagation();
    const currentIndex = modesList.indexOf(currentMode);
    currentMode = modesList[(currentIndex + 1) % modesList.length];
    
    if (currentMode !== MODES.ORIGINAL && !isEnabled) {
      isEnabled = true;
    }
    saveSettings();
  };

  uiContainer.appendChild(toggleButton);
  uiContainer.appendChild(modeButton);
  
  attachUIToCorrectContainer();
  
  updateUI();
  showUI();
}

function attachUIToCorrectContainer() {
  if (!uiContainer || !videoElement) return;
  
  let targetContainer = document.fullscreenElement || videoElement.parentElement;
  
  // Cannot append HTML directly inside a <video> tag
  if (targetContainer && targetContainer.tagName.toLowerCase() === 'video') {
    targetContainer = targetContainer.parentElement;
  }
  
  if (targetContainer && uiContainer.parentElement !== targetContainer) {
    // Ensure the container can hold an absolute positioned child
    if (window.getComputedStyle(targetContainer).position === 'static') {
      targetContainer.style.position = 'relative';
    }
    targetContainer.appendChild(uiContainer);
  }
}

function applyVideoFit() {
  detectVideo();
  if (!videoElement) return;

  if (!isEnabled || currentMode === MODES.ORIGINAL) {
    document.body.classList.remove('fit-the-screen-enabled');
    videoElement.classList.remove('fts-active-video');
    videoElement.style.removeProperty('object-fit');
    videoElement.style.removeProperty('transform');
    return;
  }

  document.body.classList.add('fit-the-screen-enabled');
  videoElement.classList.add('fts-active-video');

  const videoWidth = videoElement.videoWidth;
  const videoHeight = videoElement.videoHeight;
  
  if (!videoWidth || !videoHeight) return;

  const rect = videoElement.getBoundingClientRect();
  const containerW = rect.width || window.innerWidth;
  const containerH = rect.height || window.innerHeight;

  const videoRatio = videoWidth / videoHeight;
  const containerRatio = containerW / containerH;

  attachUIToCorrectContainer();

  let objectFitMode = 'cover';
  let transformValue = 'none';

  if (currentMode === MODES.FIT_WIDTH) {
    objectFitMode = containerRatio > videoRatio ? 'cover' : 'contain';
  } else if (currentMode === MODES.FIT_HEIGHT) {
    objectFitMode = containerRatio > videoRatio ? 'contain' : 'cover';
  } else if (currentMode === MODES.ULTRAWIDE) {
    objectFitMode = 'cover';
    // Zoom by ~1.33x to fill a 16:9 screen with a 21:9 video (removes hardcoded letterboxing)
    transformValue = 'scale(1.333)';
  }

  videoElement.style.setProperty('object-fit', objectFitMode, 'important');
  videoElement.style.setProperty('transform', transformValue, 'important');
}

const observer = new MutationObserver(() => {
  detectVideo();
  if (videoElement && !document.querySelector('.yt-cinematic-container')) {
    createUI();
  }
});

observer.observe(document.body, { childList: true, subtree: true });

window.addEventListener('resize', applyVideoFit);
document.addEventListener('fullscreenchange', () => {
  applyVideoFit();
  showUI();
});

setInterval(() => {
  detectVideo();
  if (videoElement && !document.querySelector('.yt-cinematic-container')) {
    createUI();
  }
}, 2000);

setTimeout(() => {
  detectVideo();
  if (videoElement) {
    createUI();
    applyVideoFit();
  }
}, 1000);

document.addEventListener('keydown', (e) => {
  const tag = e.target.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;

  showUI();

  const key = e.key.toLowerCase();

  if (key === 'a') {
    isEnabled = !isEnabled;
    saveSettings();
  } else if (key === 's') {
    const currentIndex = modesList.indexOf(currentMode);
    currentMode = modesList[(currentIndex + 1) % modesList.length];
    if (currentMode !== MODES.ORIGINAL && !isEnabled) isEnabled = true;
    saveSettings();
  } else if (key === 'f') {
    setTimeout(applyVideoFit, 100);
    setTimeout(applyVideoFit, 500);
  }
});
