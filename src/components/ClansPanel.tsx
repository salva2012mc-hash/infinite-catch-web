import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Crown,
  Edit3,
  Fish,
  Home,
  Lock,
  LogOut,
  PlusCircle,
  Search,
  Shield,
  ShieldAlert,
  Trophy,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import { Language, formatNumber, getFishName } from '../game/i18n';
import { ALL_FISH } from '../game/pokemonData';
import {
  CLAN_EMBLEM_FRAMES,
  ClanEmblemFrame,
  ClanMemberRecord,
  ClanRecord,
  MAX_CLAN_MEMBERS,
  buildClanIconId,
  calculateClanTotalCatches,
  canDemoteVicePresident,
  canEditClanInfo,
  canJoinClan,
  canKickClanMember,
  canLeaveClan,
  canPromoteToVicePresident,
  canTransferPresidency,
  getClanRoleLabel,
  parseClanIconId,
  sortClanMembersByRank,
  sortClansByTotalCatches,
} from '../game/clansLogic';
import { ClanEmblemBadge } from './ClanEmblemBadge';

export interface ClansPanelProps {
  lang: Language;
  isGoogleSignedIn: boolean;
  isSigningIn: boolean;
  currentUid: string | null;
  myClan: ClanRecord | null;
  myClanMembers: ClanMemberRecord[];
  topClans: ClanRecord[];
  clanActionError: string | null;
  clanActionSuccess: string | null;
  isSubmittingClanAction: boolean;
  onSignInWithGoogle: () => void;
  onCreateClan: (params: {
    name: string;
    description: string;
    iconId: string;
  }) => Promise<boolean>;
  onUpdateClanInfo: (params: {
    clanId: string;
    name: string;
    description: string;
    iconId: string;
  }) => Promise<boolean>;
  onJoinClan: (clan: ClanRecord) => Promise<void>;
  onLeaveClan: () => Promise<void>;
  onSetMemberRole: (
    member: ClanMemberRecord,
    newRole: 'vice_president' | 'member'
  ) => Promise<void>;
  onTransferPresidency: (member: ClanMemberRecord) => Promise<void>;
  onKickMember: (member: ClanMemberRecord) => Promise<void>;
  onInspectPlayer?: (member: ClanMemberRecord) => void;
  onVisitMemberCabin?: (member: ClanMemberRecord) => void;
  onClearFeedback: () => void;
  onClose: () => void;
}

const FRAME_LABELS: Record<ClanEmblemFrame, { en: string; es: string }> = {
  gold: { en: 'Gold', es: 'Oro' },
  platinum: { en: 'Platinum', es: 'Platino' },
  ice: { en: 'Glacier', es: 'Glaciar' },
  abyss: { en: 'Abyssal', es: 'Abisal' },
  emerald: { en: 'Emerald', es: 'Esmeralda' },
  crimson: { en: 'Inferno', es: 'Infierno' },
};

const ICON_SPECIES_CHOICES = ALL_FISH;

