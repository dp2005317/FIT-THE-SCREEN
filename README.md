# Fit The Screen (Chrome Extension)

A premium, cross-platform Chrome Extension that automatically forces any web video to fit your screen perfectly. Eliminate annoying black bars (letterboxing) across YouTube, Netflix, Prime Video, Hotstar, DailyMotion, Facebook, and more!

## ✨ Features
- **Universal Support**: Automatically tracks and binds to the actively playing video on the page, even inside embedded `iframe` players or deep custom full-screen wrappers (like Jio Hotstar).
- **Cinematic Apple UI**: A stunning, unobtrusive floating control menu designed with a modern light-mode "Liquid Glass" aesthetic (featuring deep frost `backdrop-filter` and seamless CSS geometries).
- **Auto-Hiding Interface**: The overlay UI elegantly fades away after 3 seconds of inactivity while you watch.
- **Aspect Ratio Mastery**:
  - **Smart Fill**: Automatically detects and covers the screen without stretching.
  - **21:9 Ultrawide Zoom**: Applies a perfect mathematical zoom (`1.333x`) to intelligently crop out hardcoded black bars from 21:9 cinematic videos playing on a standard 16:9 monitor.
  - **Fit Width / Fit Height**: Force the player to respect explicit axis boundaries.

## ⌨️ Keyboard Shortcuts
- <kbd>A</kbd> - Instantly toggle the Fit extension On / Off.
- <kbd>S</kbd> - Cycle through all available aspect modes.
- <kbd>F</kbd> - Seamlessly syncs alongside native player full-screen.

## 🚀 Installation (Developer Mode)
1. Download or clone this repository to your local machine.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle switch in the top right corner.
4. Click the **Load unpacked** button.
5. Select the repository root folder containing this code.
6. Open any video streaming website and enjoy a pure cinematic viewing experience!

## 🛠️ Built With
- **Manifest V3** for modern Chrome Extension compliance.
- **Vanilla JavaScript (ES6)** & **MutationObservers** for blistering fast DOM tracking.
- **CSS3** utilizing `object-fit: cover` and complex `backdrop-filter` rendering.
