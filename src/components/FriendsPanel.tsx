import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Fish,
  Heart,
  Home,
  Lock,
  Search,
  Send,
  ShieldAlert,
  Star,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Language, formatNumber } from '../game/i18n';
import {
  FriendEntry,
  FriendRequestRecord,
  calculateBestFriendScore,
  formatLongTime,
  sortIncomingFriendRequests,
  sortOutgoingFriendRequests,
} from '../game/friendsLogic';
import { CoinIcon } from '../game/CosmeticVisuals';

export interface FriendsPanelProps {
  lang: Language;
  isGoogleSignedIn: boolean;
  isSigningIn: boolean;
  friends: FriendEntry[];
  incomingRequests: FriendRequestRecord[];
  outgoingRequests: FriendRequestRecord[];
  friendActionError: string | null;
  friendActionSuccess: string | null;
  isSubmittingRequest: boolean;
  onSignInWithGoogle: () => void;
  onSendFriendRequest: (username: string) => Promise<void> | void;
  onAcceptFriendRequest: (request: FriendRequestRecord) => Promise<void> | void;
  onRejectFriendRequest: (request: FriendRequestRecord) => Promise<void> | void;
  onCancelOutgoingRequest: (request: FriendRequestRecord) => Promise<void> | void;
  onToggleFavorite: (friend: FriendEntry) => void;
  onRemoveFriend: (friend: FriendEntry) => Promise<void> | void;
  onInspectFriend: (friend: FriendEntry) => void;
  onVisitFriendCabin?: (friend: FriendEntry) => void;
  onClearFeedback: () => void;
  onClose: () => void;
}

