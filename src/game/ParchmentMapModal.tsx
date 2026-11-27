import React, { useState, useEffect } from 'react';
import {
  Compass,
  Lock,
  HelpCircle,
  CheckCircle2,
  Sparkles,
  Home,
  Anchor,
  X,
  Flame,
  CloudSun,
  Trees,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import {
  getParchmentIslandsVisibility,
  normalizeZoneId,
  type EvaluatedParchmentIsland,
  type ParchmentIslandDef,
  type PlayerIslandProgressInput,
} from './parchmentMapAndCabin';

interface ParchmentMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'es' | 'en';
  unlockedIslandIds: string[];
  activeIslandId: string;
  playerProgress: PlayerIslandProgressInput;
  cabinUnlocked: boolean;
  isCurrentlyInCabin: boolean;
  onSelectOrUnlockIsland: (island: ParchmentIslandDef, isNewUnlock: boolean) => void;
  onEnterCabinFromMap: () => void;
  onReturnToFishingZone: () => void;
  onOpenUnderworldUnlockModal?: () => void;
}

/**
 * Bespoke realistic mini-illustrations tailored to each real environment:
 * - 'river_dock': Winding river with riverbanks, rocks, pine trees, wooden dock boardwalk & fresh water (never an island in the sea)
 * - 'volcanic_underworld': Cracked volcanic rock, incandescent lava rivers with glow, obsidian spires, smoke & floating embers
 * - 'celestial_sky': Dense multi-layered clouds, floating celestial island, golden sunbeams & ethereal temple columns
 */
