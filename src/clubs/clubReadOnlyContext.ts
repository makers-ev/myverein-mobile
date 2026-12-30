import { createContext } from 'react';

/**
 * ISO instant of the active club's scheduled deletion (Wave 18), null when none. Provided by `ActiveClubProvider`;
 * kept in a dependency-free module so shared UI primitives can read it without pulling in the API/storage layer.
 */
export const ClubDeletionScheduledContext = createContext<string | null>(null);