export const ClansPanel: React.FC<ClansPanelProps> = ({
  lang,
  isGoogleSignedIn,
  isSigningIn,
  currentUid,
  myClan,
  myClanMembers,
  topClans,
  clanActionError,
  clanActionSuccess,
  isSubmittingClanAction,
  onSignInWithGoogle,
  onCreateClan,
  onUpdateClanInfo,
  onJoinClan,
  onLeaveClan,
  onSetMemberRole,
  onTransferPresidency,
  onKickMember,
  onInspectPlayer,
  onVisitMemberCabin,
  onClearFeedback,
  onClose,
}) => {
  const [tab, setTab] = useState<'my_clan' | 'explore' | 'top' | 'create'>(
    myClan ? 'my_clan' : 'top'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditingClan, setIsEditingClan] = useState(false);

  // Create form state
  const [createName, setCreateName] = useState('');
  const [createDesc, setCreateDesc] = useState('');
  const [createFrame, setCreateFrame] = useState<ClanEmblemFrame>('gold');
  const [createSpeciesId, setCreateSpeciesId] = useState<number>(ALL_FISH[0].id);

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editFrame, setEditFrame] = useState<ClanEmblemFrame>('gold');
  const [editSpeciesId, setEditSpeciesId] = useState<number>(ALL_FISH[0].id);

  useEffect(() => {
    if (myClan && (tab === 'create' || tab === 'explore')) {
      setTab('my_clan');
    }
    if (!myClan && tab === 'my_clan') {
      setTab('explore');
    }
  }, [myClan?.id]);

  const sortedTopClans = useMemo(() => sortClansByTotalCatches(topClans), [topClans]);

  const filteredExploreClans = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return sortedTopClans;
    return sortedTopClans.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.presidentUsername.toLowerCase().includes(q)
    );
  }, [sortedTopClans, searchTerm]);

  const sortedMembers = useMemo(
    () => sortClanMembersByRank(myClanMembers),
    [myClanMembers]
  );

  const myMemberRecord = useMemo(
    () => sortedMembers.find((m) => m.ownerUid === currentUid) ?? null,
    [sortedMembers, currentUid]
  );
  const myRole = myMemberRecord?.role ?? null;
  const liveClanTotalCatches = useMemo(() => {
    if (sortedMembers.length > 0) {
      return calculateClanTotalCatches(sortedMembers);
    }
    return myClan?.totalCatches ?? 0;
  }, [sortedMembers, myClan?.totalCatches]);

  const openEditForm = () => {
    if (!myClan) return;
    const parsed = parseClanIconId(myClan.iconId);
    setEditName(myClan.name);
    setEditDesc(myClan.description);
    setEditFrame(parsed.frame);
    setEditSpeciesId(parsed.speciesId);
    onClearFeedback();
    setIsEditingClan(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onCreateClan({
      name: createName,
      description: createDesc,
      iconId: buildClanIconId(createFrame, createSpeciesId),
    });
    if (ok) {
      setCreateName('');
      setCreateDesc('');
      setTab('my_clan');
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myClan) return;
    const ok = await onUpdateClanInfo({
      clanId: myClan.id,
      name: editName,
      description: editDesc,
      iconId: buildClanIconId(editFrame, editSpeciesId),
    });
    if (ok) {
      setIsEditingClan(false);
    }
  };

  const leaveCheck = canLeaveClan(myRole, myClan?.memberCount ?? sortedMembers.length);

  return (
    <div className="fixed inset-0 bg-[#0f2942]/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-30 animate-ui-backdrop">
      <div
        data-testid="clans-modal"
        className="w-full max-w-3xl max-h-[92dvh] rounded-2xl bg-gradient-to-b from-[#ffffff] to-[#f8fafc] border-2 border-[#cbd5e1] shadow-2xl flex flex-col overflow-hidden animate-ui-modal-in"
      >
        {/* Header */}
        <div className="shrink-0 px-4 sm:px-5 py-3.5 sm:py-4 bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#0f172a] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-[#c084fc]/40 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-[#fde047]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-lg sm:text-xl leading-tight">
                {lang === 'en' ? 'Clans & Rankings' : 'Clanes y Clasificación'}
              </h2>
              <p className="text-xs font-semibold text-[#c7d2fe] leading-snug">
                {lang === 'en'
                  ? `Up to ${MAX_CLAN_MEMBERS} anglers per clan · Ranked by total fish caught`
                  : `Hasta ${MAX_CLAN_MEMBERS} miembros por clan · Top por peces totales pescados`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close clans' : 'Cerrar clanes'}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs when signed in */}
        {isGoogleSignedIn && (
          <div className="shrink-0 px-3.5 sm:px-5 pt-3 pb-2.5 bg-white border-b border-[#e2e8f0] grid grid-cols-3 gap-2">
            {myClan ? (
              <button
                type="button"
                data-testid="clans-tab-my"
                onClick={() => {
                  setTab('my_clan');
                  onClearFeedback();
                }}
                className={`py-2 px-2.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                  tab === 'my_clan'
                    ? 'bg-[#312e81] text-white shadow-sm'
                    : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]'
                }`}
              >
                {lang === 'en' ? 'My Clan' : 'Mi Clan'}
              </button>
            ) : (
              <button
                type="button"
                data-testid="clans-tab-explore"
                onClick={() => {
                  setTab('explore');
                  onClearFeedback();
                }}
                className={`py-2 px-2.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                  tab === 'explore'
                    ? 'bg-[#0284c7] text-white shadow-sm'
                    : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]'
                }`}
              >
                {lang === 'en' ? 'Join Clan' : 'Unirse'}
              </button>
            )}

            <button
              type="button"
              data-testid="clans-tab-top"
              onClick={() => {
                setTab('top');
                onClearFeedback();
              }}
              className={`py-2 px-2.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5 ${
                tab === 'top'
                  ? 'bg-[#d97706] text-white shadow-sm'
                  : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]'
              }`}
            >
              <Trophy className="w-4 h-4 shrink-0" />
              <span>{lang === 'en' ? 'Top Clans' : 'Top Clanes'}</span>
            </button>

            {myClan ? (
              <button
                type="button"
                data-testid="clans-tab-explore"
                onClick={() => {
                  setTab('explore');
                  onClearFeedback();
                }}
                className={`py-2 px-2.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                  tab === 'explore'
                    ? 'bg-[#0284c7] text-white shadow-sm'
                    : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]'
                }`}
              >
                {lang === 'en' ? 'Browse' : 'Explorar'}
              </button>
            ) : (
              <button
                type="button"
                data-testid="clans-tab-create"
                onClick={() => {
                  setTab('create');
                  onClearFeedback();
                }}
                className={`py-2 px-2.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5 ${
                  tab === 'create'
                    ? 'bg-[#10b981] text-white shadow-sm'
                    : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]'
                }`}
              >
                <PlusCircle className="w-4 h-4 shrink-0" />
                <span>{lang === 'en' ? 'Create' : 'Crear Clan'}</span>
              </button>
            )}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-5 flex flex-col gap-3.5">
          {!isGoogleSignedIn ? (
            <div
              data-testid="clans-google-gate"
              className="my-auto rounded-2xl border-2 border-[#c7d2fe] bg-gradient-to-br from-[#eef2ff] via-white to-[#e0f2fe] p-5 sm:p-7 text-center flex flex-col items-center gap-4 shadow-sm"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#312e81] text-white flex items-center justify-center shadow-md">
                <Lock className="w-7 h-7" />
              </div>
              <div className="max-w-md flex flex-col gap-1.5">
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0f2942]">
                  {lang === 'en'
                    ? 'Google Sign-In Required'
                    : 'Inicio de sesión con Google requerido'}
                </h3>
                <p className="text-sm font-medium text-[#475569] leading-relaxed">
                  {lang === 'en'
                    ? 'Sign in with Google to create a clan, join up to 30 anglers, manage roles, and compete on the Top Clans leaderboard.'
                    : 'Inicia sesión con Google para crear un clan, unirte a clanes de hasta 30 jugadores, gestionar roles y competir en el Top de Clanes.'}
                </p>
              </div>
              <button
                type="button"
                data-testid="clans-google-signin-btn"
                disabled={isSigningIn}
                onClick={onSignInWithGoogle}
                className="px-5 py-3 rounded-xl bg-[#312e81] hover:bg-[#1e1b4b] disabled:opacity-60 text-white font-extrabold text-sm shadow-md flex items-center gap-2.5 cursor-pointer transition-colors"
              >
                <span className="w-5 h-5 rounded-full bg-white text-[#312e81] font-black text-xs flex items-center justify-center">
                  G
                </span>
                <span>
                  {isSigningIn
                    ? lang === 'en'
                      ? 'Connecting...'
                      : 'Conectando...'
                    : lang === 'en'
                      ? 'Sign in with Google'
                      : 'Iniciar sesión con Google'}
                </span>
              </button>
            </div>
          ) : (
            <>
              {clanActionError && (
                <div className="px-3.5 py-2.5 rounded-xl bg-[#fef2f2] border border-[#fca5a5] text-[#b91c1c] text-xs sm:text-sm font-bold flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{clanActionError}</span>
                </div>
              )}
              {clanActionSuccess && (
                <div className="px-3.5 py-2.5 rounded-xl bg-[#ecfdf5] border border-[#6ee7b7] text-[#047857] text-xs sm:text-sm font-bold flex items-start gap-2">
                  <Shield className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{clanActionSuccess}</span>
                </div>
              )}

              {/* MY CLAN VIEW */}
              {tab === 'my_clan' && myClan && (
                <div className="flex flex-col gap-3.5">
                  <div className="rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#312e81] text-white p-4 border-2 border-[#6366f1]/40 shadow-md flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <ClanEmblemBadge iconId={myClan.iconId} size={64} />
                        <div className="min-w-0">
                          <h3 className="font-display font-extrabold text-lg sm:text-xl text-white break-words leading-snug">
                            {myClan.name}
                          </h3>
                          <p className="text-xs sm:text-sm font-medium text-[#cbd5e1] break-words mt-0.5">
                            {myClan.description ||
                              (lang === 'en'
                                ? 'No description yet.'
                                : 'Sin descripción todavía.')}
                          </p>
                        </div>
                      </div>

                      {canEditClanInfo(myRole) && (
                        <button
                          type="button"
                          onClick={openEditForm}
                          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold text-white flex items-center gap-1.5 cursor-pointer shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{lang === 'en' ? 'Edit' : 'Editar'}</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-white/10">
                      <div className="rounded-xl bg-white/10 px-3 py-2">
                        <div className="text-[11px] font-bold text-[#94a3b8]">
                          {lang === 'en' ? 'Total Fish Caught' : 'Peces Totales'}
                        </div>
                        <div className="text-base font-black text-[#fde047] tabular-nums flex items-center gap-1.5 mt-0.5">
                          <Fish className="w-4 h-4 text-[#38bdf8]" />
                          <span>{formatNumber(liveClanTotalCatches, lang)}</span>
                        </div>
                      </div>

                      <div className="rounded-xl bg-white/10 px-3 py-2">
                        <div className="text-[11px] font-bold text-[#94a3b8]">
                          {lang === 'en' ? 'Members' : 'Miembros'}
                        </div>
                        <div className="text-base font-black text-white tabular-nums flex items-center gap-1.5 mt-0.5">
                          <Users className="w-4 h-4 text-[#a5b4fc]" />
                          <span>
                            {sortedMembers.length || myClan.memberCount}/{MAX_CLAN_MEMBERS}
                          </span>
                        </div>
                      </div>

                      <div className="col-span-2 sm:col-span-1 rounded-xl bg-white/10 px-3 py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-[#94a3b8]">
                            {lang === 'en' ? 'Your Role' : 'Tu Rol'}
                          </div>
                          <div className="text-sm font-extrabold text-[#e0f2fe]">
                            {myRole ? getClanRoleLabel(myRole, lang) : '—'}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isSubmittingClanAction || !leaveCheck.allowed}
                          onClick={onLeaveClan}
                          title={
                            !leaveCheck.allowed
                              ? lang === 'en'
                                ? 'Transfer Presidency before leaving'
                                : 'Transfiere la Presidencia antes de salir'
                              : undefined
                          }
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 shrink-0 ${
                            leaveCheck.allowed
                              ? 'bg-[#ef4444]/85 hover:bg-[#dc2626] text-white cursor-pointer'
                              : 'bg-white/10 text-white/40 cursor-not-allowed'
                          }`}
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>
                            {leaveCheck.disbandsClan
                              ? lang === 'en'
                                ? 'Disband'
                                : 'Disolver'
                              : lang === 'en'
                                ? 'Leave'
                                : 'Salir'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {myRole === 'president' && sortedMembers.length > 1 && (
                      <p className="text-[11px] font-semibold text-[#c7d2fe]">
                        {lang === 'en'
                          ? 'Only 1 President per clan. Transfer Presidency to another member before leaving.'
                          : 'Solo puede haber 1 Presidente por clan. Para salir, transfiere primero la Presidencia a otro miembro.'}
                      </p>
                    )}
                  </div>

                  {/* Edit Clan Inline Modal */}
                  {isEditingClan && canEditClanInfo(myRole) && (
                    <form
                      onSubmit={handleEditSubmit}
                      className="rounded-2xl bg-white border-2 border-[#6366f1] p-4 flex flex-col gap-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-display font-extrabold text-sm sm:text-base text-[#0f2942]">
                          {lang === 'en' ? 'Edit Clan Details' : 'Editar Datos del Clan'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setIsEditingClan(false)}
                          className="text-xs font-bold text-[#64748b] hover:text-[#0f2942] cursor-pointer"
                        >
                          {lang === 'en' ? 'Cancel' : 'Cancelar'}
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <ClanEmblemBadge
                          iconId={buildClanIconId(editFrame, editSpeciesId)}
                          size={60}
                        />
                        <div className="flex-1 min-w-0 flex flex-col gap-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            maxLength={24}
                            placeholder={lang === 'en' ? 'Clan name' : 'Nombre del clan'}
                            className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-sm font-bold text-[#0f2942] focus:outline-none focus:border-[#4f46e5]"
                          />
                          <input
                            type="text"
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            maxLength={140}
                            placeholder={
                              lang === 'en' ? 'Clan description' : 'Descripción del clan'
                            }
                            className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-xs sm:text-sm font-medium text-[#334155] focus:outline-none focus:border-[#4f46e5]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-bold text-[#475569]">
                          {lang === 'en' ? 'Emblem Frame' : 'Marco de Insignia'}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {CLAN_EMBLEM_FRAMES.map((frame) => (
                            <button
                              key={frame}
                              type="button"
                              onClick={() => setEditFrame(frame)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer border ${
                                editFrame === frame
                                  ? 'bg-[#312e81] text-white border-[#312e81]'
                                  : 'bg-[#f8fafc] text-[#475569] border-[#cbd5e1]'
                              }`}
                            >
                              {FRAME_LABELS[frame][lang]}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-bold text-[#475569]">
                          {lang === 'en' ? 'Emblem Fish Icon' : 'Pez de la Insignia'}
                        </span>
                        <select
                          value={editSpeciesId}
                          onChange={(e) => setEditSpeciesId(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] bg-white text-xs sm:text-sm font-bold text-[#0f2942]"
                        >
                          {ICON_SPECIES_CHOICES.map((fish) => (
                            <option key={fish.id} value={fish.id}>
                              {getFishName(fish.id, lang)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmittingClanAction}
                        className="px-4 py-2.5 rounded-xl bg-[#312e81] hover:bg-[#1e1b4b] disabled:opacity-60 text-white text-sm font-extrabold cursor-pointer"
                      >
                        {lang === 'en' ? 'Save Changes' : 'Guardar Cambios'}
                      </button>
                    </form>
                  )}

                  {/* Members Roster */}
                  <div className="flex flex-col gap-2">
                    <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#334155]">
                      {lang === 'en' ? 'Clan Members' : 'Miembros del Clan'} (
                      {sortedMembers.length})
                    </h4>
                    {sortedMembers.map((member) => {
                      const canPromote = canPromoteToVicePresident(myRole, member.role);
                      const canDemote = canDemoteVicePresident(myRole, member.role);
                      const canTransfer = canTransferPresidency(
                        myRole,
                        currentUid ?? '',
                        member.ownerUid
                      );
                      const canKick = canKickClanMember(
                        myRole,
                        currentUid ?? '',
                        member.role,
                        member.ownerUid
                      );

                      return (
                        <div
                          key={member.ownerUid}
                          className="rounded-2xl bg-white border border-[#cbd5e1] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-sm"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-10 h-10 rounded-xl bg-[#f1f5f9] border border-[#e2e8f0] flex items-center justify-center text-xl shrink-0">
                              {member.avatar || '🎣'}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onInspectPlayer?.(member)}
                                  className="text-base font-extrabold text-[#0f2942] hover:text-[#0284c7] break-words text-left cursor-pointer"
                                >
                                  {member.username}
                                </button>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-black inline-flex items-center gap-1 ${
                                    member.role === 'president'
                                      ? 'bg-[#fef3c7] text-[#b45309] border border-[#facc15]'
                                      : member.role === 'vice_president'
                                        ? 'bg-[#e0e7ff] text-[#3730a3] border border-[#a5b4fc]'
                                        : 'bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]'
                                  }`}
                                >
                                  {member.role === 'president' && (
                                    <Crown className="w-3 h-3 text-[#d97706]" />
                                  )}
                                  {getClanRoleLabel(member.role, lang)}
                                </span>
                              </div>
                              <div className="text-xs font-bold text-[#0369a1] flex items-center gap-1 mt-0.5 tabular-nums">
                                <Fish className="w-3.5 h-3.5" />
                                <span>
                                  {formatNumber(member.catches, lang)}{' '}
                                  {lang === 'en' ? 'fish' : 'peces'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            {onVisitMemberCabin && member.ownerUid !== currentUid && (
                              <button
                                type="button"
                                onClick={() => onVisitMemberCabin(member)}
                                data-testid={`visit-clan-cabin-${member.username}`}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-800 hover:bg-amber-700 text-amber-100 border border-amber-500/50 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Home className="w-3.5 h-3.5 text-amber-300" />
                                <span>{lang === 'en' ? '3D Cabin' : 'Cabaña 3D'}</span>
                              </button>
                            )}
                            {canPromote && (
                              <button
                                type="button"
                                disabled={isSubmittingClanAction}
                                onClick={() =>
                                  onSetMemberRole(member, 'vice_president')
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-[#e0e7ff] hover:bg-[#c7d2fe] text-[#3730a3] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <ArrowUpCircle className="w-3.5 h-3.5" />
                                <span>{lang === 'en' ? 'Make VP' : 'Ascender VP'}</span>
                              </button>
                            )}
                            {canDemote && (
                              <button
                                type="button"
                                disabled={isSubmittingClanAction}
                                onClick={() => onSetMemberRole(member, 'member')}
                                className="px-2.5 py-1.5 rounded-lg bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#475569] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <ArrowDownCircle className="w-3.5 h-3.5" />
                                <span>{lang === 'en' ? 'Demote' : 'Bajar'}</span>
                              </button>
                            )}
                            {canTransfer && (
                              <button
                                type="button"
                                disabled={isSubmittingClanAction}
                                onClick={() => onTransferPresidency(member)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#fef3c7] hover:bg-[#fde68a] text-[#92400e] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Crown className="w-3.5 h-3.5" />
                                <span>
                                  {lang === 'en' ? 'Make President' : 'Hacer Presidente'}
                                </span>
                              </button>
                            )}
                            {canKick && (
                              <button
                                type="button"
                                disabled={isSubmittingClanAction}
                                onClick={() => onKickMember(member)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#fee2e2] hover:bg-[#fecaca] text-[#b91c1c] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <UserMinus className="w-3.5 h-3.5" />
                                <span>{lang === 'en' ? 'Kick' : 'Expulsar'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TOP CLANS LEADERBOARD */}
              {tab === 'top' && (
                <div className="flex flex-col gap-2.5">
                  <div className="rounded-xl bg-[#fffbeb] border border-[#fcd34d] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#92400e] flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-[#d97706] shrink-0" />
                    <span>
                      {lang === 'en'
                        ? 'Ranked by the total fish caught by all members of each clan.'
                        : 'Clasificación ordenada sumando todos los peces pescados por los miembros de cada clan.'}
                    </span>
                  </div>

                  {sortedTopClans.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white p-6 text-center text-sm font-bold text-[#64748b]">
                      {lang === 'en'
                        ? 'No clans created yet. Be the first!'
                        : 'Todavía no hay clanes creados. ¡Sé el primero!'}
                    </div>
                  ) : (
                    sortedTopClans.map((clan, idx) => {
                      const isMine = myClan?.id === clan.id;
                      const isFull = clan.memberCount >= MAX_CLAN_MEMBERS;
                      const canJoin = canJoinClan(clan, myClan?.id ?? null);
                      return (
                        <div
                          key={clan.id}
                          data-testid={`top-clan-row-${idx}`}
                          className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm ${
                            isMine
                              ? 'bg-[#eef2ff] border-[#6366f1]'
                              : idx === 0
                                ? 'bg-gradient-to-r from-[#fffbeb] to-white border-[#facc15]'
                                : 'bg-white border-[#cbd5e1]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 ${
                                idx === 0
                                  ? 'bg-[#facc15] text-[#451a03]'
                                  : idx === 1
                                    ? 'bg-[#cbd5e1] text-[#0f172a]'
                                    : idx === 2
                                      ? 'bg-[#fdba74] text-[#431407]'
                                      : 'bg-[#f1f5f9] text-[#475569]'
                              }`}
                            >
                              #{idx + 1}
                            </span>
                            <ClanEmblemBadge iconId={clan.iconId} size={52} />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-base font-extrabold text-[#0f2942] break-words leading-snug">
                                  {clan.name}
                                </span>
                                {isMine && (
                                  <span className="px-2 py-0.5 rounded-md bg-[#312e81] text-white text-[10px] font-black">
                                    {lang === 'en' ? 'YOUR CLAN' : 'TU CLAN'}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-semibold text-[#64748b] break-words">
                                {lang === 'en' ? 'President:' : 'Presidente:'}{' '}
                                {clan.presidentUsername} · {clan.memberCount}/{MAX_CLAN_MEMBERS}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                            <div className="text-right">
                              <div className="text-[11px] font-bold text-[#64748b]">
                                {lang === 'en' ? 'Total Fish' : 'Peces Totales'}
                              </div>
                              <div className="text-base font-black text-[#0369a1] tabular-nums inline-flex items-center gap-1">
                                <Fish className="w-4 h-4" />
                                <span>{formatNumber(clan.totalCatches, lang)}</span>
                              </div>
                            </div>

                            {!myClan && (
                              <button
                                type="button"
                                disabled={!canJoin || isSubmittingClanAction}
                                onClick={() => onJoinClan(clan)}
                                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 ${
                                  canJoin
                                    ? 'bg-[#0284c7] hover:bg-[#0369a1] text-white cursor-pointer'
                                    : 'bg-[#e2e8f0] text-[#64748b] cursor-not-allowed'
                                }`}
                              >
                                {isFull
                                  ? lang === 'en'
                                    ? 'Full'
                                    : 'Lleno'
                                  : lang === 'en'
                                    ? 'Join'
                                    : 'Unirse'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* EXPLORE & JOIN CLANS */}
              {tab === 'explore' && (
                <div className="flex flex-col gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={
                        lang === 'en'
                          ? 'Search clans by name or president...'
                          : 'Buscar clanes por nombre o presidente...'
                      }
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#cbd5e1] text-sm font-semibold text-[#0f2942] focus:outline-none focus:border-[#0284c7]"
                    />
                  </div>

                  {filteredExploreClans.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white p-6 text-center text-sm font-bold text-[#64748b]">
                      {lang === 'en'
                        ? 'No matching clans found.'
                        : 'No se encontraron clanes.'}
                    </div>
                  ) : (
                    filteredExploreClans.map((clan) => {
                      const isFull = clan.memberCount >= MAX_CLAN_MEMBERS;
                      const canJoin = canJoinClan(clan, myClan?.id ?? null);
                      return (
                        <div
                          key={clan.id}
                          className="rounded-2xl bg-white border border-[#cbd5e1] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <ClanEmblemBadge iconId={clan.iconId} size={54} />
                            <div className="min-w-0">
                              <h4 className="text-base font-extrabold text-[#0f2942] break-words leading-snug">
                                {clan.name}
                              </h4>
                              <p className="text-xs font-medium text-[#475569] break-words">
                                {clan.description ||
                                  (lang === 'en' ? 'Open fishing clan' : 'Clan de pesca')}
                              </p>
                              <div className="flex flex-wrap items-center gap-3 mt-1 text-xs font-bold text-[#0369a1]">
                                <span>
                                  {clan.memberCount}/{MAX_CLAN_MEMBERS}{' '}
                                  {lang === 'en' ? 'members' : 'miembros'}
                                </span>
                                <span className="tabular-nums inline-flex items-center gap-1">
                                  <Fish className="w-3.5 h-3.5" />
                                  {formatNumber(clan.totalCatches, lang)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {!myClan && (
                            <button
                              type="button"
                              disabled={!canJoin || isSubmittingClanAction}
                              onClick={() => onJoinClan(clan)}
                              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold shrink-0 ${
                                canJoin
                                  ? 'bg-[#0284c7] hover:bg-[#0369a1] text-white cursor-pointer'
                                  : 'bg-[#e2e8f0] text-[#64748b] cursor-not-allowed'
                              }`}
                            >
                              {isFull
                                ? lang === 'en'
                                  ? 'Full (30/30)'
                                  : 'Lleno (30/30)'
                                : lang === 'en'
                                  ? 'Join Clan'
                                  : 'Unirse al Clan'}
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* CREATE CLAN */}
              {tab === 'create' && !myClan && (
                <form
                  onSubmit={handleCreateSubmit}
                  className="rounded-2xl bg-white border border-[#cbd5e1] p-4 sm:p-5 flex flex-col gap-3.5 shadow-sm"
                >
                  <div className="flex items-center gap-3.5">
                    <ClanEmblemBadge
                      iconId={buildClanIconId(createFrame, createSpeciesId)}
                      size={68}
                    />
                    <div className="min-w-0">
                      <h3 className="font-display font-extrabold text-base sm:text-lg text-[#0f2942]">
                        {lang === 'en' ? 'Create a New Clan' : 'Crear un Nuevo Clan'}
                      </h3>
                      <p className="text-xs font-semibold text-[#64748b]">
                        {lang === 'en'
                          ? 'You will be the sole President (max 30 members).'
                          : 'Serás el único Presidente del clan (máximo 30 miembros).'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-extrabold text-[#334155]">
                      {lang === 'en' ? 'Clan Name (3–24 chars)' : 'Nombre del Clan (3–24 caracteres)'}
                    </label>
                    <input
                      type="text"
                      data-testid="create-clan-name-input"
                      value={createName}
                      onChange={(e) => setCreateName(e.target.value)}
                      maxLength={24}
                      placeholder={
                        lang === 'en' ? 'e.g. Frostbite Legends' : 'Ej. Leyendas del Hielo'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5e1] text-sm font-bold text-[#0f2942] focus:outline-none focus:border-[#10b981]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-extrabold text-[#334155]">
                      {lang === 'en' ? 'Description (optional)' : 'Descripción (opcional)'}
                    </label>
                    <input
                      type="text"
                      value={createDesc}
                      onChange={(e) => setCreateDesc(e.target.value)}
                      maxLength={140}
                      placeholder={
                        lang === 'en'
                          ? 'Catching legends together every day'
                          : 'Pescando leyendas juntos cada día'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd5e1] text-sm font-medium text-[#334155] focus:outline-none focus:border-[#10b981]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-extrabold text-[#334155]">
                      {lang === 'en' ? 'Emblem Frame' : 'Marco de Insignia'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {CLAN_EMBLEM_FRAMES.map((frame) => (
                        <button
                          key={frame}
                          type="button"
                          onClick={() => setCreateFrame(frame)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer border ${
                            createFrame === frame
                              ? 'bg-[#312e81] text-white border-[#312e81]'
                              : 'bg-[#f8fafc] text-[#475569] border-[#cbd5e1]'
                          }`}
                        >
                          {FRAME_LABELS[frame][lang]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-extrabold text-[#334155]">
                      {lang === 'en' ? 'Clan Icon Fish' : 'Pez del Icono'}
                    </span>
                    <select
                      value={createSpeciesId}
                      onChange={(e) => setCreateSpeciesId(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#cbd5e1] bg-white text-sm font-bold text-[#0f2942]"
                    >
                      {ICON_SPECIES_CHOICES.map((fish) => (
                        <option key={fish.id} value={fish.id}>
                          {getFishName(fish.id, lang)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    data-testid="create-clan-submit-btn"
                    disabled={isSubmittingClanAction || createName.trim().length < 3}
                    className="px-4 py-3 rounded-xl bg-[#10b981] hover:bg-[#059669] disabled:bg-[#cbd5e1] disabled:text-[#64748b] text-white text-sm font-extrabold cursor-pointer transition-colors"
                  >
                    {isSubmittingClanAction
                      ? lang === 'en'
                        ? 'Creating...'
                        : 'Creando...'
                      : lang === 'en'
                        ? 'Create Clan'
                        : 'Crear Clan'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
