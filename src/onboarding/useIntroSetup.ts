import { useAuth } from '@/auth/AuthProvider';
import { useExternalAccess } from '@/external/ExternalAccessProvider';
import { useClubSetup } from '@/hooks/useClubSetup';
import { useMyClubs } from '@/hooks/useMyClubs';
import { useOwnMembership } from '@/hooks/useOwnMembership';
import { useWards } from '@/hooks/useWards';

/**
 * Setup progress for the introduction (Wave 17 M4): only for a signed-in member of the active club who manages it
 * (`club_info:write`, the endpoint's own gate); guardians and external logins never ask. Everybody else gets
 * `setup: null`, so the introduction keeps its three cards.
 */
export function useIntroSetup() {
  const { isAuthenticated } = useAuth();
  const { activeClub } = useMyClubs();
  const { guardianOnly } = useWards();
  const { reduced: externalRole } = useExternalAccess();
  const clubId = isAuthenticated && activeClub && !guardianOnly && !externalRole ? activeClub.clubId : null;
  const { can } = useOwnMembership(clubId);
  const result = useClubSetup(clubId, !!clubId && can('club_info:write'));
  const setup = result.status === 'ready' || result.status === 'error' ? result.setup : null;
  return { clubId, setup, dismissed: result.dismissed, reload: result.reload, patch: result.patch };
}
