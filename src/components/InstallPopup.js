import React, { useState, useEffect } from 'react';
import './InstallPopup.css';
import { X, Share } from 'lucide-react';

const InstallPopup = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showAndroidPrompt, setShowAndroidPrompt] = useState(false);
  const [showIosPrompt, setShowIosPrompt] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check if user previously dismissed
    const dismissed = localStorage.getItem('installPromptDismissed');
    if (dismissed === 'true') {
      setIsDismissed(true);
      return;
    }

    // --- ANDROID / CHROME handler ---
    const handleBeforeInstallPrompt = (e) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      // Update UI notify the user they can install the PWA
      setShowAndroidPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // --- IOS / SAFARI handler ---
    // Detects if device is on iOS 
    const isIos = () => {
      const userAgent = window.navigator.userAgent.toLowerCase();
      return /iphone|ipad|ipod/.test(userAgent);
    };
    // Detects if device is in standalone mode
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    if (isIos() && !isStandalone) {
      setShowIosPrompt(true);
    }

    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      // Show the install prompt
      deferredPrompt.prompt();
      // Wait for the user to respond to the prompt
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to the install prompt: ${outcome}`);
      // We've used the prompt, and can't use it again, throw it away
      setDeferredPrompt(null);
      setShowAndroidPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowAndroidPrompt(false);
    setShowIosPrompt(false);
    setIsDismissed(true);
    localStorage.setItem('installPromptDismissed', 'true');
  };

  if (isDismissed) return null;

  if (!showAndroidPrompt && !showIosPrompt) return null;

  return (
    <div className="install-popup-overlay">
      <div className="install-popup-container position-relative">
        <button className="install-popup-close" onClick={handleDismiss} aria-label="Close">
          <X size={20} />
        </button>
        <div className="install-popup-content mb-3">
          <img src="/logoo.jpg" alt="App Logo" className="install-popup-logo" />
          <div className="install-popup-text">
            <h3>Install companyApp</h3>
            {showAndroidPrompt && (
              <p>Add to your home screen for a fast, full-screen mobile app experience.</p>
            )}
            {showIosPrompt && (
              <p className="d-flex flex-wrap align-items-center gap-1">
                Install on iPhone/iPad: tap <Share size={14} className="mx-1" color="#fbbf24" /> and select <strong style={{ color: "#fbbf24" }}>"Add to Home Screen"</strong>.
              </p>
            )}
          </div>
        </div>
        {showAndroidPrompt && (
          <button className="install-popup-btn" onClick={handleInstallClick}>
            Install App
          </button>
        )}
      </div>
    </div>
  );
};

export default InstallPopup;