function ZoneEnvironmentIllustrationSvg({
  visual,
  visibility,
}: {
  visual: ParchmentIslandDef['environmentVisual'];
  visibility: 'unlocked' | 'next_question' | 'silhouetted';
}) {
  const isSilhouetted = visibility === 'silhouetted';
  const isQuestion = visibility === 'next_question';

  const filterClass = isSilhouetted
    ? 'brightness-[0.12] contrast-200 saturate-0'
    : isQuestion
    ? 'brightness-[0.68] sepia-[0.35] contrast-110'
    : '';

  if (visual === 'river_dock') {
    return (
      <svg
        viewBox="0 0 220 125"
        className={`w-full h-full object-cover ${filterClass}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="riverSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f2942" />
            <stop offset="55%" stopColor="#1e4e68" />
            <stop offset="100%" stopColor="#bae6fd" />
          </linearGradient>
          <linearGradient id="riverWaterGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="45%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
          <linearGradient id="riverBankLeft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#14532d" />
            <stop offset="60%" stopColor="#166534" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
          <linearGradient id="riverBankRight" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#064e3b" />
            <stop offset="70%" stopColor="#166534" />
            <stop offset="100%" stopColor="#ca8a04" />
          </linearGradient>
        </defs>

        {/* Crisp Winter Sky & Distant Snowy Ridges */}
        <rect x="0" y="0" width="220" height="125" fill="url(#riverSkyGrad)" />
        <circle cx="182" cy="24" r="11" fill="#fef08a" opacity="0.9" />
        <circle cx="182" cy="24" r="17" fill="#fef08a" opacity="0.22" />

        {/* Distant Mountain Range */}
        <polygon points="0,58 38,22 78,58" fill="#64748b" />
        <polygon points="38,22 27,36 49,36" fill="#f8fafc" />
        <polygon points="56,58 104,16 154,58" fill="#475569" />
        <polygon points="104,16 89,34 119,34" fill="#ffffff" />
        <polygon points="132,58 176,28 220,58" fill="#64748b" />
        <polygon points="176,28 164,40 188,40" fill="#f1f5f9" />

        {/* Left & Right Riverbanks framing a winding freshwater river */}
        <path
          d="M0 54 L96 54 Q76 74 64 92 Q52 108 38 125 L0 125 Z"
          fill="url(#riverBankLeft)"
        />
        <path
          d="M126 54 L220 54 L220 125 L142 125 Q150 104 136 86 Q122 68 126 54 Z"
          fill="url(#riverBankRight)"
        />

        {/* Winding Freshwater River Channel (S-curve from horizon to foreground) */}
        <path
          d="M96 54 L126 54 Q122 68 136 86 Q150 104 142 125 L38 125 Q52 108 64 92 Q76 74 96 54 Z"
          fill="url(#riverWaterGrad)"
        />

        {/* Shoreline Foam & Sandy/Snowy Edges */}
        <path
          d="M96 54 Q76 74 64 92 Q52 108 38 125"
          stroke="#e0f2fe"
          strokeWidth="2.5"
          fill="none"
        />
        <path
          d="M126 54 Q122 68 136 86 Q150 104 142 125"
          stroke="#bae6fd"
          strokeWidth="2.5"
          fill="none"
        />

        {/* River Current Ripples */}
        <path
          d="M95 66 Q108 63 118 67 M84 84 Q102 79 122 85 M66 106 Q92 100 124 107"
          stroke="#e0f2fe"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
          opacity="0.75"
        />

        {/* Riparian Pine Trees & Vegetation on Left Bank */}
        <g>
          <polygon points="18,74 10,94 26,94" fill="#064e3b" />
          <polygon points="18,64 11,82 25,82" fill="#047857" />
          <polygon points="38,66 29,88 47,88" fill="#064e3b" />
          <polygon points="38,56 31,74 45,74" fill="#059669" />
          <polygon points="56,62 49,78 63,78" fill="#065f46" />
        </g>

        {/* Riparian Pine Trees on Right Bank */}
        <g>
          <polygon points="172,62 162,86 182,86" fill="#064e3b" />
          <polygon points="172,50 164,70 180,70" fill="#047857" />
          <polygon points="196,70 186,94 206,94" fill="#064e3b" />
          <polygon points="196,58 188,78 204,78" fill="#059669" />
        </g>

        {/* River Rocks & Reeds along the water edge */}
        <ellipse cx="64" cy="96" rx="7" ry="4.5" fill="#64748b" stroke="#334155" strokeWidth="1" />
        <ellipse cx="58" cy="100" rx="4.5" ry="3" fill="#94a3b8" />
        <ellipse cx="136" cy="92" rx="6.5" ry="4" fill="#64748b" stroke="#334155" strokeWidth="1" />
        <path d="M53 96 L51 86 M56 96 L56 85 M59 96 L61 87" stroke="#15803d" strokeWidth="1.4" strokeLinecap="round" />

        {/* Wooden Fishing Dock Boardwalk extending into the river */}
        <g>
          {/* Support Posts in Water */}
          <rect x="68" y="84" width="4" height="14" fill="#451a03" />
          <rect x="92" y="84" width="4" height="14" fill="#451a03" />
          {/* Wooden Plank Platform */}
          <polygon
            points="32,78 98,78 94,87 26,87"
            fill="#b45309"
            stroke="#78350f"
            strokeWidth="1.5"
          />
          {/* Plank Lines */}
          <line x1="44" y1="78" x2="40" y2="87" stroke="#78350f" strokeWidth="1.2" />
          <line x1="56" y1="78" x2="52" y2="87" stroke="#78350f" strokeWidth="1.2" />
          <line x1="68" y1="78" x2="64" y2="87" stroke="#78350f" strokeWidth="1.2" />
          <line x1="80" y1="78" x2="76" y2="87" stroke="#78350f" strokeWidth="1.2" />
          {/* Warm Lantern on Dock Post */}
          <rect x="91" y="68" width="2.5" height="11" fill="#78350f" />
          <circle cx="92.5" cy="68" r="3" fill="#fde047" />
        </g>
      </svg>
    );
  }

  if (visual === 'volcanic_underworld') {
    return (
      <svg
        viewBox="0 0 220 125"
        className={`w-full h-full object-cover ${filterClass}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="uwSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#090204" />
            <stop offset="45%" stopColor="#2a0808" />
            <stop offset="80%" stopColor="#7f1d1d" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <linearGradient id="uwLavaRiverGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="35%" stopColor="#f97316" />
            <stop offset="75%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          <radialGradient id="uwCalderaGlow" cx="50%" cy="35%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
            <stop offset="40%" stopColor="#f97316" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#450a0a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Dark Volcanic Cavern Sky & Ash Clouds */}
        <rect x="0" y="0" width="220" height="125" fill="url(#uwSkyGrad)" />
        <circle cx="110" cy="44" r="55" fill="url(#uwCalderaGlow)" />

        {/* Billowing Volcanic Smoke & Ash Plumes */}
        <g opacity="0.55">
          <circle cx="88" cy="18" r="16" fill="#1c1917" />
          <circle cx="110" cy="14" r="20" fill="#292524" />
          <circle cx="132" cy="19" r="15" fill="#1c1917" />
        </g>

        {/* Jagged Obsidian Spires in Background */}
        <polygon points="8,76 26,24 46,76" fill="#18181b" stroke="#3f3f46" strokeWidth="1" />
        <polygon points="172,76 192,20 214,76" fill="#18181b" stroke="#3f3f46" strokeWidth="1" />
        <polygon points="152,76 168,34 184,76" fill="#27272a" />

        {/* Central Cracked Volcanic Massif with Active Magma Crater */}
        <polygon
          points="42,80 86,28 134,28 176,80"
          fill="#27120e"
          stroke="#7f1d1d"
          strokeWidth="1.5"
        />
        {/* Crater Rim Glow */}
        <ellipse cx="110" cy="28" rx="24" ry="5.5" fill="#f97316" />
        <ellipse cx="110" cy="28" rx="16" ry="3.2" fill="#fef08a" />

        {/* Incandescent Magma Fissures Cracking Down the Volcano */}
        <path
          d="M104 31 L96 48 L102 58 L88 76 M116 31 L126 46 L118 60 L132 76 M110 32 L110 54"
          stroke="#fde047"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M104 31 L96 48 L102 58 L88 76 M116 31 L126 46 L118 60 L132 76"
          stroke="#f97316"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.55"
        />

        {/* Cracked Basalt & Obsidian Shores */}
        <path
          d="M0 74 L78 74 Q68 92 50 125 L0 125 Z"
          fill="#1c1917"
          stroke="#ea580c"
          strokeWidth="1.5"
        />
        <path
          d="M142 74 L220 74 L220 125 L166 125 Q152 96 142 74 Z"
          fill="#1c1917"
          stroke="#ea580c"
          strokeWidth="1.5"
        />

        {/* Lava Cracks in the Basalt Rocks */}
        <path
          d="M14 88 L34 94 L26 110 M176 86 L198 95 L186 112"
          stroke="#f97316"
          strokeWidth="1.8"
          fill="none"
        />

        {/* Boiling Incandescent Lava River */}
        <path
          d="M78 74 L142 74 Q152 96 166 125 L50 125 Q68 92 78 74 Z"
          fill="url(#uwLavaRiverGrad)"
        />

        {/* Bright Molten Magma Currents */}
        <path
          d="M92 84 Q110 80 128 85 M82 100 Q110 94 138 102 M72 115 Q110 109 148 117"
          stroke="#fef08a"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Rising Embers & Sparks */}
        <circle cx="64" cy="42" r="2" fill="#fde047" />
        <circle cx="78" cy="24" r="1.6" fill="#fb923c" />
        <circle cx="144" cy="30" r="2.2" fill="#fde047" />
        <circle cx="158" cy="48" r="1.5" fill="#f97316" />
        <circle cx="110" cy="16" r="2.4" fill="#fef08a" />
      </svg>
    );
  }

  // 'celestial_sky'
  return (
    <svg
      viewBox="0 0 220 125"
      className={`w-full h-full object-cover ${filterClass}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skyRealmGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="sunBeamGrad" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="220" height="125" fill="url(#skyRealmGrad)" />

      {/* Golden Sunbeams radiating from above */}
      <polygon points="110,0 50,125 82,125" fill="url(#sunBeamGrad)" />
      <polygon points="110,0 138,125 170,125" fill="url(#sunBeamGrad)" />
      <circle cx="110" cy="14" r="18" fill="#fef08a" opacity="0.85" />

      {/* Floating Celestial Island Rock Base */}
      <polygon
        points="54,64 166,64 146,96 110,112 74,96"
        fill="#cbd5e1"
        stroke="#94a3b8"
        strokeWidth="1.5"
      />
      {/* Lush Golden-Emerald Sanctuary Top */}
      <ellipse cx="110" cy="64" rx="58" ry="11" fill="#34d399" stroke="#fef08a" strokeWidth="1.5" />

      {/* Ethereal Temple Columns & Sanctuary Arch */}
      <rect x="88" y="36" width="6" height="24" fill="#fffbeb" stroke="#fde68a" strokeWidth="1" />
      <rect x="107" y="32" width="6" height="28" fill="#fffbeb" stroke="#fde68a" strokeWidth="1" />
      <rect x="126" y="36" width="6" height="24" fill="#fffbeb" stroke="#fde68a" strokeWidth="1" />
      <polygon points="82,36 110,20 138,36" fill="#fef08a" stroke="#d97706" strokeWidth="1.2" />

      {/* Celestial Waterfall cascading into the clouds */}
      <path
        d="M102 68 Q110 92 104 125 L118 125 Q114 92 118 68 Z"
        fill="#38bdf8"
        opacity="0.85"
      />
      <path d="M108 70 L108 122 M113 72 L113 122" stroke="#e0f2fe" strokeWidth="1.5" />

      {/* Dense Multi-Layered Clouds framing the floating island */}
      <g fill="#ffffff" opacity="0.94">
        <circle cx="38" cy="102" r="20" />
        <circle cx="64" cy="106" r="22" />
        <circle cx="90" cy="112" r="18" />
        <circle cx="132" cy="112" r="18" />
        <circle cx="158" cy="106" r="22" />
        <circle cx="184" cy="102" r="20" />
      </g>
    </svg>
  );
}

/**
 * Detailed SVG illustration for the Forest Cabin node behind La Tierra
 */
function ForestCabinIllustrationSvg({ unlocked }: { unlocked: boolean }) {
  return (
    <svg
      viewBox="0 0 180 115"
      className={`w-full h-full object-cover ${
        unlocked ? '' : 'brightness-[0.35] saturate-50 contrast-125'
      }`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="forestSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#064e3b" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="180" height="115" fill="url(#forestSky)" />

      {/* Sunbeams filtering through forest canopy */}
      <polygon points="30,0 75,115 105,115 55,0" fill="#fef08a" opacity="0.12" />

      {/* Deep Forest Pine Trees */}
      <polygon points="22,22 6,78 38,78" fill="#022c22" />
      <polygon points="44,16 26,82 62,82" fill="#064e3b" />
      <polygon points="142,18 124,82 160,82" fill="#064e3b" />
      <polygon points="162,24 146,80 178,80" fill="#022c22" />

      {/* Forest Meadow Ground */}
      <rect x="0" y="76" width="180" height="39" fill="#15803d" />

      {/* Winding Dirt Forest Trail leading to the Cabin Door */}
      <path
        d="M0 106 Q45 104 72 94 Q88 88 92 80 L106 80 Q104 92 90 102 Q68 112 0 115 Z"
        fill="#b45309"
        stroke="#78350f"
        strokeWidth="1"
      />

      {/* Cozy Wooden Log Cabin */}
      <g>
        {/* Chimney & Smoke */}
        <rect x="114" y="24" width="10" height="22" fill="#57534e" stroke="#292524" strokeWidth="1.2" />
        {unlocked && (
          <>
            <circle cx="119" cy="17" r="4.5" fill="#e7e5e4" opacity="0.7" />
            <circle cx="123" cy="10" r="6" fill="#e7e5e4" opacity="0.5" />
          </>
        )}
        {/* Cabin Log Walls */}
        <rect
          x="64"
          y="46"
          width="66"
          height="36"
          rx="2"
          fill="#78350f"
          stroke="#451a03"
          strokeWidth="1.8"
        />
        {/* Log Horizontal Lines */}
        <line x1="64" y1="55" x2="130" y2="55" stroke="#451a03" strokeWidth="1.3" />
        <line x1="64" y1="64" x2="130" y2="64" stroke="#451a03" strokeWidth="1.3" />
        <line x1="64" y1="73" x2="130" y2="73" stroke="#451a03" strokeWidth="1.3" />

        {/* Pitched Wooden Roof */}
        <polygon
          points="54,48 97,20 140,48"
          fill="#451a03"
          stroke="#fde68a"
          strokeWidth="1.5"
        />

        {/* Cabin Door */}
        <rect
          x="90"
          y="58"
          width="14"
          height="24"
          rx="2"
          fill="#b45309"
          stroke="#451a03"
          strokeWidth="1.4"
        />
        <circle cx="101" cy="70" r="1.3" fill="#fde047" />

        {/* Glowing Windows */}
        <rect
          x="71"
          y="56"
          width="12"
          height="12"
          rx="1.5"
          fill={unlocked ? '#fde047' : '#1e293b'}
          stroke="#451a03"
          strokeWidth="1.4"
        />
        <rect
          x="111"
          y="56"
          width="12"
          height="12"
          rx="1.5"
          fill={unlocked ? '#fde047' : '#1e293b'}
          stroke="#451a03"
          strokeWidth="1.4"
        />
      </g>
    </svg>
  );
}

export const ParchmentMapModal: React.FC<ParchmentMapModalProps> = ({
  isOpen,
  onClose,
  lang,
  unlockedIslandIds,
  activeIslandId,
  playerProgress,
  cabinUnlocked,
  isCurrentlyInCabin,
  onSelectOrUnlockIsland,
  onEnterCabinFromMap,
  onReturnToFishingZone,
  onOpenUnderworldUnlockModal,
}) => {
  const evaluatedIslands = getParchmentIslandsVisibility(unlockedIslandIds, playerProgress);
  const normalizedActiveId = normalizeZoneId(activeIslandId);
  const [selectedIslandId, setSelectedIslandId] = useState<string>(normalizedActiveId);

  useEffect(() => {
    if (isOpen) {
      setSelectedIslandId(normalizeZoneId(activeIslandId));
    }
  }, [isOpen, activeIslandId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedEvaluated: EvaluatedParchmentIsland | undefined =
    evaluatedIslands.find((e) => e.island.id === selectedIslandId) || evaluatedIslands[0];

  const realms: Array<{
    id: 'sky' | 'earth' | 'underworld';
    titleEs: string;
    titleEn: string;
    subtitleEs: string;
    subtitleEn: string;
    frameGradient: string;
    borderColor: string;
    headerBadge: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'sky',
      titleEs: 'ZONA TRES · SANTUARIO DEL CIELO',
      titleEn: 'ZONE THREE · SKY SANCTUARY',
      subtitleEs: 'COMING SOON · Próxima Actualización',
      subtitleEn: 'COMING SOON · Next Update',
      frameGradient: 'from-[#dbeafe]/65 via-[#fef3c7]/70 to-[#e0e7ff]/65',
      borderColor: 'border-[#1d4ed8]/45',
      headerBadge: 'bg-[#1e3a8a] text-[#fef08a] border-[#60a5fa]',
      icon: <CloudSun className="w-4 h-4 text-[#fde047]" />,
    },
    {
      id: 'earth',
      titleEs: 'ZONA UNO — RÍO Y GRAN MERCADO',
      titleEn: 'ZONE ONE — RIVER & GRAND MARKET',
      subtitleEs: 'Río y Muelle junto al Río (1x monedas), Gran Mercado y Cabaña',
      subtitleEn: 'River & Riverside Dock (1x coins), Grand Market & Forest Cabin',
      frameGradient: 'from-[#d1fae5]/65 via-[#fef3c7]/75 to-[#bae6fd]/60',
      borderColor: 'border-[#065f46]/50',
      headerBadge: 'bg-[#064e3b] text-[#a7f3d0] border-[#34d399]',
      icon: <Trees className="w-4 h-4 text-[#6ee7b7]" />,
    },
    {
      id: 'underworld',
      titleEs: 'ZONA DOS — VOLCÁN CON MAGMA',
      titleEn: 'ZONE TWO — MAGMA VOLCANO',
      subtitleEs: 'Inframundo Volcánico · 60 especies de magma · 1,2x monedas',
      subtitleEn: 'Volcanic Underworld · 60 magma species · 1.2x coins',
      frameGradient: 'from-[#450a0a]/25 via-[#9a3412]/25 to-[#450a0a]/30',
      borderColor: 'border-[#991b1b]/65',
      headerBadge: 'bg-[#450a0a] text-[#fed7aa] border-[#f97316]',
      icon: <Flame className="w-4 h-4 text-[#fb923c]" />,
    },
  ];

  const handleZoneCardClick = (ev: EvaluatedParchmentIsland) => {
    setSelectedIslandId(ev.island.id);
    // Block entry to future coming-soon zones (such as Sky Sanctuary)
    if (ev.island.comingSoonLocked) {
      return;
    }
    // Allow 1-click immediate travel to any unlocked zone!
    if (ev.visibility === 'unlocked') {
      onSelectOrUnlockIsland(ev.island, false);
      onClose();
    } else if (
      ev.visibility === 'next_question' &&
      ev.island.id === 'underworld_volcanic' &&
      onOpenUnderworldUnlockModal
    ) {
      // If clicking the Underworld while locked, also allow opening the unlock pact modal from the CTA
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-2 sm:p-4 select-none pointer-events-auto"
      data-testid="parchment-map-modal"
      onClick={onClose}
    >
      {/* Royal Illustrated Cartographic Parchment Scroll Container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[94dvh] flex flex-col rounded-2xl border-[5px] border-[#4a2c15] bg-[#ecd9b5] text-[#2c1a0e] shadow-[0_28px_80px_rgba(0,0,0,0.9)] overflow-hidden"
      >
        {/* Top Engraved Wooden Scroll Roller Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-gradient-to-r from-[#2c180c] via-[#543218] to-[#2c180c] text-amber-100 border-b-[3px] border-[#b45309] shrink-0">
          <div className="flex items-center gap-3">
            {/* Cartographic Brass Compass Emblem */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#fde047] via-[#d97706] to-[#78350f] p-0.5 shadow-md shrink-0">
              <div className="w-full h-full rounded-[10px] bg-[#2c180c] flex items-center justify-center">
                <Compass className="w-5 h-5 text-[#fde047]" />
              </div>
            </div>
            <div>
              <h2 className="text-base sm:text-xl font-display font-black tracking-wide uppercase text-[#fef08a] drop-shadow">
                {lang === 'es'
                  ? 'Mapa en Pergamino de los Tres Reinos'
                  : 'Parchment Map of the Three Realms'}
              </h2>
              <p className="text-[11px] sm:text-xs font-semibold text-amber-200/90">
                {lang === 'es'
                  ? 'Haz clic en cualquier zona desbloqueada para viajar al instante'
                  : 'Click any unlocked zone to travel instantly'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isCurrentlyInCabin && (
              <button
                type="button"
                onClick={() => {
                  onReturnToFishingZone();
                  onClose();
                }}
                data-testid="parchment-return-fishing-btn"
                className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-display font-extrabold text-xs uppercase tracking-wider border border-emerald-300/60 shadow flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Anchor className="w-3.5 h-3.5" />
                <span>
                  {lang === 'es' ? 'Volver a Pescar' : 'Return to Fishing'}
                </span>
              </button>
            )}
            <button
              type="button"
              data-testid="close-map-modal"
              onClick={onClose}
              aria-label={lang === 'es' ? 'Cerrar mapa' : 'Close map'}
              className="p-2 rounded-xl bg-[#1e1008]/85 hover:bg-[#3b2010] text-amber-200 border border-amber-500/40 cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Parchment Scroll Canvas */}
        <div className="relative flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 bg-[radial-gradient(circle_at_center,#f8edd6_0%,#e5cba0_70%,#cfb07c_100%)]">
          {/* Vintage Cartographic Compass Rose & Graticule Lines Overlay */}
          <svg
            viewBox="0 0 800 500"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-18"
            aria-hidden="true"
          >
            <circle cx="720" cy="80" r="52" fill="none" stroke="#5c3a21" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="720" cy="80" r="38" fill="none" stroke="#5c3a21" strokeWidth="1.2" />
            <polygon points="720,22 728,72 720,64 712,72" fill="#5c3a21" />
            <polygon points="720,138 728,88 720,96 712,88" fill="#854d0e" />
            <polygon points="662,80 712,72 704,80 712,88" fill="#854d0e" />
            <polygon points="778,80 728,72 736,80 728,88" fill="#5c3a21" />
            <line x1="60" y1="0" x2="60" y2="500" stroke="#78350f" strokeWidth="0.8" strokeDasharray="6 6" />
            <line x1="740" y1="0" x2="740" y2="500" stroke="#78350f" strokeWidth="0.8" strokeDasharray="6 6" />
          </svg>

          {/* 3 Vertical Realms Layers */}
          <div className="relative z-10 space-y-3.5">
            {realms.map((realm) => {
              const ev = evaluatedIslands.find((e) => e.island.realm === realm.id);
              if (!ev) return null;

              const isSilhouetted = ev.visibility === 'silhouetted';
              const isQuestion = ev.visibility === 'next_question';
              const isUnlocked = ev.visibility === 'unlocked';
              const isCurrentActive =
                normalizedActiveId === ev.island.id && !isCurrentlyInCabin;
              const isSelected = selectedEvaluated?.island.id === ev.island.id;

              return (
                <div
                  key={realm.id}
                  data-testid={`parchment-realm-${realm.id}`}
                  className={`relative rounded-2xl border-2 ${realm.borderColor} bg-gradient-to-r ${realm.frameGradient} p-3.5 sm:p-4 shadow-[inset_0_2px_10px_rgba(92,58,33,0.18)]`}
                >
                  {/* Realm Layer Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-[#6b4423]/25">
                    <div
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-display font-black tracking-wider shadow-xs ${realm.headerBadge}`}
                    >
                      {realm.icon}
                      <span>{lang === 'es' ? realm.titleEs : realm.titleEn}</span>
                    </div>
                    <span className="text-xs font-bold text-[#4a2c15]">
                      {lang === 'es' ? realm.subtitleEs : realm.subtitleEn}
                    </span>
                  </div>

                  {/* Realm Zone Card(s) */}
                  <div className="relative flex flex-col md:flex-row items-stretch justify-between gap-4">
                    {/* Official Zone Landscape Card */}
                    <div
                      role="button"
                      tabIndex={0}
                      data-testid={`parchment-island-${ev.island.id}`}
                      data-visibility={ev.visibility}
                      onClick={() => handleZoneCardClick(ev)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleZoneCardClick(ev);
                        }
                      }}
                      className={`group flex-1 rounded-xl border-2 p-3 transition-all duration-200 flex flex-col sm:flex-row items-center gap-4 text-left ${
                        ev.island.comingSoonLocked
                          ? 'bg-[#171e2e]/90 border-[#60a5fa]/45 text-sky-100 cursor-not-allowed opacity-95'
                          : isSilhouetted
                          ? 'bg-[#17120e]/90 border-neutral-800 text-neutral-400 cursor-pointer'
                          : isQuestion
                          ? 'bg-[#fffbeb]/90 border-[#d97706] ring-2 ring-[#f59e0b]/40 hover:bg-[#fef3c7] cursor-pointer shadow-md'
                          : isCurrentActive
                          ? 'bg-[#fffdf7] border-[#0284c7] ring-4 ring-[#38bdf8]/45 shadow-lg cursor-pointer'
                          : isSelected
                          ? 'bg-[#fffbeb] border-[#78350f] shadow-md cursor-pointer hover:scale-[1.005]'
                          : 'bg-[#fdf6e7]/95 border-[#854d0e]/60 hover:border-[#5c3a21] shadow-sm cursor-pointer hover:scale-[1.005]'
                      }`}
                    >
                      {/* Realistic Bespoke Landscape Illustration Frame */}
                      <div className="relative w-full sm:w-52 h-28 sm:h-32 rounded-xl overflow-hidden border-2 border-[#5c3a21]/80 shadow-inner shrink-0 bg-neutral-950">
                        <ZoneEnvironmentIllustrationSvg
                          visual={ev.island.environmentVisual}
                          visibility={ev.visibility}
                        />

                        {/* Status Overlay for Coming Soon, '?' or '???' */}
                        {ev.island.comingSoonLocked ? (
                          <div className="absolute inset-0 bg-[#0b132b]/70 backdrop-blur-[1.5px] flex flex-col items-center justify-center gap-1 px-2 text-center">
                            <Lock className="w-6 h-6 text-[#fde047]" />
                            <span className="px-2.5 py-0.5 rounded-md bg-[#fde047] text-[#1e1b4b] font-display font-black text-xs tracking-widest uppercase shadow">
                              COMING SOON
                            </span>
                            <span className="text-[10px] font-bold text-sky-100/95">
                              {lang === 'es' ? 'Próxima actualización' : 'Next update'}
                            </span>
                          </div>
                        ) : isQuestion ? (
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                            <div className="w-11 h-11 rounded-full bg-gradient-to-b from-[#fde047] to-[#d97706] text-[#2c1a0e] font-display font-black text-2xl flex items-center justify-center shadow-lg border-2 border-white">
                              ?
                            </div>
                          </div>
                        ) : isSilhouetted ? (
                          <div className="absolute inset-0 bg-black/65 flex flex-col items-center justify-center gap-1">
                            <Lock className="w-7 h-7 text-neutral-500" />
                            <span className="text-[10px] font-black tracking-widest text-neutral-400 uppercase">
                              ???
                            </span>
                          </div>
                        ) : null}

                        {/* Current Location Pin */}
                        {isCurrentActive && isUnlocked && (
                          <div
                            data-testid={`parchment-active-badge-${ev.island.id}`}
                            className="absolute top-2 left-2 px-2.5 py-0.5 rounded-md bg-[#fde047] text-[#1e1b4b] font-display font-black text-[10px] uppercase tracking-wider shadow border border-white flex items-center gap-1"
                          >
                            <MapPin className="w-3 h-3 stroke-[2.5]" />
                            <span>{lang === 'es' ? 'Estás aquí' : 'You are here'}</span>
                          </div>
                        )}
                      </div>

                      {/* Zone Details & Direct Action */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2 w-full">
                        <div>
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span
                              className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${
                                ev.island.comingSoonLocked
                                  ? 'bg-[#1e3a8a] text-[#fef08a] border-[#60a5fa]'
                                  : isSilhouetted
                                  ? 'bg-neutral-900 text-neutral-500 border-neutral-700'
                                  : isQuestion
                                  ? 'bg-amber-200 text-amber-950 border-amber-500'
                                  : 'bg-emerald-900 text-emerald-100 border-emerald-600'
                              }`}
                            >
                              {ev.island.comingSoonLocked
                                ? lang === 'es'
                                  ? 'COMING SOON · Próxima Actualización'
                                  : 'COMING SOON · Next Update'
                                : isSilhouetted
                                ? lang === 'es'
                                  ? 'Zona Bloqueada'
                                  : 'Locked Zone'
                                : isQuestion
                                ? lang === 'es'
                                  ? '? · Siguiente Zona por Desbloquear'
                                  : '? · Next Zone to Unlock'
                                : lang === 'es'
                                ? ev.island.subtitleEs
                                : ev.island.subtitleEn}
                            </span>

                            {!isSilhouetted && !ev.island.comingSoonLocked && (
                              <span className="text-[11px] font-extrabold text-[#78350f]">
                                {lang === 'es'
                                  ? ev.island.speciesLabelEs
                                  : ev.island.speciesLabelEn}
                              </span>
                            )}
                          </div>

                          <h3
                            className={`font-display font-black text-base sm:text-lg mt-1 ${
                              ev.island.comingSoonLocked
                                ? 'text-[#fef08a]'
                                : isSilhouetted
                                ? 'text-neutral-400'
                                : 'text-[#2c1a0e]'
                            }`}
                          >
                            {ev.island.comingSoonLocked
                              ? `${lang === 'es' ? ev.island.nameEs : ev.island.nameEn} · COMING SOON`
                              : isSilhouetted
                              ? lang === 'es'
                                ? 'Reino Oculto (???)'
                                : 'Hidden Realm (???)'
                              : isQuestion
                              ? `? · ${lang === 'es' ? ev.island.nameEs : ev.island.nameEn}`
                              : lang === 'es'
                              ? ev.island.nameEs
                              : ev.island.nameEn}
                          </h3>

                          <p
                            className={`text-xs mt-0.5 leading-snug ${
                              ev.island.comingSoonLocked
                                ? 'text-sky-100/90 font-medium'
                                : isSilhouetted
                                ? 'text-neutral-500'
                                : 'text-[#5c3a21] font-medium'
                            }`}
                          >
                            {ev.island.comingSoonLocked
                              ? lang === 'es'
                                ? ev.island.descEs
                                : ev.island.descEn
                              : isSilhouetted
                              ? lang === 'es'
                                ? 'Desbloquea primero la zona anterior marcada con (?) para revelar los detalles de este reino.'
                                : 'Unlock the preceding (?) zone first to reveal the details of this realm.'
                              : lang === 'es'
                              ? ev.island.descEs
                              : ev.island.descEn}
                          </p>

                          {/* Requirements preview right inside the '?' or Coming Soon notice */}
                          {(isQuestion || ev.island.comingSoonLocked) && (
                            <div
                              className={`mt-2 p-2 rounded-lg border ${
                                ev.island.comingSoonLocked
                                  ? 'bg-[#0f172a]/85 border-[#60a5fa]/45 text-sky-100'
                                  : isSilhouetted
                                  ? 'bg-neutral-900/90 border-neutral-700 text-neutral-300'
                                  : 'bg-amber-100/90 border-amber-400/80'
                              }`}
                            >
                              <p
                                className={`text-[10px] font-black uppercase tracking-wider ${
                                  ev.island.comingSoonLocked
                                    ? 'text-[#fde047]'
                                    : isSilhouetted
                                    ? 'text-amber-300'
                                    : 'text-amber-950'
                                }`}
                              >
                                {ev.island.comingSoonLocked
                                  ? lang === 'es'
                                    ? 'COMING SOON · Próxima Actualización'
                                    : 'COMING SOON · Next Update'
                                  : lang === 'es'
                                  ? 'Requisitos para desbloquear:'
                                  : 'Requirements to unlock:'}
                              </p>
                              {ev.island.comingSoonLocked ? (
                                <p className="mt-0.5 text-[11px] font-bold text-sky-100/90">
                                  {lang === 'es'
                                    ? 'El Mundo del Cielo estará disponible en la próxima actualización. Por ahora no se puede entrar.'
                                    : 'The Sky World will arrive in the next update. Entry is currently locked.'}
                                </p>
                              ) : ev.canUnlockNow ? (
                                <p className="text-xs font-extrabold text-emerald-800 flex items-center gap-1 mt-0.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    {lang === 'es'
                                      ? '¡Requisitos cumplidos! Pulsa para desbloquear y viajar.'
                                      : 'Requirements met! Click to unlock and travel.'}
                                  </span>
                                </p>
                              ) : (
                                <ul className="mt-0.5 space-y-0.5 text-[11px] font-bold text-red-900">
                                  {(lang === 'es'
                                    ? ev.missingRequirementsEs
                                    : ev.missingRequirementsEn
                                  ).map((req, idx) => (
                                    <li key={idx} className="flex items-center gap-1.5">
                                      <HelpCircle className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                                      <span>{req}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Action Button Row */}
                        <div className="pt-2 border-t border-[#854d0e]/20 flex items-center justify-end">
                          {ev.island.comingSoonLocked ? (
                            <button
                              type="button"
                              disabled
                              data-testid={`parchment-locked-future-${ev.island.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="px-3.5 py-1.5 rounded-xl font-display font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 bg-[#1e293b] text-[#fde047] border border-[#60a5fa]/50 cursor-not-allowed opacity-90"
                            >
                              <Lock className="w-3.5 h-3.5" />
                              <span>
                                {lang === 'es'
                                  ? 'COMING SOON · Próxima Actualización'
                                  : 'COMING SOON · Next Update'}
                              </span>
                            </button>
                          ) : isUnlocked ? (
                            <button
                              type="button"
                              data-testid={
                                ev.island.id === 'earth_dock'
                                  ? 'map-travel-river-btn'
                                  : ev.island.id === 'underworld_volcanic'
                                  ? 'map-travel-underworld-btn'
                                  : `parchment-travel-${ev.island.id}`
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectOrUnlockIsland(ev.island, false);
                                onClose();
                              }}
                              className={`px-4 py-2 rounded-xl font-display font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow transition-transform cursor-pointer ${
                                isCurrentActive
                                  ? 'bg-emerald-800 hover:bg-emerald-700 text-amber-100 border border-emerald-400'
                                  : 'bg-gradient-to-b from-[#5c3a21] to-[#3b2313] hover:from-[#78350f] hover:to-[#451a03] text-[#fef08a] border border-amber-400/70 group-hover:translate-x-0.5'
                              }`}
                            >
                              <span>
                                {isCurrentActive
                                  ? lang === 'es'
                                    ? 'Estás Aquí (Volver al Muelle)'
                                    : 'You Are Here (Return to Dock)'
                                  : lang === 'es'
                                  ? 'Viajar Ahora'
                                  : 'Travel Now'}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : isQuestion ? (
                            <button
                              type="button"
                              data-testid={
                                ev.island.id === 'underworld_volcanic'
                                  ? 'map-travel-underworld-btn'
                                  : 'parchment-unlock-island-btn'
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                if (ev.canUnlockNow) {
                                  onSelectOrUnlockIsland(ev.island, true);
                                  onClose();
                                } else if (
                                  ev.island.id === 'underworld_volcanic' &&
                                  onOpenUnderworldUnlockModal
                                ) {
                                  onClose();
                                  onOpenUnderworldUnlockModal();
                                }
                              }}
                              className={`px-3.5 py-1.5 rounded-xl font-display font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 ${
                                ev.canUnlockNow
                                  ? 'bg-amber-600 hover:bg-amber-500 text-white border border-amber-300 shadow cursor-pointer'
                                  : ev.island.id === 'underworld_volcanic' &&
                                    onOpenUnderworldUnlockModal
                                  ? 'bg-[#7f1d1d] hover:bg-[#991b1b] text-amber-200 border border-amber-500/60 cursor-pointer'
                                  : 'bg-neutral-300 text-neutral-600 border border-neutral-400 cursor-not-allowed'
                              }`}
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>
                                {ev.canUnlockNow
                                  ? ev.island.requirements.coinCost
                                    ? lang === 'es'
                                      ? `Desbloquear (${ev.island.requirements.coinCost.toLocaleString('es-ES')} monedas)`
                                      : `Unlock (${ev.island.requirements.coinCost.toLocaleString('en-US')} coins)`
                                    : lang === 'es'
                                    ? '¡Desbloquear y Viajar!'
                                    : 'Unlock & Travel!'
                                  : ev.island.id === 'underworld_volcanic'
                                  ? lang === 'es'
                                    ? 'Ver Requisitos del Portal'
                                    : 'View Portal Requirements'
                                  : lang === 'es'
                                  ? 'Requisitos Pendientes'
                                  : 'Requirements Pending'}
                              </span>
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Hand-Drawn Dotted Forest Trail + Forest Cabin Card behind La Tierra */}
                    {realm.id === 'earth' && (
                      <>
                        {/* Hand-drawn dotted trail connector */}
                        <div className="hidden md:flex flex-col items-center justify-center px-1">
                          <div className="w-10 border-t-[3px] border-dashed border-[#5c3a21]" />
                          <span className="text-[9px] font-black uppercase tracking-wider text-[#5c3a21] mt-1">
                            {lang === 'es' ? 'Sendero' : 'Trail'}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={!cabinUnlocked}
                          onClick={() => {
                            if (cabinUnlocked) {
                              onEnterCabinFromMap();
                              onClose();
                            }
                          }}
                          data-testid="parchment-forest-cabin-node"
                          className={`md:w-64 rounded-xl border-2 p-3 flex flex-col justify-between text-left transition-all shrink-0 ${
                            cabinUnlocked
                              ? isCurrentlyInCabin
                                ? 'bg-[#fffdf7] border-emerald-600 ring-4 ring-emerald-400/40 shadow-lg cursor-pointer'
                                : 'bg-[#fdf6e7] hover:bg-[#fffbeb] border-[#5c3a21] hover:border-[#b45309] shadow-md cursor-pointer hover:scale-[1.01]'
                              : 'bg-[#261c14]/90 border-neutral-700 text-neutral-300 opacity-90 cursor-not-allowed'
                          }`}
                        >
                          <div className="relative w-full h-24 rounded-lg overflow-hidden border border-[#5c3a21] mb-2">
                            <ForestCabinIllustrationSvg unlocked={cabinUnlocked} />
                            {!cabinUnlocked && (
                              <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                                <Lock className="w-6 h-6 text-amber-200/80" />
                              </div>
                            )}
                            {isCurrentlyInCabin && cabinUnlocked && (
                              <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-emerald-700 text-white font-display font-black text-[9px] uppercase">
                                {lang === 'es' ? 'Dentro' : 'Inside'}
                              </div>
                            )}
                          </div>

                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-black uppercase tracking-wider text-[#b45309] flex items-center gap-1">
                                <Home className="w-3 h-3" />
                                <span>
                                  {lang === 'es' ? 'Refugio del Bosque' : 'Forest Haven'}
                                </span>
                              </span>
                            </div>
                            <h4
                              className={`font-display font-black text-sm mt-0.5 ${
                                cabinUnlocked ? 'text-[#2c1a0e]' : 'text-amber-100'
                              }`}
                            >
                              {cabinUnlocked
                                ? lang === 'es'
                                  ? 'Cabaña de Madera'
                                  : 'Wooden Forest Cabin'
                                : lang === 'es'
                                ? 'Cabaña del Bosque (Bloqueada)'
                                : 'Forest Cabin (Locked)'}
                            </h4>
                            <p
                              className={`text-[11px] leading-tight mt-0.5 ${
                                cabinUnlocked ? 'text-[#5c3a21]' : 'text-neutral-300'
                              }`}
                            >
                              {cabinUnlocked
                                ? lang === 'es'
                                  ? 'Decora tu habitación y cuelga tus placas de estadísticas.'
                                  : 'Decorate your room and hang your stat plaques.'
                                : lang === 'es'
                                ? 'Se desbloquea tras viajar al Inframundo y regresar a la Tierra.'
                                : 'Unlocks after visiting the Underworld and returning to Earth.'}
                            </p>
                          </div>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
