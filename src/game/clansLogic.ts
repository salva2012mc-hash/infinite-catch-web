import { ALL_FISH } from './pokemonData';
import { FORBIDDEN_WORDS, normalizeForProfanity } from './friendsLogic';

export const MAX_CLAN_MEMBERS = 30;

export type ClanRole = 'president' | 'vice_president' | 'member';

export type ClanEmblemFrame =
  | 'platinum'
  | 'gold'
  | 'ice'
  | 'abyss'
  | 'emerald'
  | 'crimson';

export const CLAN_EMBLEM_FRAMES: ClanEmblemFrame[] = [
  'gold',
  'platinum',
  'ice',
  'abyss',
  'emerald',
  'crimson',
];

export const DEFAULT_CLAN_ICON_ID = 'gold_1';

export interface ClanRecord {
  id: string;
  name: string;
  nameLower: string;
  description: string;
  iconId: string;
  presidentUid: string;
  presidentUsername: string;
  memberCount: number;
  totalCatches: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ClanMemberRecord {
  ownerUid: string;
  clanId: string;
  username: string;
  avatar: string;
  role: ClanRole;
  catches: number;
  hasOgTitle?: boolean;
  joinedAtMs: number;
  updatedAtMs: number;
}

export function parseClanIconId(iconId: string | undefined | null): {
  frame: ClanEmblemFrame;
  speciesId: number;
} {
  if (typeof iconId === 'string') {
    const parts = iconId.trim().split('_');
    if (parts.length === 2) {
      const frameRaw = parts[0] as ClanEmblemFrame;
      const speciesIdRaw = Number(parts[1]);
      const validFrame = CLAN_EMBLEM_FRAMES.includes(frameRaw)
        ? frameRaw
        : 'gold';
      const validSpecies = ALL_FISH.some((f) => f.id === speciesIdRaw)
        ? speciesIdRaw
        : ALL_FISH[0].id;
      return { frame: validFrame, speciesId: validSpecies };
    }
  }
  return { frame: 'gold', speciesId: ALL_FISH[0].id };
}

export function buildClanIconId(
  frame: ClanEmblemFrame,
  speciesId: number
): string {
  const safeFrame = CLAN_EMBLEM_FRAMES.includes(frame) ? frame : 'gold';
  const safeSpecies = ALL_FISH.some((f) => f.id === speciesId)
    ? speciesId
    : ALL_FISH[0].id;
  return `${safeFrame}_${safeSpecies}`;
}

export function validateClanName(
  rawName: string,
  lang: 'en' | 'es' = 'es'
): { valid: boolean; cleanName: string; nameLower: string; error?: string } {
  const cleanName = rawName.trim().replace(/\s+/g, ' ');
  if (cleanName.length < 3 || cleanName.length > 24) {
    return {
      valid: false,
      cleanName,
      nameLower: cleanName.toLowerCase(),
      error:
        lang === 'en'
          ? 'Clan name must be between 3 and 24 characters.'
          : 'El nombre del clan debe tener entre 3 y 24 caracteres.',
    };
  }
  if (!/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ _.-]+$/.test(cleanName)) {
    return {
      valid: false,
      cleanName,
      nameLower: cleanName.toLowerCase(),
      error:
        lang === 'en'
          ? 'Use only letters, numbers, spaces, hyphens, or dots.'
          : 'Usa solo letras, números, espacios, guiones o puntos.',
    };
  }
  if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/.test(cleanName)) {
    return {
      valid: false,
      cleanName,
      nameLower: cleanName.toLowerCase(),
      error:
        lang === 'en'
          ? 'Clan name must include at least one letter.'
          : 'El nombre del clan debe incluir al menos una letra.',
    };
  }
  const normalized = normalizeForProfanity(cleanName);
  const words = normalized.split(/[\s_.-]+/);
  const collapsed = normalized.replace(/[\s_.-]+/g, '');
  for (const bad of FORBIDDEN_WORDS) {
    const cleanBad = bad.replace(/\s+/g, '');
    if (words.some((w) => w === bad || w === cleanBad)) {
      return {
        valid: false,
        cleanName,
        nameLower: cleanName.toLowerCase(),
        error:
          lang === 'en'
            ? 'Inappropriate words are not allowed in clan names.'
            : 'No se permiten palabras malsonantes en el nombre del clan.',
      };
    }
    if (
      cleanBad.length >= 4 &&
      (normalized.includes(bad) || collapsed.includes(cleanBad))
    ) {
      return {
        valid: false,
        cleanName,
        nameLower: cleanName.toLowerCase(),
        error:
          lang === 'en'
            ? 'Inappropriate words are not allowed in clan names.'
            : 'No se permiten palabras malsonantes en el nombre del clan.',
      };
    }
  }
  return { valid: true, cleanName, nameLower: cleanName.toLowerCase() };
}

