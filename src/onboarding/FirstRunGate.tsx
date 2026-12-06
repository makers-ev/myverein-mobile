import React, { useEffect, useRef, useState } from 'react';

import AcceptTosModal from '@/legal/AcceptTosModal';
import { hasAcceptedTos, setTosAccepted } from '@/legal/tosAcceptanceStorage';
import IntroModal from '@/onboarding/IntroModal';
import { hasSeenIntro, hasSeenSetupIntro, setIntroSeen, setSetupIntroSeen } from '@/onboarding/introSeenStorage';
import { useIntroSetup } from '@/onboarding/useIntroSetup';

/**
 * First-run dialogs (terms of service, then the introduction), mounted once next to the tab bar so they show
 * on whatever screen the app opens first. Before Wave 14 they lived on the guest home screen only, so a person who
 * reinstalled the app while still signed in (the app then opens on Heute) never saw either. Never two blocking modals
 * at once: the introduction waits for the terms. Renders nothing otherwise.
 *
 * Wave 17 M4 (decision D7): in a newly founded club (`introPending` of `GET /clubs/:id/setup`) the introduction opens once more,
 * on the card "Einrichtung", even though `intro-seen` (global per device) is set; closing it sends `PATCH {introSeen: true}`.
 * A person who never saw the introduction gets the whole tour from the first card, with the extra card. A per-club marker on the
 * device (`setup-intro-seen.<clubId>`) is written on close, so it never opens twice when the PATCH fails; the PATCH is then repeated
 * quietly the next time the flag is still set.
 */
export default function FirstRunGate() {
  const [tosVisible, setTosVisible] = useState(false);
  const [tosResolved, setTosResolved] = useState(false);
  const [introVisible, setIntroVisible] = useState(false);
  const [startAtSetup, setStartAtSetup] = useState(false);
  const { clubId, setup, dismissed, reload, patch } = useIntroSetup();
  // Clubs whose pending intro was already opened (or is being closed) in this session; the server flag follows with the PATCH.
  const handledClubs = useRef<Set<string>>(new Set());

  const maybeShowIntro = () => {
    hasSeenIntro().then((seen) => {
      if (!seen) setIntroVisible(true);
    });
  };

  useEffect(() => {
    hasAcceptedTos().then((accepted) => {
      if (!accepted) setTosVisible(true);
      else maybeShowIntro();
      setTosResolved(true);
    });
  }, []);

  const pending = setup?.introPending === true;
  useEffect(() => {
    if (!pending || !clubId || !tosResolved || tosVisible || introVisible || handledClubs.current.has(clubId)) return;
    let alive = true;
    void Promise.all([hasSeenSetupIntro(clubId), hasSeenIntro()]).then(([seenHere, seen]) => {
      if (!alive || handledClubs.current.has(clubId)) return;
      handledClubs.current.add(clubId);
      if (seenHere) {
        // Shown before, the flag just did not reach the server: catch up without opening anything.
        void patch({ introSeen: true });
        return;
      }
      setStartAtSetup(seen);
      setIntroVisible(true);
    });
    return () => {
      alive = false;
    };
  }, [pending, clubId, tosResolved, tosVisible, introVisible, patch]);

  return (
    <>
      <AcceptTosModal
        visible={tosVisible}
        onAccept={() => {
          void setTosAccepted();
          setTosVisible(false);
          maybeShowIntro();
        }}
      />
      <IntroModal
        visible={introVisible}
        setup={setup}
        setupDismissed={dismissed}
        startAtSetup={startAtSetup}
        onReloadSetup={() => void reload()}
        onRestoreChecklist={() => patch({ dismissed: false })}
        onClose={() => {
          void setIntroSeen(true);
          setIntroVisible(false);
          setStartAtSetup(false);
          if (pending && clubId) {
            handledClubs.current.add(clubId);
            void setSetupIntroSeen(clubId).then(() => patch({ introSeen: true }));
          }
        }}
      />
    </>
  );
}
