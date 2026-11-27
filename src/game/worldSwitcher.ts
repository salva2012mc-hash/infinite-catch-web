export type WorldId = 'river' | 'underworld' | 'sky';

export type WorldOptionState = 'active' | 'available' | 'locked';

export type WorldSwitchResolution = 'noop' | 'travel' | 'open_unlock_modal';

export interface WorldSwitchCheckParams {
  targetWorld: WorldId;
  currentWorld: WorldId;
  underworldUnlocked: boolean;
  skyUnlocked?: boolean;
  isWalkingScene: boolean;
  isTransitioningWorld: boolean;
  tutorialStep: number;
}

export function getWorldOptionState(
  targetWorld: WorldId,
  currentWorld: WorldId,
  underworldUnlocked: boolean,
  _skyUnlocked = false
): WorldOptionState {
  if (targetWorld === 'underworld' && !underworldUnlocked) {
    return 'locked';
  }
  if (targetWorld === 'sky') {
    return 'locked';
  }
  if (currentWorld === targetWorld) {
    return 'active';
  }
  return 'available';
}

export function resolveWorldSwitchAction(
  params: WorldSwitchCheckParams
): WorldSwitchResolution {
  if (
    params.targetWorld === 'sky' ||
    params.tutorialStep > 0 ||
    params.isWalkingScene ||
    params.isTransitioningWorld
  ) {
    return 'noop';
  }

  const state = getWorldOptionState(
    params.targetWorld,
    params.currentWorld,
    params.underworldUnlocked,
    Boolean(params.skyUnlocked)
  );

  if (state === 'active') {
    return 'noop';
  }
  if (state === 'locked') {
    return 'open_unlock_modal';
  }
  return 'travel';
}

export interface WorldOptionMeta {
  label: string;
  lockBadge: string;
  statusLabel: string;
  ariaLabel: string;
  title: string;
}

export function getWorldOptionCopy(
  targetWorld: WorldId,
  state: WorldOptionState,
  lang: 'en' | 'es'
): WorldOptionMeta {
  if (targetWorld === 'river') {
    const label = lang === 'en' ? 'River' : 'Río';
    const statusLabel =
      state === 'active'
        ? lang === 'en'
          ? 'Active'
          : 'Activo'
        : lang === 'en'
          ? 'Available'
          : 'Disponible';
    const title =
      state === 'active'
        ? lang === 'en'
          ? 'Icy River & Dock (Active)'
          : 'Río y Muelle (Activo)'
        : lang === 'en'
          ? 'Travel back to the Icy River & Dock'
          : 'Volver al Río y Muelle';
    return {
      label,
      lockBadge: '',
      statusLabel,
      ariaLabel: `${label} · ${statusLabel}`,
      title,
    };
  }

  if (targetWorld === 'sky') {
    const label = lang === 'en' ? 'Sky' : 'Cielo';
    const lockBadge = 'Coming Soon';
    const statusLabel = lang === 'en' ? 'Coming Soon' : 'Coming Soon';
    return {
      label,
      lockBadge,
      statusLabel,
      ariaLabel: `${label} · ${statusLabel}`,
      title:
        lang === 'en'
          ? 'Sky Sanctuary — Coming Soon (Next update)'
          : 'Santuario del Cielo — Coming Soon (Próxima actualización)',
    };
  }

  const label = lang === 'en' ? 'Underworld' : 'Inframundo';
  if (state === 'locked') {
    const lockBadge = lang === 'en' ? 'Lv.10' : 'Nv.10';
    const statusLabel = lang === 'en' ? 'Locked' : 'Bloqueado';
    const title =
      lang === 'en'
        ? 'Underworld locked — Reach and claim Level 10 in the Reward Road'
        : 'Inframundo bloqueado — Alcanza y reclama el Nivel 10 en el Camino de Recompensas';
    return {
      label,
      lockBadge,
      statusLabel,
      ariaLabel: `${label} · ${statusLabel} (${lockBadge})`,
      title,
    };
  }

  if (state === 'active') {
    const statusLabel = lang === 'en' ? 'Active' : 'Activo';
    return {
      label,
      lockBadge: '',
      statusLabel,
      ariaLabel: `${label} · ${statusLabel}`,
      title: lang === 'en' ? 'Underworld (Active)' : 'Inframundo (Activo)',
    };
  }

  const statusLabel = lang === 'en' ? 'Available' : 'Disponible';
  return {
    label,
    lockBadge: '',
    statusLabel,
    ariaLabel: `${label} · ${statusLabel}`,
    title:
      lang === 'en'
        ? 'Travel to the Underworld'
        : 'Viajar al Inframundo',
  };
}
