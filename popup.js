document.addEventListener('DOMContentLoaded', () => {
  const toggleEnabled = document.getElementById('toggleEnabled');
  const modeSelect = document.getElementById('modeSelect');

  // Load state
  chrome.storage.local.get(['cinematicEnabled', 'cinematicMode'], (result) => {
    if (result.cinematicEnabled !== undefined) {
      toggleEnabled.checked = result.cinematicEnabled;
    }
    if (result.cinematicMode) {
      modeSelect.value = result.cinematicMode;
    }
  });

  // Save changes
  toggleEnabled.addEventListener('change', () => {
    chrome.storage.local.set({ cinematicEnabled: toggleEnabled.checked });
  });

  modeSelect.addEventListener('change', () => {
    chrome.storage.local.set({ cinematicMode: modeSelect.value });
    
    // Automatically enable if they select a fit mode
    if (modeSelect.value !== 'Original' && !toggleEnabled.checked) {
      toggleEnabled.checked = true;
      chrome.storage.local.set({ cinematicEnabled: true });
    }
  });
});
