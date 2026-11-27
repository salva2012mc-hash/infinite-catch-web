import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Home,
  RotateCw,
  Trash2,
  Award,
  ArrowLeft,
  Package,
  Eye,
  Store,
  Check,
  Move,
  Sparkles,
} from 'lucide-react';
import {
  CABIN_FURNITURE_CATALOG,
  CABIN_WALL_PLAQUES,
  CABIN_WALL_SLOTS,
  clampCabinFloorPoint,
  resolveCabinFurnitureFloorPos,
  rotateFurniture90,
  placeWallPlaqueOnSlot,
  removeWallPlaqueFromSlot,
  formatPlaqueStatValue,
  type CabinFurnitureDef,
  type PlacedCabinFurniture,
  type PlacedWallPlaque,
  type CabinOwnerStats,
  type WallPlaqueTypeId,
  type CabinWallSlotId,
} from './parchmentMapAndCabin';
import { AnglerSkinPreview } from './CosmeticVisuals';

export interface CabinCharacterAppearance {
  gender: 'boy' | 'girl';
  hatId?: string | null;
  glassesId?: string | null;
  shirtId?: string | null;
  equippedCosmetics?: string[];
}

export interface CabinVisitTarget {
  uid?: string;
  ownerUid?: string;
  username?: string;
  ownerName?: string;
  relation: 'friend' | 'clan';
  stats: CabinOwnerStats;
  furniturePlacements: PlacedCabinFurniture[];
  wallPlaques: PlacedWallPlaque[];
  appearance: CabinCharacterAppearance;
}

interface Cabin3DSceneProps {
  lang: 'es' | 'en';
  coins: number;
  ownedFurnitureIds: string[];
  furniturePlacements: PlacedCabinFurniture[];
  wallPlaques: PlacedWallPlaque[];
  ownerStats: CabinOwnerStats;
  characterAppearance: CabinCharacterAppearance;
  visitTarget: CabinVisitTarget | null;
  skipArrivalAnimation?: boolean;
  onBuyFurniture?: (furniture: CabinFurnitureDef) => void;
  onUpdateFurniturePlacements: (next: PlacedCabinFurniture[]) => void;
  onUpdateWallPlaques: (next: PlacedWallPlaque[]) => void;
  onReturnToFishing: () => void;
  onOpenFurnitureShop?: () => void;
  onExitVisitMode: () => void;
  onOpenFriendsCabinModal?: () => void;
}

/**
 * High-craft 2.5D illustrated SVG artwork for every cabin furniture & decoration item.
 * Reused both inside the 2D-with-3D-depth Cabin Room and in the unified Main Shop ("Muebles y Decoración").
 */
