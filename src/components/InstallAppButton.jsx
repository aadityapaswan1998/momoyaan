import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

function installInstructions() {
  const isAppleTouchDevice =
    /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  if (isAppleTouchDevice) {
    return 'Open Momoyaan in Safari, tap Share, then choose Add to Home Screen.';
  }
  if (/Android/i.test(navigator.userAgent)) {
    return 'In Chrome, open the menu (⋮) and choose Install app or Add to Home screen.';
  }
  return 'Open your browser menu and choose Install Momoyaan or Install app.';
}

export default function InstallAppButton({ onInstall }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);

  useEffect(() => {
    const displayMode = window.matchMedia('(display-mode: standalone)');
    const updateInstalledState = () => {
      setInstalled(displayMode.matches || navigator.standalone === true);
    };
    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setInstructionsOpen(false);
    };

    updateInstalledState();
    displayMode.addEventListener('change', updateInstalledState);
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      displayMode.removeEventListener('change', updateInstalledState);
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  async function handleInstall() {
    onInstall?.();
    if (!deferredPrompt) {
      setInstructionsOpen(true);
      return;
    }

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setInstalled(true);
    } catch (error) {
      console.error('Unable to start the Momoyaan install prompt.', error);
      setInstructionsOpen(true);
    } finally {
      setDeferredPrompt(null);
    }
  }

  if (installed) return null;

  return (
    <>
      <button className="install-app-button" type="button" onClick={handleInstall}>
        <Download size={15} />
        Install app
      </button>
      {instructionsOpen && (
        <div
          className="install-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setInstructionsOpen(false);
          }}
        >
          <section
            className="install-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-dialog-heading"
          >
            <button
              className="install-dialog-close"
              type="button"
              aria-label="Close install instructions"
              onClick={() => setInstructionsOpen(false)}
            >
              <X size={19} />
            </button>
            <p className="section-kicker">MOMOYAAN ON YOUR DEVICE</p>
            <h2 id="install-dialog-heading">Take Momoyaan with you.</h2>
            <p>{installInstructions()}</p>
            <button
              className="button button-primary"
              type="button"
              onClick={() => setInstructionsOpen(false)}
            >
              Got it
            </button>
          </section>
        </div>
      )}
    </>
  );
}