export const FriendsPanel: React.FC<FriendsPanelProps> = ({
  lang,
  isGoogleSignedIn,
  isSigningIn,
  friends,
  incomingRequests,
  outgoingRequests,
  friendActionError,
  friendActionSuccess,
  isSubmittingRequest,
  onSignInWithGoogle,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onRejectFriendRequest,
  onCancelOutgoingRequest,
  onToggleFavorite,
  onRemoveFriend,
  onInspectFriend,
  onVisitFriendCabin,
  onClearFeedback,
  onClose,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [sortBy, setSortBy] = useState<'best' | 'money' | 'catches'>('best');
  const [busyId, setBusyId] = useState<string | null>(null);

  const pendingIncoming = useMemo(
    () => sortIncomingFriendRequests(incomingRequests),
    [incomingRequests]
  );
  const pendingOutgoing = useMemo(
    () => sortOutgoingFriendRequests(outgoingRequests),
    [outgoingRequests]
  );

  const sortedFriends = useMemo(() => {
    const list = [...friends];
    if (sortBy === 'best') {
      return list.sort((a, b) => calculateBestFriendScore(b) - calculateBestFriendScore(a));
    }
    if (sortBy === 'money') {
      return list.sort((a, b) => (b.money || 0) - (a.money || 0));
    }
    return list.sort((a, b) => (b.catches || 0) - (a.catches || 0));
  }, [friends, sortBy]);

  const bestFriend = useMemo(() => {
    if (friends.length === 0) return null;
    return [...friends].sort(
      (a, b) => calculateBestFriendScore(b) - calculateBestFriendScore(a)
    )[0];
  }, [friends]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim() || isSubmittingRequest) return;
    await onSendFriendRequest(searchInput);
    setSearchInput('');
  };

  return (
    <div className="fixed inset-0 bg-[#0f2942]/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-30 animate-ui-backdrop">
      <div
        data-testid="friends-modal"
        className="w-full max-w-2xl max-h-[92dvh] rounded-2xl bg-gradient-to-b from-[#ffffff] to-[#f8fafc] border-2 border-[#bae6fd] shadow-2xl flex flex-col overflow-hidden animate-ui-modal-in"
      >
        {/* Header */}
        <div className="shrink-0 px-4 sm:px-5 py-3.5 sm:py-4 bg-gradient-to-r from-[#0c4a6e] via-[#0369a1] to-[#0284c7] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-[#e0f2fe]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-lg sm:text-xl leading-tight">
                {lang === 'en' ? 'Friends & Requests' : 'Amigos y Solicitudes'}
              </h2>
              <p className="text-xs font-semibold text-[#bae6fd] leading-snug">
                {lang === 'en'
                  ? 'Add real Infinite Catch anglers via friend requests'
                  : 'Agrega pescadores reales de Infinite Catch por solicitud'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close friends' : 'Cerrar amigos'}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-5 flex flex-col gap-4">
          {!isGoogleSignedIn ? (
            <div
              data-testid="friends-google-gate"
              className="my-auto rounded-2xl border-2 border-[#bae6fd] bg-gradient-to-br from-[#f0f9ff] via-white to-[#e0f2fe] p-5 sm:p-7 text-center flex flex-col items-center gap-4 shadow-sm"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#0284c7] text-white flex items-center justify-center shadow-md">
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
                    ? 'Sign in with Google to search real players, send or accept friend requests, and sync your friends list across devices.'
                    : 'Inicia sesión con Google para buscar jugadores reales, enviar o aceptar solicitudes de amistad y guardar tus amigos en la nube.'}
                </p>
              </div>
              <button
                type="button"
                data-testid="friends-google-signin-btn"
                disabled={isSigningIn}
                onClick={onSignInWithGoogle}
                className="px-5 py-3 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] disabled:opacity-60 text-white font-extrabold text-sm shadow-md flex items-center gap-2.5 cursor-pointer transition-colors"
              >
                <span className="w-5 h-5 rounded-full bg-white text-[#0284c7] font-black text-xs flex items-center justify-center">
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
              {/* Send Friend Request Box */}
              <div className="rounded-2xl bg-white border border-[#cbd5e1] p-3.5 sm:p-4 shadow-sm flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#0369a1] flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4" />
                    {lang === 'en' ? 'Send Friend Request' : 'Enviar Solicitud de Amistad'}
                  </span>
                  <span className="text-xs font-bold text-[#64748b]">
                    {friends.length} {lang === 'en' ? 'friends' : 'amigos'}
                  </span>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1 min-w-0">
                    <Search className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      data-testid="friend-search-input"
                      value={searchInput}
                      onChange={(e) => {
                        setSearchInput(e.target.value);
                        if (friendActionError || friendActionSuccess) onClearFeedback();
                      }}
                      maxLength={20}
                      placeholder={
                        lang === 'en'
                          ? 'Exact angler name in Infinite Catch...'
                          : 'Nombre exacto del pescador en Infinite Catch...'
                      }
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] text-sm font-semibold text-[#0f2942] placeholder:text-[#94a3b8] focus:outline-none focus:border-[#0284c7] focus:bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    data-testid="friend-send-request-btn"
                    disabled={isSubmittingRequest || !searchInput.trim()}
                    className="px-4 py-2.5 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] disabled:bg-[#cbd5e1] disabled:text-[#64748b] text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {isSubmittingRequest
                        ? lang === 'en'
                          ? 'Checking...'
                          : 'Buscando...'
                        : lang === 'en'
                          ? 'Send Request'
                          : 'Enviar Solicitud'}
                    </span>
                  </button>
                </form>

                {friendActionError && (
                  <div
                    data-testid="friend-request-error"
                    className="px-3 py-2 rounded-xl bg-[#fef2f2] border border-[#fca5a5] text-[#b91c1c] text-xs sm:text-sm font-bold flex items-start gap-2"
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{friendActionError}</span>
                  </div>
                )}
                {friendActionSuccess && (
                  <div
                    data-testid="friend-request-success"
                    className="px-3 py-2 rounded-xl bg-[#ecfdf5] border border-[#6ee7b7] text-[#047857] text-xs sm:text-sm font-bold flex items-start gap-2"
                  >
                    <UserCheck className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{friendActionSuccess}</span>
                  </div>
                )}
              </div>

              {/* Incoming Friend Requests */}
              {pendingIncoming.length > 0 && (
                <section
                  data-testid="incoming-friend-requests"
                  className="rounded-2xl bg-gradient-to-br from-[#eff6ff] to-[#f0f9ff] border-2 border-[#7dd3fc] p-3.5 sm:p-4 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#0369a1] flex items-center gap-1.5">
                      <UserPlus className="w-4 h-4" />
                      {lang === 'en' ? 'Incoming Requests' : 'Solicitudes Recibidas'} (
                      {pendingIncoming.length})
                    </h3>
                  </div>

                  <div className="flex flex-col gap-2">
                    {pendingIncoming.map((req) => (
                      <div
                        key={req.id}
                        data-testid={`incoming-req-${req.fromUid}`}
                        className="rounded-xl bg-white border border-[#bae6fd] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-11 h-11 rounded-xl bg-[#e0f2fe] border border-[#bae6fd] flex items-center justify-center text-2xl shrink-0">
                            {req.fromAvatar || '🎣'}
                          </span>
                          <div className="min-w-0">
                            <p className="text-base font-extrabold text-[#0f2942] break-words leading-snug">
                              {req.fromUsername}
                            </p>
                            <p className="text-xs font-semibold text-[#64748b]">
                              {lang === 'en'
                                ? 'Wants to be your friend'
                                : 'Quiere añadirte como amigo'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={async () => {
                              setBusyId(req.id);
                              try {
                                await onAcceptFriendRequest(req);
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-[#10b981] hover:bg-[#059669] disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                            <span>{lang === 'en' ? 'Accept' : 'Aceptar'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={async () => {
                              setBusyId(req.id);
                              try {
                                await onRejectFriendRequest(req);
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-[#fee2e2] hover:bg-[#fecaca] disabled:opacity-60 text-[#b91c1c] text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                            <span>{lang === 'en' ? 'Reject' : 'Rechazar'}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Outgoing Pending Requests */}
              {pendingOutgoing.length > 0 && (
                <section className="rounded-2xl bg-[#f8fafc] border border-[#e2e8f0] p-3.5 flex flex-col gap-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#64748b]">
                    {lang === 'en' ? 'Sent Requests (Pending)' : 'Solicitudes Enviadas (Pendientes)'}{' '}
                    ({pendingOutgoing.length})
                  </h3>
                  <div className="flex flex-col gap-1.5">
                    {pendingOutgoing.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl bg-white border border-[#e2e8f0] px-3 py-2 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xl shrink-0">{req.toAvatar || '🎣'}</span>
                          <div className="min-w-0">
                            <p className="text-sm sm:text-base font-bold text-[#0f2942] break-words leading-snug">
                              {req.toUsername}
                            </p>
                            <p className="text-[11px] font-semibold text-[#64748b]">
                              {lang === 'en'
                                ? 'Waiting for acceptance'
                                : 'Esperando aceptación'}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busyId === req.id}
                          onClick={async () => {
                            setBusyId(req.id);
                            try {
                              await onCancelOutgoingRequest(req);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#f1f5f9] hover:bg-[#fee2e2] text-[#475569] hover:text-[#b91c1c] text-xs font-bold cursor-pointer shrink-0"
                        >
                          {lang === 'en' ? 'Cancel' : 'Cancelar'}
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Best Friend Spotlight */}
              {bestFriend && (
                <button
                  type="button"
                  onClick={() => onInspectFriend(bestFriend)}
                  className="text-left rounded-2xl bg-gradient-to-r from-[#fef9c3] via-[#fef3c7] to-[#fde68a]/60 border-2 border-[#facc15] p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-sm hover:brightness-[0.99] cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#facc15] flex items-center justify-center text-2xl shrink-0 shadow-sm">
                      {bestFriend.avatar || '🎣'}
                    </div>
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-[#b45309]">
                        <Heart className="w-3.5 h-3.5 fill-[#ef4444] text-[#ef4444]" />
                        <span>{lang === 'en' ? 'Best Friend' : 'Mejor Amigo'}</span>
                      </div>
                      <p className="text-base sm:text-lg font-extrabold text-[#0f2942] break-words leading-snug">
                        {bestFriend.username}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0 text-xs font-extrabold">
                    <span className="inline-flex items-center gap-1 text-[#92400e] tabular-nums">
                      <CoinIcon size={14} />
                      {formatNumber(bestFriend.money, lang)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#0369a1] tabular-nums">
                      <Fish className="w-3.5 h-3.5" />
                      {formatNumber(bestFriend.catches, lang)}
                    </span>
                  </div>
                </button>
              )}

              {/* Friends List & Sort */}
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#334155]">
                    {lang === 'en' ? 'Your Friends' : 'Tus Amigos'} ({sortedFriends.length})
                  </h3>
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: 'best', label: lang === 'en' ? 'Best' : 'Mejor' },
                        { id: 'catches', label: lang === 'en' ? 'Fish' : 'Peces' },
                        { id: 'money', label: lang === 'en' ? 'Coins' : 'Monedas' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSortBy(opt.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                          sortBy === opt.id
                            ? 'bg-[#0f2942] text-white'
                            : 'bg-[#e2e8f0] text-[#475569] hover:bg-[#cbd5e1]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {sortedFriends.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white p-6 text-center flex flex-col items-center gap-2">
                    <Users className="w-8 h-8 text-[#94a3b8]" />
                    <p className="text-sm font-bold text-[#475569]">
                      {lang === 'en'
                        ? 'You have no friends yet.'
                        : 'Todavía no tienes amigos agregados.'}
                    </p>
                    <p className="text-xs font-medium text-[#64748b] max-w-sm">
                      {lang === 'en'
                        ? 'Enter the exact name of an existing player above to send a friend request.'
                        : 'Escribe arriba el nombre exacto de un jugador existente para enviarle una solicitud.'}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {sortedFriends.map((friend, index) => (
                      <div
                        key={friend.ownerUid || friend.username}
                        data-testid={`friend-card-${friend.username}`}
                        className="rounded-2xl bg-white border border-[#cbd5e1] hover:border-[#38bdf8] p-3.5 shadow-sm flex flex-col gap-2.5 transition-colors"
                      >
                        {/* Top line: full readable username + action icons */}
                        <div className="flex items-start justify-between gap-2.5">
                          <button
                            type="button"
                            onClick={() => onInspectFriend(friend)}
                            className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer group"
                          >
                            <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-[#e0f2fe] to-[#f1f5f9] border border-[#bae6fd] flex items-center justify-center text-2xl shrink-0">
                              {friend.avatar || '🎣'}
                              <span className="absolute -top-1.5 -left-1.5 px-1.5 py-[1px] rounded-md bg-[#0f2942] text-white text-[10px] font-black leading-tight">
                                #{index + 1}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-base font-extrabold text-[#0f2942] group-hover:text-[#0284c7] break-words leading-snug">
                                {friend.username}
                              </p>
                              <p className="text-xs font-semibold text-[#64748b]">
                                {lang === 'en' ? 'Tap to view profile' : 'Pulsa para ver su perfil'}
                              </p>
                            </div>
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {onVisitFriendCabin && (
                              <button
                                type="button"
                                onClick={() => onVisitFriendCabin(friend)}
                                data-testid={`visit-friend-cabin-${friend.username}`}
                                className="px-2.5 py-2 rounded-xl bg-amber-800 hover:bg-amber-700 text-amber-100 border border-amber-500/60 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors"
                                title={
                                  lang === 'en'
                                    ? 'Visit 3D Cabin (Read-only)'
                                    : 'Visitar Cabaña 3D (Modo visita)'
                                }
                              >
                                <Home className="w-3.5 h-3.5 text-amber-300" />
                                <span className="hidden sm:inline">
                                  {lang === 'en' ? '3D Cabin' : 'Cabaña 3D'}
                                </span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(friend)}
                              aria-label={
                                lang === 'en' ? 'Toggle best friend' : 'Marcar mejor amigo'
                              }
                              className={`p-2 rounded-xl border cursor-pointer transition-colors ${
                                friend.isFavorite
                                  ? 'bg-[#fef3c7] border-[#facc15] text-[#d97706]'
                                  : 'bg-[#f8fafc] border-[#e2e8f0] text-[#94a3b8] hover:text-[#d97706]'
                              }`}
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  friend.isFavorite ? 'fill-[#facc15]' : ''
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveFriend(friend)}
                              aria-label={lang === 'en' ? 'Remove friend' : 'Eliminar amigo'}
                              className="p-2 rounded-xl bg-[#f8fafc] hover:bg-[#fee2e2] border border-[#e2e8f0] hover:border-[#fca5a5] text-[#64748b] hover:text-[#b91c1c] cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Stats row: clean readable metrics */}
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#f1f5f9]">
                          <div className="rounded-xl bg-[#f0f9ff] px-2.5 py-1.5 flex items-center gap-1.5">
                            <Fish className="w-4 h-4 text-[#0284c7] shrink-0" />
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-[#64748b] leading-none">
                                {lang === 'en' ? 'Fish' : 'Peces'}
                              </div>
                              <div className="text-xs sm:text-sm font-extrabold text-[#0f2942] tabular-nums mt-0.5">
                                {formatNumber(friend.catches, lang)}
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#fefce8] px-2.5 py-1.5 flex items-center gap-1.5">
                            <CoinIcon size={15} />
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-[#854d0e] leading-none">
                                {lang === 'en' ? 'Coins' : 'Monedas'}
                              </div>
                              <div className="text-xs sm:text-sm font-extrabold text-[#713f12] tabular-nums mt-0.5">
                                {formatNumber(friend.money, lang)}
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#f8fafc] px-2.5 py-1.5 flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-[#475569] shrink-0" />
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-[#64748b] leading-none">
                                {lang === 'en' ? 'Time' : 'Tiempo'}
                              </div>
                              <div className="text-xs sm:text-sm font-extrabold text-[#334155] tabular-nums mt-0.5">
                                {formatLongTime(friend.timeSeconds || 0)}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
