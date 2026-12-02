import React from 'react';
import LegalDocumentLayout from './LegalDocumentLayout';

/** Provider details live once, in the website's imprint; the app shows the contact and links there. */
export default function ImprintScreen() {
    return <LegalDocumentLayout keyPrefix="legal.imprint" sectionCount={2} showPlaceholderNotice={false} externalLink="https://myverein.space/imprint" />;
}