export function validateClanDescription(
  rawDesc: string,
  lang: 'en' | 'es' = 'es'
): { valid: boolean; cleanDescription: string; error?: string } {
  const cleanDescription = rawDesc.trim().replace(/\s+/g, ' ');
  if (cleanDescription.length > 140) {
    return {
      valid: false,
      cleanDescription,
      error:
        lang === 'en'
          ? 'Description must be 140 characters or fewer.'
          : 'La descripción no puede superar los 140 caracteres.',
    };
  }
  const normalized = normalizeForProfanity(cleanDescription);
  const words = normalized.split(/[\s_.,!?-]+/);
  for (const bad of FORBIDDEN_WORDS) {
    const cleanBad = bad.replace(/\s+/g, '');
    if (words.some((w) => w === bad || w === cleanBad)) {
      return {
        valid: false,
        cleanDescription,
        error:
          lang === 'en'
            ? 'Inappropriate words are not allowed in clan descriptions.'
            : 'No se permiten palabras malsonantes en la descripción del clan.',
      };
    }
  }
  return { valid: true, cleanDescription };
}

export function canEditClanInfo(role: ClanRole | null | undefined): boolean {
  return role === 'president' || role === 'vice_president';
}

export function canPromoteToVicePresident(
  actorRole: ClanRole | null | undefined,
  targetRole: ClanRole
): boolean {
  return actorRole === 'president' && targetRole === 'member';
}

export function canDemoteVicePresident(
  actorRole: ClanRole | null | undefined,
  targetRole: ClanRole
): boolean {
  return actorRole === 'president' && targetRole === 'vice_president';
}

export function canTransferPresidency(
  actorRole: ClanRole | null | undefined,
  actorUid: string,
  targetUid: string
): boolean {
  return actorRole === 'president' && Boolean(targetUid) && actorUid !== targetUid;
}

export function canKickClanMember(
  actorRole: ClanRole | null | undefined,
  actorUid: string,
  targetRole: ClanRole,
  targetUid: string
): boolean {
  if (!actorRole || !targetUid || actorUid === targetUid) return false;
  if (actorRole === 'president') {
    return targetRole === 'vice_president' || targetRole === 'member';
  }
  if (actorRole === 'vice_president') {
    return targetRole === 'member';
  }
  return false;
}

export function canLeaveClan(
  role: ClanRole | null | undefined,
  memberCount: number
): { allowed: boolean; disbandsClan: boolean; reason?: 'must_transfer_presidency' } {
  if (!role) return { allowed: false, disbandsClan: false };
  if (role === 'president') {
    if (memberCount <= 1) {
      return { allowed: true, disbandsClan: true };
    }
    return {
      allowed: false,
      disbandsClan: false,
      reason: 'must_transfer_presidency',
    };
  }
  return { allowed: true, disbandsClan: false };
}

export function canJoinClan(
  clan: Pick<ClanRecord, 'memberCount'>,
  currentUserClanId: string | null
): boolean {
  if (currentUserClanId) return false;
  return clan.memberCount < MAX_CLAN_MEMBERS;
}

export function calculateClanTotalCatches(
  members: Array<Pick<ClanMemberRecord, 'catches'>>
): number {
  let total = 0;
  for (const member of members) {
    const val = Number(member.catches);
    if (Number.isFinite(val) && val > 0) {
      total += Math.floor(val);
    }
  }
  return total;
}

export function sortClansByTotalCatches(clans: ClanRecord[]): ClanRecord[] {
  return [...clans].sort((a, b) => {
    const diff = (b.totalCatches || 0) - (a.totalCatches || 0);
    if (diff !== 0) return diff;
    const countDiff = (b.memberCount || 0) - (a.memberCount || 0);
    if (countDiff !== 0) return countDiff;
    return a.name.localeCompare(b.name);
  });
}

const ROLE_ORDER: Record<ClanRole, number> = {
  president: 0,
  vice_president: 1,
  member: 2,
};

export function sortClanMembersByRank(
  members: ClanMemberRecord[]
): ClanMemberRecord[] {
  return [...members].sort((a, b) => {
    const roleDiff = ROLE_ORDER[a.role] - ROLE_ORDER[b.role];
    if (roleDiff !== 0) return roleDiff;
    const catchDiff = (b.catches || 0) - (a.catches || 0);
    if (catchDiff !== 0) return catchDiff;
    return a.username.localeCompare(b.username);
  });
}

export function getClanRoleLabel(
  role: ClanRole,
  lang: 'en' | 'es' = 'es'
): string {
  if (role === 'president') {
    return lang === 'en' ? 'President' : 'Presidente';
  }
  if (role === 'vice_president') {
    return lang === 'en' ? 'Vice President' : 'Vicepresidente';
  }
  return lang === 'en' ? 'Member' : 'Miembro';
}