export function CabinFurnitureIllustrationSvg({
  furnitureId,
  rotationDeg = 0,
  className = 'w-16 h-16',
}: {
  furnitureId: string;
  rotationDeg?: 0 | 90 | 180 | 270;
  className?: string;
}) {
  const flipHorizontal = rotationDeg === 90 || rotationDeg === 180;

  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} select-none pointer-events-none`}
      style={flipHorizontal ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      {/* Soft perspective floor shadow */}
      {furnitureId !== 'rug_nordic' && (
        <ellipse cx="50" cy="88" rx="38" ry="8" fill="rgba(20, 10, 4, 0.38)" />
      )}

      {furnitureId === 'bed_rustic' && (
        <g>
          {/* Solid Oak Bed Frame & Headboard in 3D perspective */}
          <rect x="14" y="24" width="72" height="32" rx="5" fill="#5c3418" stroke="#2c1608" strokeWidth="2" />
          <rect x="18" y="28" width="64" height="22" rx="3" fill="#784421" />
          {/* Carved Pine Emblem on Headboard */}
          <polygon points="50,31 44,41 56,41" fill="#451a03" />
          {/* Mattress & Base */}
          <polygon points="14,50 86,50 92,80 8,80" fill="#78350f" stroke="#2c1608" strokeWidth="2" />
          <polygon points="16,46 84,46 89,72 11,72" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          {/* Cozy Fluffy Pillows */}
          <rect x="21" y="43" width="24" height="11" rx="4" fill="#fffbeb" stroke="#d6d3d1" strokeWidth="1.5" />
          <rect x="55" y="43" width="24" height="11" rx="4" fill="#fffbeb" stroke="#d6d3d1" strokeWidth="1.5" />
          {/* Nordic Red & Gold Quilt Blanket */}
          <polygon points="13,55 87,55 90,74 10,74" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.5" />
          <polygon points="12,62 88,62 89,67 11,67" fill="#fbbf24" />
          {/* Front Wooden Bed Posts */}
          <rect x="9" y="68" width="7" height="18" rx="2" fill="#451a03" />
          <rect x="84" y="68" width="7" height="18" rx="2" fill="#451a03" />
        </g>
      )}

      {furnitureId === 'pc_gamer_rgb' && (
        <g>
          {/* Gaming Desk in 3D perspective */}
          <rect x="16" y="58" width="7" height="28" rx="2" fill="#1e293b" />
          <rect x="77" y="58" width="7" height="28" rx="2" fill="#1e293b" />
          <polygon
            points="12,52 88,52 94,63 6,63"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="1.8"
          />
          {/* RGB LED Desk Underglow */}
          <line x1="8" y1="63" x2="92" y2="63" stroke="#ec4899" strokeWidth="2.5" />

          {/* Dual Curved Gaming Monitors */}
          <rect x="16" y="25" width="27" height="20" rx="2" fill="#090d16" stroke="#38bdf8" strokeWidth="1.8" />
          <rect x="18" y="27" width="23" height="16" fill="#0284c7" />
          {/* Game screen graphics on Left Monitor */}
          <path d="M18 38 Q28 33 41 38 L41 43 L18 43 Z" fill="#0369a1" />
          <circle cx="34" cy="32" r="2.5" fill="#fde047" />

          <rect x="44" y="24" width="26" height="21" rx="2" fill="#090d16" stroke="#a855f7" strokeWidth="1.8" />
          <rect x="46" y="26" width="22" height="17" fill="#1e1b4b" />
          <path d="M48 39 L53 31 L59 35 L65 29" stroke="#22c55e" strokeWidth="1.8" fill="none" />
          {/* Monitor Stands */}
          <rect x="27" y="45" width="5" height="8" fill="#334155" />
          <rect x="55" y="45" width="5" height="8" fill="#334155" />

          {/* Tempered Glass RGB PC Tower */}
          <rect x="72" y="22" width="16" height="32" rx="2.5" fill="#0f172a" stroke="#475569" strokeWidth="1.8" />
          {/* 3 Glowing RGB Cooling Fans inside Tower */}
          <circle cx="80" cy="29" r="3.6" fill="none" stroke="#ec4899" strokeWidth="2" />
          <circle cx="80" cy="38" r="3.6" fill="none" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="80" cy="47" r="3.6" fill="none" stroke="#22c55e" strokeWidth="2" />

          {/* RGB Mechanical Keyboard & Gaming Mouse */}
          <polygon points="26,55 56,55 58,60 24,60" fill="#1e293b" stroke="#22d3ee" strokeWidth="1.2" />
          <ellipse cx="64" cy="57.5" rx="3" ry="2.2" fill="#1e293b" stroke="#f43f5e" strokeWidth="1.2" />
        </g>
      )}

      {furnitureId === 'console_polystation5' && (
        <g>
          {/* Low Media Stand */}
          <polygon
            points="12,60 88,60 93,76 7,76"
            fill="#1e293b"
            stroke="#475569"
            strokeWidth="1.8"
          />
          <rect x="16" y="76" width="6" height="11" fill="#0f172a" />
          <rect x="78" y="76" width="6" height="11" fill="#0f172a" />

          {/* 4K Widescreen Gaming TV */}
          <rect x="14" y="18" width="48" height="32" rx="3" fill="#090d16" stroke="#38bdf8" strokeWidth="2" />
          <rect x="16.5" y="20.5" width="43" height="27" fill="#0f172a" />
          {/* "POLY 5" Parody Interface on TV */}
          <circle cx="38" cy="34" r="10" fill="#1d4ed8" opacity="0.45" />
          <text x="38" y="37" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#60a5fa">
            POLY 5
          </text>
          <rect x="33" y="50" width="10" height="10" fill="#334155" />

          {/* Parody "Polystation 5" Tower with futuristic white fins & blue LED core */}
          <g>
            {/* Left & Right White Curved Fins */}
            <path
              d="M68 24 Q66 42 68 62 L73 62 L72 26 Z"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />
            <path
              d="M84 24 Q86 42 84 62 L79 62 L80 26 Z"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />
            {/* Glossy Black Center Core */}
            <rect x="72" y="26" width="8" height="36" rx="2" fill="#090d16" />
            {/* Iconic Blue LED V-Groove Glow */}
            <path d="M72.5 28 L74.5 48 M79.5 28 L77.5 48" stroke="#38bdf8" strokeWidth="1.6" />
            <ellipse cx="76" cy="62" rx="7" ry="2.2" fill="#1e293b" />
          </g>

          {/* Two Dual-Grip Parody Gamepads on the Stand */}
          <g>
            <rect x="24" y="64" width="13" height="7" rx="3.5" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.2" />
            <circle cx="28" cy="67.5" r="1.4" fill="#0f172a" />
            <circle cx="33" cy="67.5" r="1.4" fill="#38bdf8" />

            <rect x="44" y="64" width="13" height="7" rx="3.5" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.2" />
            <circle cx="48" cy="67.5" r="1.4" fill="#0f172a" />
            <circle cx="53" cy="67.5" r="1.4" fill="#38bdf8" />
          </g>
        </g>
      )}

      {furnitureId === 'table_oak' && (
        <g>
          {/* Table Legs with 3D depth */}
          <rect x="18" y="54" width="7" height="30" rx="2" fill="#5c3418" stroke="#2c1608" strokeWidth="1.5" />
          <rect x="75" y="54" width="7" height="30" rx="2" fill="#5c3418" stroke="#2c1608" strokeWidth="1.5" />
          <rect x="26" y="48" width="6" height="24" rx="2" fill="#451a03" />
          <rect x="68" y="48" width="6" height="24" rx="2" fill="#451a03" />
          {/* Solid Oak Perspective Tabletop */}
          <polygon
            points="16,38 84,38 92,56 8,56"
            fill="#b45309"
            stroke="#451a03"
            strokeWidth="2"
          />
          {/* Front Bevel Thickness */}
          <rect x="8" y="55" width="84" height="6" rx="1.5" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
          {/* Wood Plank Grain & Mug on Table */}
          <line x1="14" y1="47" x2="86" y2="47" stroke="#78350f" strokeWidth="1.3" />
          <rect x="44" y="34" width="10" height="11" rx="2" fill="#fef3c7" stroke="#78350f" strokeWidth="1.4" />
          <path d="M54 36 H57 V42 H54" fill="none" stroke="#78350f" strokeWidth="1.4" />
        </g>
      )}

      {furnitureId === 'chair_cozy' && (
        <g>
          {/* Wooden Legs */}
          <rect x="26" y="70" width="6" height="15" rx="2" fill="#451a03" />
          <rect x="68" y="70" width="6" height="15" rx="2" fill="#451a03" />
          {/* Tufted Nordic Cushion Backrest */}
          <rect
            x="24"
            y="22"
            width="52"
            height="36"
            rx="10"
            fill="#dc2626"
            stroke="#7f1d1d"
            strokeWidth="2"
          />
          <circle cx="40" cy="38" r="2.2" fill="#7f1d1d" />
          <circle cx="60" cy="38" r="2.2" fill="#7f1d1d" />
          {/* Plush Armrests & Seat */}
          <rect x="16" y="44" width="14" height="28" rx="6" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.8" />
          <rect x="70" y="44" width="14" height="28" rx="6" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.8" />
          <rect x="26" y="52" width="48" height="20" rx="6" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.8" />
        </g>
      )}

      {furnitureId === 'rug_nordic' && (
        <g>
          {/* Woven Perspective Carpet with tassels */}
          <polygon
            points="16,32 84,32 94,82 6,82"
            fill="#991b1b"
            stroke="#fde047"
            strokeWidth="2.2"
          />
          <polygon
            points="23,39 77,39 84,74 16,74"
            fill="#b91c1c"
            stroke="#fca5a5"
            strokeWidth="1.4"
          />
          {/* Nordic Diamond Motif */}
          <polygon points="50,45 66,56 50,67 34,56" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
          <polygon points="50,50 58,56 50,62 42,56" fill="#7f1d1d" />
        </g>
      )}

      {furnitureId === 'bookshelf_pine' && (
        <g>
          {/* Tall Pine Bookcase with 3D side panel */}
          <polygon points="16,16 24,10 24,78 16,84" fill="#451a03" />
          <rect
            x="22"
            y="14"
            width="60"
            height="70"
            rx="3"
            fill="#78350f"
            stroke="#451a03"
            strokeWidth="2.2"
          />
          {/* 3 Shelves */}
          <rect x="26" y="20" width="52" height="17" fill="#3b1d0a" />
          <rect x="26" y="41" width="52" height="17" fill="#3b1d0a" />
          <rect x="26" y="62" width="52" height="17" fill="#3b1d0a" />
          {/* Colorful Navigation Tomes & Relics */}
          <rect x="29" y="23" width="7" height="14" rx="1" fill="#dc2626" />
          <rect x="37" y="25" width="6" height="12" rx="1" fill="#2563eb" />
          <rect x="44" y="22" width="8" height="15" rx="1" fill="#16a34a" />
          <rect x="54" y="24" width="7" height="13" rx="1" fill="#d97706" />
          <circle cx="70" cy="30" r="5" fill="#38bdf8" stroke="#fde047" strokeWidth="1.4" />

          <rect x="30" y="44" width="8" height="14" rx="1" fill="#9333ea" />
          <rect x="39" y="43" width="7" height="15" rx="1" fill="#eab308" />
          <rect x="48" y="45" width="9" height="13" rx="1" fill="#0284c7" />
          <rect x="60" y="44" width="12" height="14" rx="1" fill="#b91c1c" />

          <rect x="29" y="65" width="11" height="14" rx="1" fill="#059669" />
          <rect x="42" y="66" width="8" height="13" rx="1" fill="#ea580c" />
          <rect x="53" y="64" width="20" height="15" rx="2" fill="#b45309" stroke="#fde047" strokeWidth="1" />
        </g>
      )}

      {furnitureId === 'painting_sunset' && (
        <g>
          {/* Wooden Artist Easel Legs */}
          <line x1="50" y1="14" x2="24" y2="86" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="50" y1="14" x2="76" y2="86" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="50" y1="16" x2="50" y2="84" stroke="#451a03" strokeWidth="4" strokeLinecap="round" />

          {/* Golden Framed Oil Painting Canvas */}
          <rect
            x="20"
            y="22"
            width="60"
            height="44"
            rx="3"
            fill="#1e3a8a"
            stroke="#fbbf24"
            strokeWidth="3.5"
          />
          {/* Sunset Lake & Mountain Art */}
          <rect x="23" y="25" width="54" height="22" fill="#f97316" />
          <circle cx="50" cy="36" r="8" fill="#fef08a" />
          <polygon points="23,47 38,31 52,47" fill="#31102f" />
          <polygon points="44,47 62,29 77,47" fill="#451a03" />
          <rect x="23" y="47" width="54" height="16" fill="#0284c7" />
          <path d="M36 53 H64 M42 58 H58" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
          {/* Easel Tray */}
          <rect x="16" y="65" width="68" height="5" rx="2" fill="#5c3418" stroke="#2c1608" strokeWidth="1.2" />
        </g>
      )}

      {furnitureId === 'fireplace_stone' && (
        <g>
          {/* Chimney Flue */}
          <rect x="30" y="10" width="40" height="22" fill="#57534e" stroke="#292524" strokeWidth="2" />
          {/* Hearth Stone Body */}
          <rect
            x="14"
            y="28"
            width="72"
            height="56"
            rx="4"
            fill="#78716c"
            stroke="#292524"
            strokeWidth="2.2"
          />
          {/* Oak Mantelpiece */}
          <rect x="10" y="25" width="80" height="8" rx="2" fill="#5c3418" stroke="#2c1608" strokeWidth="1.8" />
          {/* Stone Mortar Lines */}
          <line x1="14" y1="44" x2="86" y2="44" stroke="#44403c" strokeWidth="1.5" />
          <line x1="14" y1="60" x2="86" y2="60" stroke="#44403c" strokeWidth="1.5" />
          {/* Dark Firebox Arch */}
          <path d="M28 84 V54 A22 20 0 0 1 72 54 V84 Z" fill="#1c1917" stroke="#292524" strokeWidth="2" />
          {/* Crackling Logs & Glowing Flames */}
          <rect x="34" y="75" width="32" height="6" rx="3" fill="#451a03" />
          <path
            d="M36 76 Q42 50 50 64 Q56 44 64 76 Z"
            fill="#f97316"
          />
          <path
            d="M42 76 Q50 56 58 76 Z"
            fill="#fef08a"
          />
        </g>
      )}

      {furnitureId === 'aquarium_glow' && (
        <g>
          {/* Wooden Cabinet Base */}
          <rect
            x="16"
            y="58"
            width="68"
            height="26"
            rx="3"
            fill="#451a03"
            stroke="#2c1608"
            strokeWidth="2"
          />
          {/* Illuminated Glass Tank */}
          <rect
            x="18"
            y="22"
            width="64"
            height="36"
            rx="3"
            fill="#0891b2"
            stroke="#67e8f9"
            strokeWidth="2.2"
          />
          {/* Sandy Seabed & Coral */}
          <path d="M20 52 Q50 48 80 52 L80 56 L20 56 Z" fill="#fcd34d" />
          <path d="M28 54 V43 M32 54 V46 M70 54 V42" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
          {/* Swimming Exotic Fish */}
          <ellipse cx="44" cy="36" rx="7" ry="4" fill="#f97316" />
          <polygon points="37,36 31,32 31,40" fill="#fb923c" />
          <circle cx="48" cy="35" r="1" fill="#ffffff" />

          <ellipse cx="62" cy="43" rx="5.5" ry="3.2" fill="#fde047" />
          <polygon points="67,43 72,40 72,46" fill="#facc15" />
          {/* Top Hood Lamp */}
          <rect x="15" y="18" width="70" height="5" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2" />
        </g>
      )}

      {furnitureId === 'lamp_lantern' && (
        <g>
          {/* Warm Radial Light Halo */}
          <circle cx="50" cy="30" r="24" fill="#fde047" opacity="0.28" />
          {/* Iron Base & Post */}
          <ellipse cx="50" cy="84" rx="16" ry="5" fill="#27272a" stroke="#52525b" strokeWidth="1.5" />
          <rect x="47.5" y="38" width="5" height="46" fill="#451a03" stroke="#27272a" strokeWidth="1.2" />
          {/* Amber Glass Lantern Head */}
          <polygon
            points="36,20 64,20 60,40 40,40"
            fill="#fef08a"
            stroke="#b45309"
            strokeWidth="2"
          />
          <polygon points="32,20 50,10 68,20" fill="#27272a" />
        </g>
      )}

      {furnitureId === 'trophy_pedestal' && (
        <g>
          {/* Marble & Gold Column */}
          <rect x="30" y="76" width="40" height="8" rx="2" fill="#d6d3d1" stroke="#78716c" strokeWidth="1.5" />
          <rect x="35" y="46" width="30" height="30" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="1.5" />
          <rect x="31" y="41" width="38" height="6" rx="1.5" fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" />
          {/* Golden Legendary Fish Sculpture */}
          <path
            d="M36 28 Q50 14 66 26 Q56 38 36 28 Z"
            fill="#fde047"
            stroke="#b45309"
            strokeWidth="1.8"
          />
          <polygon points="36,28 27,21 29,34" fill="#f59e0b" stroke="#b45309" strokeWidth="1.4" />
          <rect x="47" y="33" width="6" height="8" fill="#d97706" />
        </g>
      )}

      {furnitureId === 'plant_bonsai' && (
        <g>
          {/* Ceramic Planter Pot */}
          <polygon
            points="28,62 72,62 65,84 35,84"
            fill="#0284c7"
            stroke="#0369a1"
            strokeWidth="2"
          />
          <rect x="25" y="58" width="50" height="6" rx="2" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5" />
          {/* Sculpted Bonsai Trunk */}
          <path
            d="M48 58 Q40 44 52 34 Q60 28 54 22"
            stroke="#5c3418"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          {/* Frosted Pine Canopy Pads */}
          <ellipse cx="38" cy="36" rx="14" ry="8" fill="#059669" stroke="#a7f3d0" strokeWidth="1.5" />
          <ellipse cx="62" cy="32" rx="15" ry="8.5" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.5" />
          <ellipse cx="50" cy="21" rx="16" ry="9" fill="#34d399" stroke="#ecfdf5" strokeWidth="1.5" />
        </g>
      )}

      {furnitureId === 'chest_decor' && (
        <g>
          {/* Corsair Chest Body */}
          <rect
            x="20"
            y="44"
            width="60"
            height="38"
            rx="4"
            fill="#92400e"
            stroke="#451a03"
            strokeWidth="2.2"
          />
          {/* Domed Lid */}
          <path
            d="M20 44 Q50 26 80 44 Z"
            fill="#b45309"
            stroke="#451a03"
            strokeWidth="2.2"
          />
          {/* Iron Straps & Gold Lock */}
          <rect x="30" y="36" width="6" height="46" fill="#334155" />
          <rect x="64" y="36" width="6" height="46" fill="#334155" />
          <rect x="45" y="42" width="10" height="12" rx="2" fill="#fde047" stroke="#78350f" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}

export const Cabin3DScene: React.FC<Cabin3DSceneProps> = ({
  lang,
  coins,
  ownedFurnitureIds,
  furniturePlacements,
  wallPlaques,
  ownerStats,
  characterAppearance,
  visitTarget,
  skipArrivalAnimation = false,
  onUpdateFurniturePlacements,
  onUpdateWallPlaques,
  onReturnToFishing,
  onOpenFurnitureShop,
  onExitVisitMode,
  onOpenFriendsCabinModal,
}) => {
  const isReadOnlyVisit = Boolean(visitTarget);
  const activePlacements = visitTarget ? visitTarget.furniturePlacements : furniturePlacements;
  const activeWallPlaques = visitTarget ? visitTarget.wallPlaques : wallPlaques;
  const activeStats = visitTarget ? visitTarget.stats : ownerStats;
  const activeAppearance = visitTarget ? visitTarget.appearance : characterAppearance;

  // Forest arrival walking cutscene before entering the 2D-with-3D-depth room
  const [scenePhase, setScenePhase] = useState<'forest_arrival' | 'interior'>(() =>
    skipArrivalAnimation || isReadOnlyVisit ? 'interior' : 'forest_arrival'
  );
  const [arrivalProgress, setArrivalProgress] = useState<number>(0);

  useEffect(() => {
    if (scenePhase !== 'forest_arrival') return;
    let rafId = 0;
    const startMs = performance.now();
    const durationMs = 1350;

    const tick = (now: number) => {
      const elapsed = now - startMs;
      const ratio = Math.min(1, elapsed / durationMs);
      setArrivalProgress(ratio);
      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setScenePhase('interior');
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [scenePhase]);

  // Editor state: 'furniture' | 'plaques'
  const [activeToolPanel, setActiveToolPanel] = useState<'furniture' | 'plaques'>('furniture');
  const [selectedFurnitureIdToPlace, setSelectedFurnitureIdToPlace] = useState<string | null>(null);
  const [selectedPlacedInstanceId, setSelectedPlacedInstanceId] = useState<string | null>(null);
  const [pendingRotation, setPendingRotation] = useState<0 | 90 | 180 | 270>(0);
  const [selectedPlaqueToHang, setSelectedPlaqueToHang] = useState<WallPlaqueTypeId | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Free manual drag-and-drop state on the cabin perspective floor
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [draggingItem, setDraggingItem] = useState<{
    instanceId: string;
    xPercent: number;
    yPercent: number;
  } | null>(null);
  const [hoverFloorPos, setHoverFloorPos] = useState<{
    xPercent: number;
    yPercent: number;
  } | null>(null);

  const dragMetaRef = useRef<{
    instanceId: string;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    moved: boolean;
    xPercent: number;
    yPercent: number;
  } | null>(null);

  const showToast = (msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => {
      setStatusToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // Count how many of each furniture ID the player owns vs placed
  const availableFurnitureCounts = useMemo(() => {
    const ownedMap: Record<string, number> = {};
    for (const id of ownedFurnitureIds) {
      ownedMap[id] = (ownedMap[id] ?? 0) + 1;
    }
    const placedMap: Record<string, number> = {};
    for (const p of activePlacements) {
      placedMap[p.furnitureId] = (placedMap[p.furnitureId] ?? 0) + 1;
    }
    return { ownedMap, placedMap };
  }, [ownedFurnitureIds, activePlacements]);

  const getClampedFloorPoint = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      return clampCabinFloorPoint(50, 68);
    }
    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;
    return clampCabinFloorPoint(rawX, rawY);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isReadOnlyVisit) return;
    if (selectedFurnitureIdToPlace && !dragMetaRef.current) {
      const pt = getClampedFloorPoint(e.clientX, e.clientY);
      setHoverFloorPos({ xPercent: pt.xPercent, yPercent: pt.yPercent });
    }
  };

  const handleStagePointerLeave = () => {
    setHoverFloorPos(null);
  };

  const handleStageFloorClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isReadOnlyVisit) return;
    // Ignore clicks on buttons inside the stage (placed items, wall plaques, action menus)
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-cabin-interactive="true"]')) return;

    const pt = getClampedFloorPoint(e.clientX, e.clientY);

    // 1. Place newly selected inventory item at the exact point clicked
    if (selectedFurnitureIdToPlace) {
      const owned = availableFurnitureCounts.ownedMap[selectedFurnitureIdToPlace] ?? 0;
      const placed = availableFurnitureCounts.placedMap[selectedFurnitureIdToPlace] ?? 0;
      if (owned - placed <= 0) {
        showToast(
          lang === 'es'
            ? 'Ya has colocado todas tus unidades de este mueble.'
            : 'You have already placed all owned units of this item.'
        );
        return;
      }

      const newInstanceId = `furn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const candidate: PlacedCabinFurniture = {
        instanceId: newInstanceId,
        furnitureId: selectedFurnitureIdToPlace,
        gridX: pt.approxGridX,
        gridZ: pt.approxGridZ,
        freeXPercent: pt.xPercent,
        freeYPercent: pt.yPercent,
        rotationDeg: pendingRotation,
      };

      onUpdateFurniturePlacements([...activePlacements, candidate]);
      setSelectedPlacedInstanceId(newInstanceId);
      setHoverFloorPos(null);

      if (owned - (placed + 1) <= 0) {
        setSelectedFurnitureIdToPlace(null);
      }
      return;
    }

    // 2. If an already-placed item is selected and the user taps another spot on the floor, move it smoothly there!
    if (selectedPlacedInstanceId) {
      const existing = activePlacements.find((p) => p.instanceId === selectedPlacedInstanceId);
      if (existing) {
        const moved: PlacedCabinFurniture = {
          ...existing,
          gridX: pt.approxGridX,
          gridZ: pt.approxGridZ,
          freeXPercent: pt.xPercent,
          freeYPercent: pt.yPercent,
        };
        onUpdateFurniturePlacements(
          activePlacements.map((p) => (p.instanceId === selectedPlacedInstanceId ? moved : p))
        );
        return;
      }
      setSelectedPlacedInstanceId(null);
    }
  };

  const handlePlacedItemPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    placed: PlacedCabinFurniture
  ) => {
    if (isReadOnlyVisit) return;
    // Do not start drag if pressing one of the floating Rotate / Remove buttons
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-cabin-action-btn="true"]')) return;

    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    const resolved = resolveCabinFurnitureFloorPos(placed);
    dragMetaRef.current = {
      instanceId: placed.instanceId,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      moved: false,
      xPercent: resolved.xPercent,
      yPercent: resolved.yPercent,
    };
  };

  const handlePlacedItemPointerMove = (
    e: React.PointerEvent<HTMLDivElement>,
    placed: PlacedCabinFurniture
  ) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.instanceId !== placed.instanceId || meta.pointerId !== e.pointerId) {
      return;
    }
    e.stopPropagation();

    const dx = e.clientX - meta.startClientX;
    const dy = e.clientY - meta.startClientY;
    if (!meta.moved && Math.hypot(dx, dy) >= 5) {
      meta.moved = true;
      setSelectedFurnitureIdToPlace(null);
      setSelectedPlacedInstanceId(placed.instanceId);
    }

    if (meta.moved) {
      const pt = getClampedFloorPoint(e.clientX, e.clientY);
      meta.xPercent = pt.xPercent;
      meta.yPercent = pt.yPercent;
      setDraggingItem({
        instanceId: placed.instanceId,
        xPercent: pt.xPercent,
        yPercent: pt.yPercent,
      });
    }
  };

  const finishPlacedItemPointer = (
    e: React.PointerEvent<HTMLDivElement>,
    placed: PlacedCabinFurniture
  ) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.instanceId !== placed.instanceId || meta.pointerId !== e.pointerId) {
      return;
    }
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const wasDragged = meta.moved;
    const finalX = meta.xPercent;
    const finalY = meta.yPercent;
    dragMetaRef.current = null;
    setDraggingItem(null);

    if (wasDragged) {
      const clamped = clampCabinFloorPoint(finalX, finalY);
      const updated: PlacedCabinFurniture = {
        ...placed,
        gridX: clamped.approxGridX,
        gridZ: clamped.approxGridZ,
        freeXPercent: clamped.xPercent,
        freeYPercent: clamped.yPercent,
      };
      onUpdateFurniturePlacements(
        activePlacements.map((p) => (p.instanceId === placed.instanceId ? updated : p))
      );
      setSelectedPlacedInstanceId(placed.instanceId);
    } else {
      // Short click/tap toggles selection to show prominent Rotate / Remove controls
      setSelectedFurnitureIdToPlace(null);
      setSelectedPlacedInstanceId((prev) =>
        prev === placed.instanceId ? null : placed.instanceId
      );
    }
  };

  const handleRotateSelectedPlaced = () => {
    if (isReadOnlyVisit || !selectedPlacedInstanceId) return;
    const existing = activePlacements.find((p) => p.instanceId === selectedPlacedInstanceId);
    if (!existing) return;

    const nextRot = rotateFurniture90(existing.rotationDeg);
    const candidate: PlacedCabinFurniture = {
      ...existing,
      rotationDeg: nextRot,
    };
    onUpdateFurniturePlacements(
      activePlacements.map((p) =>
        p.instanceId === selectedPlacedInstanceId ? candidate : p
      )
    );
  };

  const handleRemoveSelectedPlaced = () => {
    if (isReadOnlyVisit || !selectedPlacedInstanceId) return;
    onUpdateFurniturePlacements(
      activePlacements.filter((p) => p.instanceId !== selectedPlacedInstanceId)
    );
    setSelectedPlacedInstanceId(null);
  };

  const handleWallSlotClick = (slotId: CabinWallSlotId) => {
    if (isReadOnlyVisit) return;
    if (selectedPlaqueToHang) {
      const next = placeWallPlaqueOnSlot(activeWallPlaques, selectedPlaqueToHang, slotId);
      onUpdateWallPlaques(next);
      setSelectedPlaqueToHang(null);
      return;
    }
    // If clicking an occupied wall slot while in plaques mode without a new plaque selected, remove it
    const existingOnSlot = activeWallPlaques.find((p) => p.slotId === slotId);
    if (existingOnSlot && activeToolPanel === 'plaques') {
      onUpdateWallPlaques(removeWallPlaqueFromSlot(activeWallPlaques, slotId));
    }
  };

  // Build cosmetics list for AnglerSkinPreview
  const previewCosmetics = useMemo(() => {
    if (activeAppearance.equippedCosmetics && activeAppearance.equippedCosmetics.length > 0) {
      return activeAppearance.equippedCosmetics;
    }
    const list: string[] = [];
    if (activeAppearance.hatId) list.push(activeAppearance.hatId);
    if (activeAppearance.glassesId) list.push(activeAppearance.glassesId);
    if (activeAppearance.shirtId) list.push(activeAppearance.shirtId);
    return list;
  }, [activeAppearance]);

  const selectedPlacedObj = useMemo(
    () => activePlacements.find((p) => p.instanceId === selectedPlacedInstanceId) ?? null,
    [activePlacements, selectedPlacedInstanceId]
  );
  const selectedPlacedDef = useMemo(
    () =>
      selectedPlacedObj
        ? CABIN_FURNITURE_CATALOG.find((item) => item.id === selectedPlacedObj.furnitureId) ?? null
        : null,
    [selectedPlacedObj]
  );

  // ============================================================================
  // SCENE 1: 2D FOREST TRAIL ARRIVAL ANIMATION
  // ============================================================================
  if (scenePhase === 'forest_arrival') {
    const walkXPercent = 12 + arrivalProgress * 64;
    const walkBobY = Math.abs(Math.sin(arrivalProgress * Math.PI * 10)) * 8;

    return (
      <div
        data-testid="cabin-forest-arrival-scene"
        className="relative w-full h-[100dvh] overflow-hidden select-none bg-[#052e16] flex flex-col justify-between"
      >
        {/* Illustrated 2D Forest Backdrop & Path to the Wooden Cabin */}
        <svg
          viewBox="0 0 1200 700"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full object-cover"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="arrivalForestSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#042f2e" />
              <stop offset="55%" stopColor="#064e3b" />
              <stop offset="100%" stopColor="#14532d" />
            </linearGradient>
            <linearGradient id="arrivalPathGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#92400e" />
              <stop offset="50%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="1200" height="700" fill="url(#arrivalForestSky)" />

          {/* Volumetric Forest Sunbeams */}
          <polygon points="180,0 380,700 540,700 310,0" fill="#fef08a" opacity="0.11" />
          <polygon points="560,0 780,700 940,700 690,0" fill="#fef08a" opacity="0.14" />

          {/* Background Layered Pine Forest */}
          {[80, 210, 340, 480, 620, 760].map((tx, idx) => (
            <g key={idx} transform={`translate(${tx}, ${120 + (idx % 2) * 20})`}>
              <rect x="42" y="260" width="22" height="120" fill="#2c1608" />
              <polygon points="53,30 -15,190 121,190" fill="#022c22" />
              <polygon points="53,95 -28,270 134,270" fill="#064e3b" />
            </g>
          ))}

          {/* Forest Meadow Floor */}
          <rect x="0" y="470" width="1200" height="230" fill="#14532d" />
          <ellipse cx="600" cy="485" rx="640" ry="45" fill="#15803d" />

          {/* Winding Woodland Dirt Path leading to the Cabin Porch on the Right */}
          <path
            d="M0 575 Q320 555 580 575 T960 545 L1040 585 Q720 635 420 625 T0 645 Z"
            fill="url(#arrivalPathGrad)"
            stroke="#451a03"
            strokeWidth="3"
          />
          {/* Stepping Stones along the trail */}
          <ellipse cx="220" cy="605" rx="28" ry="10" fill="#78716c" />
          <ellipse cx="460" cy="598" rx="30" ry="11" fill="#78716c" />
          <ellipse cx="710" cy="595" rx="28" ry="10" fill="#78716c" />

          {/* Cozy Wooden Log Cabin Exterior on the Right */}
          <g transform="translate(810, 175)">
            {/* Stone Chimney with rising smoke */}
            <rect x="230" y="20" width="44" height="110" fill="#57534e" stroke="#292524" strokeWidth="4" />
            <circle cx="252" cy="-5" r="18" fill="#e7e5e4" opacity="0.6" />
            <circle cx="268" cy="-35" r="24" fill="#e7e5e4" opacity="0.4" />

            {/* Log Cabin Front & Side Walls in 2.5D Perspective */}
            <rect
              x="40"
              y="130"
              width="280"
              height="245"
              rx="6"
              fill="#78350f"
              stroke="#451a03"
              strokeWidth="5"
            />
            {[165, 200, 235, 270, 305, 340].map((ly) => (
              <line key={ly} x1="40" y1={ly} x2="320" y2={ly} stroke="#451a03" strokeWidth="4" />
            ))}

            {/* Pitched Timber Roof */}
            <polygon
              points="10,140 180,25 350,140"
              fill="#451a03"
              stroke="#fbbf24"
              strokeWidth="4"
            />

            {/* Glowing Warm Forest Cabin Windows */}
            <rect
              x="72"
              y="185"
              width="64"
              height="64"
              rx="6"
              fill="#fde047"
              stroke="#451a03"
              strokeWidth="5"
            />
            <line x1="104" y1="185" x2="104" y2="249" stroke="#451a03" strokeWidth="4" />
            <line x1="72" y1="217" x2="136" y2="217" stroke="#451a03" strokeWidth="4" />

            <rect
              x="228"
              y="185"
              width="64"
              height="64"
              rx="6"
              fill="#fde047"
              stroke="#451a03"
              strokeWidth="5"
            />
            <line x1="260" y1="185" x2="260" y2="249" stroke="#451a03" strokeWidth="4" />
            <line x1="228" y1="217" x2="292" y2="217" stroke="#451a03" strokeWidth="4" />

            {/* Invited Open Wooden Doorway with warm interior light */}
            <rect
              x="152"
              y="225"
              width="58"
              height="150"
              rx="6"
              fill="#f59e0b"
              stroke="#451a03"
              strokeWidth="5"
            />
            {/* Wooden Porch Steps */}
            <rect x="135" y="372" width="92" height="14" rx="3" fill="#92400e" stroke="#451a03" strokeWidth="3" />
          </g>
        </svg>

        {/* Walking 2D Player Character along the Forest Trail */}
        <div
          className="absolute z-20 pointer-events-none transition-none"
          style={{
            left: `${walkXPercent}%`,
            bottom: `${16 + walkBobY * 0.25}%`,
            transform: 'translate(-50%, 0)',
          }}
        >
          <div className="w-28 h-36 sm:w-36 sm:h-44 flex items-center justify-center drop-shadow-[0_12px_16px_rgba(0,0,0,0.65)]">
            <AnglerSkinPreview
              cosmetics={previewCosmetics}
              world="river"
              size="lg"
              characterBase={activeAppearance.gender === 'girl' ? 'chica' : 'chico'}
            />
          </div>
        </div>

        {/* Bottom Caption & Instant Skip Button */}
        <div className="relative z-30 mt-auto p-4 flex items-center justify-between bg-gradient-to-t from-black/80 via-black/40 to-transparent">
          <div className="flex items-center gap-2.5 text-amber-100">
            <Home className="w-5 h-5 text-amber-300" />
            <span className="font-display font-extrabold text-sm sm:text-base tracking-wide">
              {lang === 'es'
                ? 'Caminando por el sendero del bosque hacia tu cabaña...'
                : 'Walking along the forest trail toward your cabin...'}
            </span>
          </div>
          <button
            type="button"
            data-testid="skip-cabin-arrival-btn"
            onClick={() => setScenePhase('interior')}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1e1b4b] font-display font-black text-xs uppercase tracking-wider cursor-pointer shadow"
          >
            {lang === 'es' ? 'Entrar Ya' : 'Enter Now'}
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // SCENE 2: 2D CABIN INTERIOR WITH 3D DEPTH PERSPECTIVE
  // ============================================================================
  return (
    <div
      data-testid="cabin-25d-scene"
      className="relative w-full h-[100dvh] overflow-hidden select-none bg-[#1c1008] text-amber-50 flex flex-col justify-between"
    >
      {/* 2D ART WITH 3D PERSPECTIVE ROOM BACKDROP (Walls in depth, windows with forest light, vanishing-point wooden floor) */}
      <div className="absolute inset-0 pointer-events-none">
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            {/* Ceiling & Walls Warm Timber Gradients */}
            <linearGradient id="cabinCeilingGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1007" />
              <stop offset="100%" stopColor="#351d0d" />
            </linearGradient>
            <linearGradient id="cabinBackWallGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#542f16" />
              <stop offset="50%" stopColor="#6b3d1e" />
              <stop offset="100%" stopColor="#462611" />
            </linearGradient>
            <linearGradient id="cabinLeftWallGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3b200e" />
              <stop offset="100%" stopColor="#5c3418" />
            </linearGradient>
            <linearGradient id="cabinRightWallGrad" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#3b200e" />
              <stop offset="100%" stopColor="#5c3418" />
            </linearGradient>
            <linearGradient id="cabinFloorGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#693b1a" />
              <stop offset="45%" stopColor="#854b22" />
              <stop offset="100%" stopColor="#4e2b12" />
            </linearGradient>
            <linearGradient id="windowSunbeam" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* 1. VAULTED TIMBER CEILING IN PERSPECTIVE */}
          <polygon
            points="0,0 1440,0 1210,108 230,108"
            fill="url(#cabinCeilingGrad)"
            stroke="#241207"
            strokeWidth="3"
          />
          {/* Perspective Rafter Beams converging toward back wall */}
          {[280, 500, 720, 940, 1160].map((rx, i) => (
            <line
              key={i}
              x1={rx < 720 ? rx - 140 : rx > 720 ? rx + 140 : 720}
              y1="0"
              x2={rx}
              y2="108"
              stroke="#241207"
              strokeWidth="12"
            />
          ))}

          {/* 2. LEFT ANGLED WALL WITH FOREST WINDOW & DEPTH */}
          <polygon
            points="0,0 230,108 230,468 0,792"
            fill="url(#cabinLeftWallGrad)"
            stroke="#2a1609"
            strokeWidth="4"
          />
          {/* Left Wall Perspective Log Planks */}
          {[0.2, 0.38, 0.56, 0.74, 0.9].map((ratio, idx) => (
            <line
              key={idx}
              x1="0"
              y1={792 * ratio}
              x2="230"
              y2={108 + 360 * ratio}
              stroke="#2a1609"
              strokeWidth="3"
              opacity="0.7"
            />
          ))}

          {/* Left Wall Perspective Window looking into the Sunny Pine Forest */}
          <g>
            <polygon
              points="46,210 175,245 175,410 46,490"
              fill="#064e3b"
              stroke="#2c1608"
              strokeWidth="8"
            />
            {/* Sunny Forest Outside Left Window */}
            <polygon points="50,216 171,249 171,360 50,415" fill="#38bdf8" opacity="0.85" />
            <circle cx="132" cy="272" r="18" fill="#fef08a" />
            <polygon points="90,260 55,445 128,425" fill="#065f46" />
            <polygon points="140,275 105,435 170,410" fill="#047857" />
            {/* Window Mullions */}
            <line x1="115" y1="228" x2="115" y2="447" stroke="#2c1608" strokeWidth="6" />
            <line x1="46" y1="350" x2="175" y2="328" stroke="#2c1608" strokeWidth="6" />
          </g>

          {/* 3. RIGHT ANGLED WALL WITH ENTRANCE DOOR & FOREST WINDOW */}
          <polygon
            points="1210,108 1440,0 1440,792 1210,468"
            fill="url(#cabinRightWallGrad)"
            stroke="#2a1609"
            strokeWidth="4"
          />
          {[0.2, 0.38, 0.56, 0.74, 0.9].map((ratio, idx) => (
            <line
              key={idx}
              x1="1210"
              y1={108 + 360 * ratio}
              x2="1440"
              y2={792 * ratio}
              stroke="#2a1609"
              strokeWidth="3"
              opacity="0.7"
            />
          ))}
          {/* Cabin Wooden Door on Right Wall */}
          <polygon
            points="1265,240 1395,215 1395,685 1265,535"
            fill="#5c3418"
            stroke="#241207"
            strokeWidth="7"
          />
          {/* Small Forest Glass Pane in Door */}
          <polygon
            points="1295,275 1365,262 1365,360 1295,365"
            fill="#fde047"
            opacity="0.75"
            stroke="#241207"
            strokeWidth="5"
          />
          <circle cx="1282" cy="435" r="7" fill="#fbbf24" />

          {/* 4. BACK LOG WALL */}
          <rect
            x="230"
            y="108"
            width="980"
            height="360"
            fill="url(#cabinBackWallGrad)"
            stroke="#2a1609"
            strokeWidth="5"
          />
          {/* Horizontal Log Planks on Back Wall */}
          {[168, 228, 288, 348, 408].map((ly) => (
            <line
              key={ly}
              x1="230"
              y1={ly}
              x2="1210"
              y2={ly}
              stroke="#351c0c"
              strokeWidth="3.5"
            />
          ))}
          {/* Vertical Corner Timber Pillars */}
          <rect x="220" y="108" width="20" height="365" fill="#351c0c" />
          <rect x="1200" y="108" width="20" height="365" fill="#351c0c" />

          {/* Central Scenic Forest Window on Back Wall */}
          <g>
            <rect
              x="610"
              y="150"
              width="220"
              height="155"
              rx="6"
              fill="#0c4a6e"
              stroke="#2c1608"
              strokeWidth="10"
            />
            {/* Forest & Golden Sky View through Back Window */}
            <rect x="616" y="156" width="208" height="90" fill="#38bdf8" opacity="0.85" />
            <circle cx="775" cy="188" r="20" fill="#fef08a" />
            <polygon points="616,265 668,185 725,265" fill="#065f46" />
            <polygon points="685,268 742,178 805,268" fill="#047857" />
            <rect x="616" y="255" width="208" height="44" fill="#14532d" />
            {/* Window Panes Crossbars */}
            <line x1="720" y1="150" x2="720" y2="305" stroke="#2c1608" strokeWidth="7" />
            <line x1="610" y1="228" x2="830" y2="228" stroke="#2c1608" strokeWidth="7" />
            {/* Wooden Window Sill */}
            <rect x="598" y="302" width="244" height="12" rx="3" fill="#3b200e" />
          </g>

          {/* 5. VANISHING-POINT HARDWOOD FLOOR IN 3D PERSPECTIVE */}
          <polygon
            points="230,468 1210,468 1440,792 0,792"
            fill="url(#cabinFloorGrad)"
            stroke="#2a1609"
            strokeWidth="5"
          />
          {/* Baseboard shadow along the walls */}
          <line x1="230" y1="471" x2="1210" y2="471" stroke="#1c0d04" strokeWidth="8" opacity="0.65" />

          {/* Converging Perspective Plank Lines radiating from Vanishing Point (720, 210) */}
          {[-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((idx) => {
            const backX = 720 + idx * 80;
            const frontX = 720 + idx * 125;
            return (
              <line
                key={idx}
                x1={backX}
                y1="468"
                x2={frontX}
                y2="792"
                stroke="#3d210e"
                strokeWidth="2.5"
                opacity="0.7"
              />
            );
          })}

          {/* Horizontal Perspective Floor Depth Lines */}
          {[515, 568, 628, 698, 775].map((fy) => (
            <line
              key={fy}
              x1="0"
              y1={fy}
              x2="1440"
              y2={fy}
              stroke="#3d210e"
              strokeWidth="2"
              opacity="0.45"
            />
          ))}

          {/* Volumetric Diagonal Forest Light Beams across Room & Floor */}
          <polygon
            points="46,220 175,245 580,740 210,740"
            fill="url(#windowSunbeam)"
          />
          <polygon
            points="615,160 825,160 1020,660 520,660"
            fill="url(#windowSunbeam)"
          />
        </svg>
      </div>

      {/* ==========================================================================
          TOP CABIN BAR (NO PARCHMENT MAP BUTTON — ONLY ESSENTIAL CABIN CONTROLS)
      ========================================================================== */}
      <div className="relative z-40 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2.5 bg-gradient-to-b from-[#1e1007]/95 to-[#2c180b]/85 border-b-2 border-[#854d0e]/70 shadow-lg">
        {/* Cabin Title & Owner Badge */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-900/80 border border-amber-400/60 flex items-center justify-center shrink-0">
            <Home className="w-5 h-5 text-amber-300" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display font-black text-sm sm:text-base uppercase tracking-wide text-amber-100 truncate">
                {isReadOnlyVisit
                  ? lang === 'es'
                    ? `Cabaña de ${visitTarget?.ownerName ?? visitTarget?.username ?? ''}`
                    : `${visitTarget?.ownerName ?? visitTarget?.username ?? ''}'s Cabin`
                  : lang === 'es'
                  ? 'Cabaña del Bosque'
                  : 'Forest Cabin'}
              </h1>
              {isReadOnlyVisit && (
                <span
                  data-testid="cabin-visit-readonly-badge"
                  className="px-2 py-0.5 rounded bg-sky-900 text-sky-200 border border-sky-400/60 text-[10px] font-black uppercase flex items-center gap-1 shrink-0"
                >
                  <Eye className="w-3 h-3" />
                  <span>{lang === 'es' ? 'Solo Lectura' : 'Read Only'}</span>
                </span>
              )}
            </div>
            <p className="text-[11px] text-amber-200/80 truncate">
              {isReadOnlyVisit
                ? lang === 'es'
                  ? 'Visitando la cabaña de tu amigo/clan (los muebles no se pueden alterar)'
                  : 'Visiting friend/clan cabin (furniture cannot be altered)'
                : lang === 'es'
                ? 'Arrastra libremente tus muebles al punto exacto del suelo · Toca un objeto para rotarlo o eliminarlo'
                : 'Freely drag your furniture to any exact floor spot · Tap an object to rotate or remove it'}
            </p>
          </div>
        </div>

        {/* Essential Cabin Buttons: Decorar/Muebles, Placas de Pared, Tienda, Volver a Pescar */}
        <div className="flex items-center gap-2 flex-wrap">
          {!isReadOnlyVisit && (
            <>
              <button
                type="button"
                data-testid="cabin-tab-inventory"
                onClick={() => {
                  setActiveToolPanel('furniture');
                  setSelectedPlaqueToHang(null);
                }}
                className={`px-3 py-1.5 rounded-xl font-display font-extrabold text-xs flex items-center gap-1.5 border transition-all cursor-pointer ${
                  activeToolPanel === 'furniture'
                    ? 'bg-amber-400 text-[#2c1608] border-white shadow-md'
                    : 'bg-[#3b200e] hover:bg-[#542f16] text-amber-100 border-amber-500/40'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                <span>{lang === 'es' ? 'Decorar / Muebles' : 'Decorate / Furniture'}</span>
              </button>

              <button
                type="button"
                data-testid="cabin-tab-plaques"
                onClick={() => {
                  setActiveToolPanel('plaques');
                  setSelectedFurnitureIdToPlace(null);
                  setSelectedPlacedInstanceId(null);
                }}
                className={`px-3 py-1.5 rounded-xl font-display font-extrabold text-xs flex items-center gap-1.5 border transition-all cursor-pointer ${
                  activeToolPanel === 'plaques'
                    ? 'bg-amber-400 text-[#2c1608] border-white shadow-md'
                    : 'bg-[#3b200e] hover:bg-[#542f16] text-amber-100 border-amber-500/40'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>{lang === 'es' ? 'Placas de Pared' : 'Wall Plaques'}</span>
              </button>

              {onOpenFurnitureShop && (
                <button
                  type="button"
                  data-testid="cabin-open-main-shop-btn"
                  onClick={onOpenFurnitureShop}
                  className="px-3 py-1.5 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white font-display font-extrabold text-xs border border-sky-300/70 shadow flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>{lang === 'es' ? 'Tienda de Muebles' : 'Furniture Shop'}</span>
                </button>
              )}
            </>
          )}

          {isReadOnlyVisit && (
            <button
              type="button"
              data-testid="cabin-exit-visit-btn"
              onClick={onExitVisitMode}
              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-display font-extrabold text-xs border border-amber-300 shadow cursor-pointer"
            >
              {lang === 'es' ? 'Volver a Mi Cabaña' : 'Back to My Cabin'}
            </button>
          )}

          <button
            type="button"
            data-testid="cabin-return-fishing-btn"
            onClick={onReturnToFishing}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-display font-extrabold text-xs uppercase tracking-wider border border-emerald-300/70 shadow flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'es' ? 'Volver a Pescar' : 'Return to Fishing'}</span>
          </button>
        </div>
      </div>

      {/* ==========================================================================
          INTERACTIVE 2.5D ROOM STAGE (WALL PLAQUE SLOTS + FREE-DRAG FLOOR + CHARACTER)
      ========================================================================== */}
      <div
        ref={stageRef}
        data-testid="cabin-floor-free-stage"
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
        onClick={handleStageFloorClick}
        className={`relative flex-1 w-full overflow-hidden ${
          selectedFurnitureIdToPlace ? 'cursor-crosshair' : ''
        }`}
      >
        {/* Status Toast Notification */}
        {statusToast && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#2c1608]/95 border-2 border-amber-400 text-amber-100 font-display font-extrabold text-xs shadow-xl">
            {statusToast}
          </div>
        )}

        {/* 1. WALL STAT PLAQUE SLOTS ON THE CABIN WALLS */}
        {CABIN_WALL_SLOTS.map((slot) => {
          const placed = activeWallPlaques.find((p) => p.slotId === slot.slotId);
          const plaqueDef = placed
            ? CABIN_WALL_PLAQUES.find((d) => d.id === placed.plaqueId)
            : null;
          const formatted = placed
            ? formatPlaqueStatValue(placed.plaqueId, activeStats, lang)
            : null;
          const showEmptySlot =
            !isReadOnlyVisit &&
            (activeToolPanel === 'plaques' || Boolean(selectedPlaqueToHang));

          if (!placed && !showEmptySlot) return null;

          return (
            <button
              key={slot.slotId}
              type="button"
              data-cabin-interactive="true"
              data-testid={`cabin-wall-slot-${slot.slotId}`}
              disabled={isReadOnlyVisit}
              onClick={(e) => {
                e.stopPropagation();
                handleWallSlotClick(slot.slotId);
              }}
              style={{
                left: `${slot.screenPos.leftPercent}%`,
                top: `${slot.screenPos.topPercent}%`,
                transform: `translate(-50%, -50%) skewY(${slot.screenPos.perspectiveSkewDeg}deg)`,
              }}
              className={`absolute z-20 transition-all ${
                placed
                  ? 'w-28 sm:w-36 p-2 rounded-xl border-2 shadow-[0_8px_20px_rgba(0,0,0,0.65)] bg-gradient-to-b from-[#2c180b] to-[#1a0d05]'
                  : 'w-24 sm:w-32 h-16 rounded-xl border-2 border-dashed border-amber-300/80 bg-amber-500/20 hover:bg-amber-400/35 flex flex-col items-center justify-center'
              } ${isReadOnlyVisit ? 'cursor-default' : 'cursor-pointer hover:scale-105'}`}
            >
              {placed && plaqueDef && formatted ? (
                <div
                  className="w-full rounded-lg p-1.5 border text-center"
                  style={{
                    borderColor: plaqueDef.badgeColor,
                    backgroundColor: 'rgba(20, 10, 4, 0.75)',
                  }}
                >
                  <div
                    className="text-[8px] sm:text-[9px] font-display font-black uppercase tracking-wider truncate"
                    style={{ color: plaqueDef.badgeColor }}
                  >
                    {formatted.title}
                  </div>
                  <div className="text-sm sm:text-base font-display font-black text-white tabular-nums leading-tight my-0.5">
                    {formatted.valueText}
                  </div>
                  <div className="text-[8px] text-amber-200/80 font-semibold truncate">
                    {formatted.subtitle}
                  </div>
                </div>
              ) : (
                <div className="text-center px-1">
                  <span className="block text-[9px] font-display font-black uppercase text-amber-200">
                    {lang === 'es' ? '+ Colgar Placa' : '+ Hang Plaque'}
                  </span>
                  <span className="block text-[8px] text-amber-100/80 truncate">
                    {lang === 'es' ? slot.labelEs : slot.labelEn}
                  </span>
                </div>
              )}
            </button>
          );
        })}

        {/* 2. FREE FLOOR PLACEMENT GUIDE & LIVE GHOST PREVIEW (No rigid grid!) */}
        {!isReadOnlyVisit && selectedFurnitureIdToPlace && (() => {
          const def = CABIN_FURNITURE_CATALOG.find((item) => item.id === selectedFurnitureIdToPlace);
          if (!def) return null;
          const previewPt = hoverFloorPos
            ? clampCabinFloorPoint(hoverFloorPos.xPercent, hoverFloorPos.yPercent)
            : clampCabinFloorPoint(50, 70);
          const isWide = def.gridWidth >= 2;

          return (
            <div className="absolute inset-0 z-15 pointer-events-none">
              {/* Soft golden outline over the free-placement floor zone */}
              <div
                className="absolute inset-x-[6%] top-[52%] bottom-[6%] rounded-2xl border-2 border-dashed border-amber-300/60 bg-amber-300/10 flex items-start justify-center pt-2"
              >
                <span className="px-3 py-1 rounded-full bg-[#1e1007]/85 border border-amber-400/70 text-[11px] font-display font-extrabold text-amber-200 shadow">
                  {lang === 'es'
                    ? 'Pulsa en cualquier punto del suelo para colocarlo libremente'
                    : 'Click anywhere on the floor to place freely'}
                </span>
              </div>

              {/* Ghost preview following the cursor */}
              {hoverFloorPos && (
                <div
                  style={{
                    left: `${previewPt.xPercent}%`,
                    top: `${previewPt.yPercent}%`,
                    transform: `translate(-50%, -78%) scale(${previewPt.depthScale.toFixed(2)})`,
                  }}
                  className="absolute opacity-75 drop-shadow-[0_0_16px_rgba(251,191,36,0.75)]"
                >
                  <CabinFurnitureIllustrationSvg
                    furnitureId={def.id}
                    rotationDeg={pendingRotation}
                    className={
                      isWide ? 'w-28 h-28 sm:w-36 sm:h-36' : 'w-20 h-20 sm:w-28 sm:h-28'
                    }
                  />
                </div>
              )}
            </div>
          );
        })()}

        {/* 3. PLACED 2.5D FURNITURE ITEMS (FREE MANUAL DRAG + CLICK FOR ROTATE/DELETE) */}
        {activePlacements.map((placed) => {
          const def = CABIN_FURNITURE_CATALOG.find((item) => item.id === placed.furnitureId);
          if (!def) return null;
          const isDraggingThis = draggingItem?.instanceId === placed.instanceId;
          const proj = isDraggingThis
            ? clampCabinFloorPoint(draggingItem.xPercent, draggingItem.yPercent)
            : resolveCabinFurnitureFloorPos(placed);
          const isSelected = selectedPlacedInstanceId === placed.instanceId;
          const zOrder = isDraggingThis ? 80 : def.isRug ? 12 : isSelected ? 70 : proj.zIndex;
          const isWide = def.gridWidth >= 2;

          return (
            <div
              key={placed.instanceId}
              data-cabin-interactive="true"
              data-testid={`cabin-placed-furniture-${placed.furnitureId}`}
              onPointerDown={(e) => handlePlacedItemPointerDown(e, placed)}
              onPointerMove={(e) => handlePlacedItemPointerMove(e, placed)}
              onPointerUp={(e) => finishPlacedItemPointer(e, placed)}
              onPointerCancel={(e) => finishPlacedItemPointer(e, placed)}
              style={{
                left: `${proj.xPercent}%`,
                top: `${proj.yPercent}%`,
                zIndex: zOrder,
                touchAction: 'none',
                transform: `translate(-50%, -78%) scale(${(
                  proj.depthScale * (isDraggingThis ? 1.06 : 1)
                ).toFixed(2)})`,
              }}
              className={`absolute select-none ${
                isDraggingThis ? 'transition-none cursor-grabbing' : 'transition-transform duration-100'
              } ${!isReadOnlyVisit && !isDraggingThis ? 'cursor-grab' : ''}`}
            >
              <div
                className={`group relative flex flex-col items-center ${
                  isSelected
                    ? 'ring-4 ring-amber-400 rounded-2xl bg-amber-400/15 p-1 shadow-[0_0_24px_rgba(251,191,36,0.5)]'
                    : isReadOnlyVisit
                    ? ''
                    : 'hover:brightness-110'
                }`}
              >
                <CabinFurnitureIllustrationSvg
                  furnitureId={placed.furnitureId}
                  rotationDeg={placed.rotationDeg}
                  className={
                    isWide
                      ? 'w-28 h-28 sm:w-36 sm:h-36'
                      : 'w-20 h-20 sm:w-28 sm:h-28'
                  }
                />
                {isDraggingThis && (
                  <span className="mt-0.5 px-2 py-0.5 rounded-full bg-[#1e1007]/90 border border-amber-400 text-[9px] font-black text-amber-200 whitespace-nowrap">
                    {lang === 'es' ? 'Suelta para fijar aquí' : 'Release to drop here'}
                  </span>
                )}
              </div>

              {/* Prominent Floating Rotate & Remove Action Bar when selected */}
              {isSelected && !isReadOnlyVisit && !isDraggingThis && (
                <div
                  data-cabin-action-btn="true"
                  className="absolute -top-12 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#1a0d05]/95 border-2 border-amber-400 shadow-[0_8px_24px_rgba(0,0,0,0.85)] whitespace-nowrap"
                >
                  <button
                    type="button"
                    data-cabin-action-btn="true"
                    data-testid="cabin-rotate-placed-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRotateSelectedPlaced();
                    }}
                    title={lang === 'es' ? 'Rotar 90°' : 'Rotate 90°'}
                    className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#1e1007] font-display font-black text-[11px] flex items-center gap-1 cursor-pointer shadow-xs"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>{lang === 'es' ? 'Rotar 90°' : 'Rotate 90°'}</span>
                  </button>
                  <button
                    type="button"
                    data-cabin-action-btn="true"
                    data-testid="cabin-remove-placed-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveSelectedPlaced();
                    }}
                    title={lang === 'es' ? 'Quitar / Eliminar de la cabaña' : 'Remove from cabin'}
                    className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display font-black text-[11px] flex items-center gap-1 cursor-pointer shadow-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{lang === 'es' ? 'Eliminar' : 'Remove'}</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {/* 4. 2D PLAYER CHARACTER STANDING IN THE CABIN ROOM WITH EQUIPPED CLOTHES & PLATINUM T-SHIRT */}
        <div
          data-testid="cabin-character-avatar"
          style={{
            left: '50%',
            top: '68%',
            zIndex: 42,
            transform: 'translate(-50%, -82%)',
          }}
          className="absolute pointer-events-none flex flex-col items-center"
        >
          <div className="w-28 h-36 sm:w-36 sm:h-44 flex items-center justify-center drop-shadow-[0_14px_18px_rgba(0,0,0,0.65)]">
            <AnglerSkinPreview
              cosmetics={previewCosmetics}
              world="river"
              size="lg"
              characterBase={activeAppearance.gender === 'girl' ? 'chica' : 'chico'}
            />
          </div>
          <span className="mt-0.5 px-2.5 py-0.5 rounded-full bg-[#1e1007]/85 border border-amber-400/60 text-amber-200 font-display font-extrabold text-[10px] shadow">
            {isReadOnlyVisit
              ? visitTarget?.ownerName ?? visitTarget?.username
              : lang === 'es'
              ? 'Tu Pescador/a'
              : 'Your Angler'}
          </span>
        </div>
      </div>

      {/* ==========================================================================
          BOTTOM CABIN DECORATION & WALL PLAQUES DOCK
      ========================================================================== */}
      {!isReadOnlyVisit && (
        <div
          data-testid="cabin-bottom-dock"
          className="relative z-40 bg-gradient-to-t from-[#160b04] via-[#241308] to-[#2e190b] border-t-2 border-[#b45309] px-3 sm:px-5 py-2.5 shadow-[0_-12px_35px_rgba(0,0,0,0.75)]"
        >
          {activeToolPanel === 'furniture' ? (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-display font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5 truncate">
                    <Move className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {selectedPlacedDef
                        ? lang === 'es'
                          ? `${selectedPlacedDef.nameEs} seleccionado · Arrástralo libremente o usa Rotar / Eliminar`
                          : `${selectedPlacedDef.nameEn} selected · Drag freely or use Rotate / Remove`
                        : selectedFurnitureIdToPlace
                        ? lang === 'es'
                          ? 'Pulsa en cualquier punto del suelo para soltar el mueble ahí'
                          : 'Click any exact spot on the floor to drop the item there'
                        : lang === 'es'
                        ? 'Tus Muebles · Elige uno para colocar o arrastra cualquier mueble ya puesto'
                        : 'Your Furniture · Pick one to place or drag any placed item freely'}
                    </span>
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {selectedPlacedInstanceId && (
                    <>
                      <button
                        type="button"
                        data-testid="cabin-dock-rotate-btn"
                        onClick={handleRotateSelectedPlaced}
                        className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#1e1007] font-display font-black text-[11px] flex items-center gap-1 cursor-pointer shadow-xs"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>{lang === 'es' ? 'Rotar 90°' : 'Rotate 90°'}</span>
                      </button>
                      <button
                        type="button"
                        data-testid="cabin-dock-remove-btn"
                        onClick={handleRemoveSelectedPlaced}
                        className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-display font-black text-[11px] flex items-center gap-1 cursor-pointer shadow-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{lang === 'es' ? 'Eliminar / Quitar' : 'Remove'}</span>
                      </button>
                    </>
                  )}
                  {selectedFurnitureIdToPlace && (
                    <button
                      type="button"
                      onClick={() => setPendingRotation((r) => rotateFurniture90(r))}
                      className="px-2.5 py-1 rounded-lg bg-amber-900/90 hover:bg-amber-800 text-amber-200 border border-amber-400/50 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCw className="w-3 h-3" />
                      <span>
                        {lang === 'es' ? `Rotación: ${pendingRotation}°` : `Rotation: ${pendingRotation}°`}
                      </span>
                    </button>
                  )}
                  {(selectedFurnitureIdToPlace || selectedPlacedInstanceId) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFurnitureIdToPlace(null);
                        setSelectedPlacedInstanceId(null);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-[11px] font-bold cursor-pointer"
                    >
                      {lang === 'es' ? 'Deseleccionar' : 'Deselect'}
                    </button>
                  )}
                </div>
              </div>

              {/* Owned Furniture Horizontal Strip */}
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1 pt-0.5">
                {CABIN_FURNITURE_CATALOG.map((item) => {
                  const ownedCount = availableFurnitureCounts.ownedMap[item.id] ?? 0;
                  const placedCount = availableFurnitureCounts.placedMap[item.id] ?? 0;
                  const remainingCount = Math.max(0, ownedCount - placedCount);
                  const isSelected = selectedFurnitureIdToPlace === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`cabin-inventory-item-${item.id}`}
                      onClick={() => {
                        setSelectedPlacedInstanceId(null);
                        if (remainingCount <= 0) {
                          if (onOpenFurnitureShop) {
                            onOpenFurnitureShop();
                          } else {
                            showToast(
                              lang === 'es'
                                ? 'Compra este mueble en la sección Muebles y Decoración de la Tienda.'
                                : 'Buy this furniture in the Furniture & Decor tab of the Shop.'
                            );
                          }
                          return;
                        }
                        setSelectedFurnitureIdToPlace((prev) =>
                          prev === item.id ? null : item.id
                        );
                      }}
                      className={`group shrink-0 w-28 sm:w-32 p-2 rounded-xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500/25 border-amber-300 ring-2 ring-amber-400 scale-[1.02]'
                          : remainingCount > 0
                          ? 'bg-[#351d0d] hover:bg-[#462611] border-amber-600/60'
                          : 'bg-[#1c1008]/80 border-neutral-700/70 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="relative w-14 h-14 flex items-center justify-center">
                        <CabinFurnitureIllustrationSvg
                          furnitureId={item.id}
                          className="w-13 h-13"
                        />
                        <span
                          className={`absolute -top-1 -right-2 px-1.5 py-0.5 rounded-full text-[9px] font-black tabular-nums border ${
                            remainingCount > 0
                              ? 'bg-emerald-700 text-white border-emerald-300'
                              : 'bg-neutral-800 text-neutral-400 border-neutral-600'
                          }`}
                        >
                          x{remainingCount}
                        </span>
                      </div>
                      <span className="text-[11px] font-display font-extrabold text-amber-100 truncate w-full text-center">
                        {lang === 'es' ? item.nameEs : item.nameEn}
                      </span>
                      <span className="text-[9px] font-bold text-amber-300/80">
                        {remainingCount > 0
                          ? lang === 'es'
                            ? 'Colocar en suelo'
                            : 'Place on floor'
                          : lang === 'es'
                          ? 'Ir a Tienda'
                          : 'Go to Shop'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* MANUAL WALL STAT PLAQUES DOCK */
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-display font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {selectedPlaqueToHang
                      ? lang === 'es'
                        ? 'Ahora pulsa un hueco de la pared arriba para colgar esta placa'
                        : 'Now click a wall slot above to hang this plaque'
                      : lang === 'es'
                      ? 'Elige una placa de estadísticas para colgarla manualmente en la pared'
                      : 'Select a stat plaque to manually hang it on the wall'}
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {CABIN_WALL_PLAQUES.map((plaque) => {
                  const formatted = formatPlaqueStatValue(plaque.id, activeStats, lang);
                  const hungSlot = activeWallPlaques.find((p) => p.plaqueId === plaque.id);
                  const isSelected = selectedPlaqueToHang === plaque.id;

                  return (
                    <button
                      key={plaque.id}
                      type="button"
                      data-testid={`cabin-plaque-item-${plaque.id}`}
                      onClick={() =>
                        setSelectedPlaqueToHang((prev) =>
                          prev === plaque.id ? null : plaque.id
                        )
                      }
                      className={`shrink-0 w-36 sm:w-40 p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500/25 border-amber-300 ring-2 ring-amber-400'
                          : hungSlot
                          ? 'bg-emerald-950/60 border-emerald-500/60'
                          : 'bg-[#351d0d] hover:bg-[#462611] border-amber-700/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="text-[9px] font-display font-black uppercase tracking-wider truncate"
                          style={{ color: plaque.badgeColor }}
                        >
                          {formatted.title}
                        </span>
                        {hungSlot && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[8px] font-black flex items-center gap-0.5 shrink-0">
                            <Check className="w-2.5 h-2.5" />
                            <span>{lang === 'es' ? 'Colgada' : 'Hung'}</span>
                          </span>
                        )}
                      </div>
                      <div className="text-base font-display font-black text-white tabular-nums mt-0.5">
                        {formatted.valueText}
                      </div>
                      <div className="text-[10px] text-amber-200/80 truncate">
                        {hungSlot
                          ? lang === 'es'
                            ? 'Pulsa para cambiar de pared'
                            : 'Click to move on wall'
                          : lang === 'es'
                          ? 'Pulsa para colgar en pared'
                          : 'Click to hang on wall'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
