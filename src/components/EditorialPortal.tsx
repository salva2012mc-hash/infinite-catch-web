import React, { useMemo, useState } from 'react';
import { ArrowUp, BookOpen, Mail, Play } from 'lucide-react';
import type { Language } from '../game/i18n';
import {
  BAIT_GUIDE_ROWS,
  EDITORIAL_HEADER_COPY,
  EDITORIAL_SECTION_LINKS,
  EXPANDED_FAQS,
  FaqCategory,
  ROD_GUIDE_ROWS,
  SUIT_GUIDE_ROWS,
  getLangText,
} from '../game/editorialPortalContent';

interface EditorialPortalProps {
  lang: Language;
  onStartGame: () => void;
  onScrollToTop: () => void;
}

export const EditorialPortal: React.FC<EditorialPortalProps> = ({
  lang,
  onStartGame,
  onScrollToTop,
}) => {
  const [faqCategory, setFaqCategory] = useState<FaqCategory>('all');

  const filteredFaqs = useMemo(() => {
    if (faqCategory === 'all') return EXPANDED_FAQS;
    return EXPANDED_FAQS.filter((item) => item.category === faqCategory);
  }, [faqCategory]);

  const isEn = lang === 'en';
  const tr = (es: string, en: string) => getLangText(lang, es, en);

  return (
    <article
      id="editorial-guide"
      data-testid="editorial-guide-portal"
      className="select-text bg-[#f8fafc] text-[#0f2942] border-t border-slate-200"
    >
      {/* Centered Editorial Wrapper */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 flex flex-col items-center">
        {/* Header Intro */}
        <header className="w-full text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs sm:text-sm font-semibold text-[#0284c7] tracking-wider uppercase mb-2">
            {tr(
              EDITORIAL_HEADER_COPY.guideHeaderKickerEs,
              EDITORIAL_HEADER_COPY.guideHeaderKickerEn
            )}
          </p>
          <h1
            className="font-display font-extrabold text-[#0f2942] tracking-tight leading-[1.15] mb-4"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', textWrap: 'balance' }}
          >
            {tr(
              EDITORIAL_HEADER_COPY.guideHeaderTitleEs,
              EDITORIAL_HEADER_COPY.guideHeaderTitleEn
            )}
          </h1>
          <p className="text-base sm:text-lg text-[#334155] leading-relaxed">
            {tr(
              EDITORIAL_HEADER_COPY.guideHeaderLeadEs,
              EDITORIAL_HEADER_COPY.guideHeaderLeadEn
            )}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#475569] tabular-nums">
            <span>{tr('130 especies jugables', '130 playable species')}</span>
            <span aria-hidden="true">·</span>
            <span>{tr('Niveles 1 a 100', 'Levels 1 to 100')}</span>
            <span aria-hidden="true">·</span>
            <span>{tr('PC y móvil sin descargas', 'Browser-native PC & mobile')}</span>
            <span aria-hidden="true">·</span>
            <span>{tr('Guardado local y nube Google', 'Local + Google cloud sync')}</span>
          </div>
        </header>

        {/* Quick Chapter Navigation */}
        <nav
          aria-label={tr('Índice de secciones', 'Guide table of contents')}
          className="w-full max-w-3xl mx-auto my-6 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs"
        >
          <div className="flex items-center justify-between gap-4 mb-3 pb-2 border-b border-slate-100">
            <span className="inline-flex items-center gap-2 text-sm font-display font-bold text-[#0f2942]">
              <BookOpen className="w-4 h-4 text-[#0284c7]" aria-hidden="true" />
              <span>{tr('Índice de la guía', 'Handbook Contents')}</span>
            </span>
            <button
              type="button"
              onClick={onScrollToTop}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284c7] hover:text-[#0369a1] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr(EDITORIAL_HEADER_COPY.backToGameEs, EDITORIAL_HEADER_COPY.backToGameEn)}</span>
            </button>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            {EDITORIAL_SECTION_LINKS.map((link, idx) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className="block px-3 py-2 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-[#0284c7] hover:text-[#0284c7] transition-colors text-[#334155] font-medium truncate"
                >
                  <span className="tabular-nums text-[#64748b] mr-2">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  {isEn ? link.labelEn : link.labelEs}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Content Sections Container */}
        <div className="w-full max-w-3xl mx-auto space-y-16 mt-8">
          {/* 01. Complete Overview */}
          <section id="sec-overview" className="scroll-mt-8 pt-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0f2942] tracking-tight mb-4 text-center sm:text-left">
              {tr('01. Visión general de Infinite Catch', '01. Complete overview of Infinite Catch')}
            </h2>
            <div className="space-y-4 text-base text-[#334155] leading-[1.8] bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
              <p>
                {tr(
                  'Infinite Catch es un juego arcade de pesca y progresión continua diseñado directamente para navegador web en infinite-catch.netlify.app. Combinando una estética limpia de muelle invernal sobre aguas heladas con reinos fantásticos como el Inframundo Volcánico, el juego propone un bucle claro y gratificante: lanzar el sedal, responder a la picada, superar el minijuego de tensión según la rareza de la criatura, vender o coleccionar cada captura con su peso real en kilogramos y reinvertir las monedas en mejores cañas, cebos, mochila, trajes especiales y decoración para tu cabaña.',
                  'Infinite Catch is a browser-native fishing arcade and progression RPG hosted at infinite-catch.netlify.app. Pairing a crisp winter riverbank aesthetic with volcanic underworld realms, it delivers an immediately readable gameplay loop: cast your line, react to the bite cue, master a tension-based reel challenge tailored to species rarity, store catches with randomized realistic weights, and invest your earnings into stronger rods, finite tactical baits, backpack expansions, full-stat outfits, and 3D cabin decor.'
                )}
              </p>
              <p>
                {tr(
                  'A diferencia de los juegos de clics pasivos donde todo ocurre de forma automática, Infinite Catch equilibra la relajación de las tiradas rápidas con momentos de habilidad real. Capturar una especie común apenas exige un reflejo ágil, mientras que enganchar una pieza Épica, Legendaria o un Secreto Abisal activa pruebas de ritmo y equilibrio de barra que ponen a prueba tu precisión bajo presión. Cada captura suma puntos de experiencia hacia el nivel 100, rellena el Índice de Especies y avanza misiones diarias.',
                  'Unlike purely idle clickers where outcomes run unattended, Infinite Catch balances relaxed casting with hands-on skill checks. Common catches resolve briskly for steady coins and XP, whereas Epic, Legendary, Secret, and Abyssal Secret encounters demand rapid pull bursts and steady tension-bar control. Every catch grants experience toward Level 100, logs personal record weights in your Species Index, and advances Daily Quests.'
                )}
              </p>
              <p>
                {tr(
                  'El diseño del ritmo está pensado tanto para partidas cortas de cinco minutos como para campañas largas de coleccionismo. En una sesión breve puedes completar un par de misiones diarias, vaciar la mochila en el mercado y abrir el Cofre de la Suerte cada 100 capturas. A largo plazo esperan 130 especies jugables repartidas entre el Río Normal y el Inframundo Volcánico, Maestrías de Oro (50 capturas) y Platino (100 capturas) por cada especie, clanes de hasta 30 jugadores y clasificación mundial sincronizada.',
                  'The pacing accommodates both five-minute breaks and multi-week completionist runs. In a short session you can clear Daily Quests, cash out a full backpack at the market stalls, or trigger the 100-catch Lucky Chest. Over longer horizons you can pursue 130 active species across the Normal River and Volcanic Underworld, earn Gold (50 catches) and Platinum (100 catches) Species Masteries, customize your 3D Forest Cabin, and climb global or 30-member clan rankings.'
                )}
              </p>
            </div>
          </section>

          {/* 02. Detailed Guide to Controls & Core Mechanics */}
          <section id="sec-mechanics" className="scroll-mt-8 pt-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0f2942] tracking-tight mb-4 text-center sm:text-left">
              {tr(
                '02. Guía detallada de controles y mecánicas principales',
                '02. Detailed guide to controls and core mechanics'
              )}
            </h2>
            <p className="text-base text-[#334155] leading-relaxed mb-6 text-center sm:text-left">
              {tr(
                'Dominar Infinite Catch empieza por entender exactamente qué ocurre en cada fase de una tirada y cómo interactúan el equipo, el peso de cada pez y las escenas del mundo.',
                'Mastering Infinite Catch begins with understanding each phase of a fishing cast and how your gear, catch weight physics, and world scenes connect together.'
              )}
            </p>

            <div className="grid grid-cols-1 gap-5">
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <h3 className="font-display font-bold text-lg text-[#0f2942] mb-2">
                  {tr('Paso 1: Lanzamiento y espera en el agua', 'Step 1: Casting and waiting on the line')}
                </h3>
                <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                  {tr(
                    'Desde el muelle pulsa el botón principal de anzuelo (o Espacio / Enter en ordenador). Tu personaje lanza la boya —o el gusano si llevas un cebo equipado— durante un tiempo determinado por la caña y la velocidad del cebo (de 5 segundos base hasta 2 segundos o menos). Si vuelves a pulsar antes de que aparezca la picada, recoges el sedal sin gastar cargas de cebo ni perder objetos.',
                    'At the dock, press the main hook action button (or Space / Enter on desktop). Your angler casts the bobber—or active worm bait—for a duration shaped by your rod and bait speed multiplier (from 5 seconds baseline down to 2 seconds or faster). Pulling back early during the wait cancels cleanly back to idle without wasting bait charges.'
                  )}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <h3 className="font-display font-bold text-lg text-[#0f2942] mb-2">
                  {tr('Paso 2: Señal de picada («¡!») y minijuego de tensión', 'Step 2: Bite cue ("!") and tension minigame')}
                </h3>
                <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                  {tr(
                    'Cuando la boya se hunde y aparece «¡!», pulsa rápido para clavar la captura. Las especies Comunes se cobran al instante; de Rara a Legendaria entran en un duelo en dos fases: primero pulsaciones rápidas (clic, toque o Espacio/Enter) para vencer el tirón inicial, y después mantener pulsado (Espacio, Flecha Arriba, W o dedo en pantalla) para estabilizar el marcador dentro de la zona verde. Los Secretos Abisales encadenan 3 fases intensas.',
                    'When the bobber dips and "!" flashes, strike immediately. Common catches land right away; Rare through Legendary encounters launch a two-stage fight—first rapid taps/clicks (or Space/Enter) to reach the target pull count, followed by holding (Space, ArrowUp, W, or touch-hold) to balance the indicator inside the green target zone. Abyssal Secrets escalate through three consecutive stages.'
                  )}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <h3 className="font-display font-bold text-lg text-[#0f2942] mb-2">
                  {tr('Paso 3: Mochila, pesos reales en kg y Mercado', 'Step 3: Backpack slots, kg weights & Market')}
                </h3>
                <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                  {tr(
                    'Cada ejemplar genera un peso único dentro del rango natural o fantástico de su especie. Un pez más pesado paga más monedas al venderlo y actualiza tu récord personal en el Índice. Empiezas con 10 espacios en la mochila (ampliables hasta 100). Cuando se llena, camina al Mercado junto al río o sobre la pasarela de lava para vender tus capturas y comprar mejoras.',
                    'Every specimen rolls a realistic weight within its species bounds. Heavier fish pay noticeably higher coin values and set personal weight records in your Index. You begin with 10 backpack slots (expandable up to 100). When full, walk to the Market stalls along the shore or lava boardwalk to sell your catch and upgrade gear.'
                  )}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <h3 className="font-display font-bold text-lg text-[#0f2942] mb-2">
                  {tr('Paso 4: Movimiento, Mapa en Pergamino y Cabaña 3D', 'Step 4: Movement, Parchment Map & 3D Cabin')}
                </h3>
                <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                  {tr(
                    'Usa los botones de navegación para caminar entre el muelle, el mercado y la Cabaña del Bosque sin pantallas de carga bruscas. Con la tecla M o el icono del pergamino abres el Mapa Oficial para viajar al Inframundo cuando esté desbloqueado o entrar directamente en la cabaña 3D y organizar muebles.',
                    'Use the scene controls to walk smoothly between the dock, market stalls, and Forest Cabin without jarring transitions. Pressing M or tapping the scroll map button opens the Official Parchment Map to travel to unlocked realms or step straight inside your customizable 3D Cabin.'
                  )}
                </p>
              </div>
            </div>

            {/* Controls Summary Table */}
            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-left text-sm sm:text-base border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[#0f2942]">
                    <th className="py-3.5 px-4 font-display font-bold">
                      {tr('Acción', 'Action')}
                    </th>
                    <th className="py-3.5 px-4 font-display font-bold">
                      {tr('Ordenador (Teclado / Ratón)', 'Desktop (Keyboard / Mouse)')}
                    </th>
                    <th className="py-3.5 px-4 font-display font-bold">
                      {tr('Móvil / Tablet (Táctil)', 'Mobile / Tablet (Touch)')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-[#334155]">
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#0f2942]">
                      {tr('Lanzar / Clavar picada', 'Cast / Hook Bite')}
                    </td>
                    <td className="py-3.5 px-4">
                      {tr('Clic en botón principal, Espacio o Enter', 'Click main button, Space, or Enter')}
                    </td>
                    <td className="py-3.5 px-4">
                      {tr('Toque en botón inferior de acción', 'Tap bottom action button')}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#0f2942]">
                      {tr('Minijuego (Tirones y Barra)', 'Minigame (Pulls & Tension Bar)')}
                    </td>
                    <td className="py-3.5 px-4">
                      {tr(
                        'Fase 1: Clic / Espacio / Enter · Fase 2: Mantener clic, Espacio, W o Flecha Arriba',
                        'Stage 1: Click / Space / Enter · Stage 2: Hold click, Space, W, or ArrowUp'
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {tr(
                        'Fase 1: Toques rápidos · Fase 2: Mantener pulsado el botón',
                        'Stage 1: Rapid taps · Stage 2: Press and hold the pull button'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#0f2942]">
                      {tr('Mapa / Pausa / Silenciar', 'Map / Pause / Mute')}
                    </td>
                    <td className="py-3.5 px-4">
                      {tr('Tecla M (Mapa o audio), P / Esc (Pausa y cerrar paneles)', 'M (Map / Mute shortcut), P or Esc (Pause / Close panels)')}
                    </td>
                    <td className="py-3.5 px-4">
                      {tr('Iconos dedicados en la esquina superior derecha', 'Dedicated HUD icons in top-right bar')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 03. Worlds, Zones & Environments */}
          <section id="sec-worlds" className="scroll-mt-8 pt-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0f2942] tracking-tight mb-4 text-center sm:text-left">
              {tr('03. Mundos, zonas y entornos del juego', '03. Worlds, zones & environments')}
            </h2>
            <p className="text-base text-[#334155] leading-relaxed mb-6 text-center sm:text-left">
              {tr(
                'El Mapa en Pergamino organiza tu progreso a través de tres grandes reinos verticales y tu refugio personal. Cada zona cambia por completo la iluminación, los sonidos ambientales, el catálogo de especies y los puestos disponibles en el mercado.',
                'The Parchment Map charts your journey across three vertical realms plus your personal cabin sanctuary. Each realm shifts ambient lighting, soundscapes, species pools, zone coin multipliers, and market equipment.'
              )}
            </p>

            <div className="space-y-5">
              <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <h3 className="font-display font-bold text-xl text-[#0f2942]">
                    {tr('Zona 1: Río y Muelle junto al Río (La Tierra)', 'Zone 1: River & Riverside Dock (Earth)')}
                  </h3>
                  <span className="text-xs font-semibold text-[#0284c7] tabular-nums">
                    {tr('Nivel 1+ · 70 especies · Monedas 1,0x', 'Level 1+ · 70 species · 1.0x coins')}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                  {tr(
                    'Es el punto de partida ideal: un río cristalino rodeado de pinos nevados, cielo invernal y un muelle de madera conectado directamente al Gran Mercado. Alberga 70 especies exclusivas —desde carpas, cachuelos, percas europeas y truchas hasta esturiones gigantes, celacantos y el temido Monstruo del lago de las simas abisales—. Aquí aprenderás el ritmo de la barra de tensión, ampliarás tu mochila y conseguirás tus primeras cañas profesionales o de platino.',
                    'Your starting harbor features crisp winter skies, snow-dusted pines, clear running water, and a wooden pier leading directly to the Grand Market. Home to 70 distinct freshwater species—from Carp, European Perch, and Chub to Golden Brown Trout, Giant Beluga Sturgeon, and the Abyssal Lake Monster—Earth teaches tension mastery while funding your early backpack expansions and high-grade rods.'
                  )}
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <h3 className="font-display font-bold text-xl text-[#0f2942]">
                    {tr('Zona 2: Inframundo Volcánico', 'Zone 2: Volcanic Underworld')}
                  </h3>
                  <span className="text-xs font-semibold text-[#c2410c] tabular-nums">
                    {tr('Desbloqueo Nivel 10 · 60 especies · Monedas 1,2x', 'Level 10 unlock · 60 species · 1.2x coins')}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-[#334155] leading-relaxed mb-3">
                  {tr(
                    'Al llegar al Nivel 10 se abre el acceso al Inframundo Volcánico, un reino de roca basáltica, ríos de magma incandescente y una pasarela de madera carbonizada sobre la lava en su mercado propio. Todas las capturas aquí aplican un multiplicador base de 1,2x en monedas e introducen 60 criaturas de magma y fantasía ígnea como la Tilapia de magma, Salamandra de acero, Kraken de magma, Titán de obsidiana, Leviatán de magma y el Espectro del núcleo ardiente.',
                    'Reaching Level 10 unlocks the Volcanic Underworld, a molten realm of basalt cliffs, glowing magma rivers, and a sturdy charred-timber boardwalk over the Lava Market. Catches sold or valued here gain an automatic 1.2x zone coin multiplier and draw from 60 exclusive magma species including Fire Devil Fish, Steel Salamander, Magma Kraken, Obsidian Wyvern, Magma Leviathan, and Burning Core Wraith.'
                  )}
                </p>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {tr(
                    'Cómo prepararte antes de bajar: procura llevar al menos la Caña de Oro o Profesional (para no sufrir en minijuegos de mayor rareza), amplía la mochila a 25–40 huecos para reducir viajes y reserva monedas para comprar cebos volcánicos (Carbón, Magma u Obsidiana) y las cañas de Aluminio, Magma o Zafiro.',
                    'Preparation checklist before descending: bring at least a Gold or Professional Rod so higher-rarity magma fights stay controllable, upgrade your backpack to 25–40 slots to cut down market trips, and save coins for volcanic baits (Coal, Magma, Obsidian) alongside the Aluminum, Magma, and Underworld-exclusive Sapphire Rod.'
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                    <h3 className="font-display font-bold text-base text-[#0f2942]">
                      {tr('Cabaña del Bosque (Refugio 3D)', 'Forest Cabin (3D Sanctuary)')}
                    </h3>
                    <span className="text-xs font-semibold text-[#047857]">
                      {tr('Incluida con el Inframundo', 'Included with Underworld')}
                    </span>
                  </div>
                  <p className="text-sm text-[#334155] leading-relaxed">
                    {tr(
                      'Tu cabaña personal junto al bosque se desbloquea automáticamente al obtener el Inframundo. En la tienda de muebles del mercado puedes comprar sofás, mesas, estanterías, trofeos o decoración y colocarlos libremente en la escena 3D; todo lo que sitúes dentro queda guardado de forma permanente.',
                      'Your private Forest Cabin unlocks automatically alongside the Volcanic Underworld. Purchase furniture from the Market Furniture Stall and place items freely inside the interactive 3D cabin—every placement persists automatically across reloads and cloud syncs.'
                    )}
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                    <h3 className="font-display font-bold text-base text-[#0f2942]">
                      {tr('Zona 3: Santuario del Cielo', 'Zone 3: Celestial Sky Sanctuary')}
                    </h3>
                    <span className="text-xs font-semibold text-[#b45309]">
                      {tr('Próxima actualización (Coming Soon)', 'Next Update (Coming Soon)')}
                    </span>
                  </div>
                  <p className="text-sm text-[#334155] leading-relaxed">
                    {tr(
                      'Ubicado en lo alto del Mapa en Pergamino sobre nubes doradas, el Santuario del Cielo permanece marcado como Coming Soon para la próxima gran actualización. Su diseño está pensado para pescadores veteranos de nivel alto que ya dominen el río y el Inframundo.',
                      'Positioned atop the Parchment Map above golden clouds, the Celestial Sky Sanctuary is currently previewed as Coming Soon for the next major update. It is planned as an endgame realm for veteran anglers who have mastered both the River and Volcanic Underworld.'
                    )}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 04. Progression, Upgrades, Skins & Rewards */}
          <section id="sec-progression" className="scroll-mt-8 pt-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0f2942] tracking-tight mb-4 text-center sm:text-left">
              {tr(
                '04. Progresión, mejoras, cañas, cebos y skins',
                '04. Progression, upgrades, rods, baits & skins'
              )}
            </h2>
            <p className="text-base text-[#334155] leading-relaxed mb-6 text-center sm:text-left">
              {tr(
                'La economía de Infinite Catch premia invertir con cabeza. Tu suerte combinada multiplica cinco fuentes permitidas (caña equipada × bonos de nivel × cebo activo × misiones/potenciadores temporales × traje equipado) hasta un máximo de 100x, mientras que los multiplicadores de monedas aumentan directamente lo que cobras al vender.',
                'Infinite Catch rewards smart compounding upgrades. Combined luck multiplies across five permitted sources (equipped rod × player level × active worm bait × quests/timed boosts × equipped special suit) up to a strict 100x cap, while coin multipliers scale sell payouts across every full backpack run.'
              )}
            </p>

            {/* Rods Table */}
            <h3 className="font-display font-bold text-lg text-[#0f2942] mb-3">
              {tr('Catálogo oficial de cañas', 'Official Fishing Rods Reference')}
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs mb-8">
              <table className="w-full text-left text-sm sm:text-base border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[#0f2942]">
                    <th className="py-3.5 px-4 font-display font-bold">{tr('Caña', 'Rod')}</th>
                    <th className="py-3.5 px-4 font-display font-bold">{tr('Mercado', 'Market')}</th>
                    <th className="py-3.5 px-4 font-display font-bold">{tr('Precio', 'Price')}</th>
                    <th className="py-3.5 px-4 font-display font-bold">{tr('Tiempo', 'Cast Time')}</th>
                    <th className="py-3.5 px-4 font-display font-bold">{tr('Suerte', 'Luck')}</th>
                    <th className="py-3.5 px-4 font-display font-bold">{tr('Monedas', 'Coins')}</th>
                    <th className="py-3.5 px-4 font-display font-bold">{tr('Uso recomendado', 'Best Use')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-[#334155]">
                  {ROD_GUIDE_ROWS.map((row) => (
                    <tr key={row.nameEn}>
                      <td className="py-3.5 px-4 font-semibold text-[#0f2942] whitespace-nowrap">
                        {isEn ? row.nameEn : row.nameEs}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isEn ? row.marketEn : row.marketEs}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">{row.price}</td>
                      <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">{row.castTime}</td>
                      <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">{row.luck}</td>
                      <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">{row.coins}</td>
                      <td className="py-3.5 px-4 text-xs sm:text-sm">
                        {isEn ? row.noteEn : row.noteEs}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Baits & Suits 2-Column Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="font-display font-bold text-lg text-[#0f2942] mb-3">
                  {tr('Cebos y tiradas limitadas', 'Worm Baits & Cast Charges')}
                </h3>
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[#0f2942]">
                        <th className="py-3 px-3.5 font-display font-bold">{tr('Cebo', 'Bait')}</th>
                        <th className="py-3 px-3.5 font-display font-bold">{tr('Precio', 'Cost')}</th>
                        <th className="py-3 px-3.5 font-display font-bold">{tr('Usos', 'Casts')}</th>
                        <th className="py-3 px-3.5 font-display font-bold">{tr('Efecto', 'Bonus')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-[#334155]">
                      {BAIT_GUIDE_ROWS.map((bait) => (
                        <tr key={bait.nameEn}>
                          <td className="py-3 px-3.5 font-semibold text-[#0f2942]">
                            <div>{isEn ? bait.nameEn : bait.nameEs}</div>
                            <div className="text-xs font-normal text-[#64748b]">
                              {isEn ? bait.originEn : bait.originEs}
                            </div>
                          </td>
                          <td className="py-3 px-3.5 tabular-nums whitespace-nowrap">{bait.price}</td>
                          <td className="py-3 px-3.5 tabular-nums whitespace-nowrap">{bait.casts}</td>
                          <td className="py-3 px-3.5 text-xs sm:text-sm">
                            {isEn ? bait.effectEn : bait.effectEs}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-lg text-[#0f2942] mb-3">
                  {tr('Trajes especiales con bonos permanentes', 'Special Suits with Permanent Bonuses')}
                </h3>
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[#0f2942]">
                        <th className="py-3 px-3.5 font-display font-bold">{tr('Traje', 'Suit')}</th>
                        <th className="py-3 px-3.5 font-display font-bold">{tr('Precio', 'Cost')}</th>
                        <th className="py-3 px-3.5 font-display font-bold">{tr('Suerte', 'Luck')}</th>
                        <th className="py-3 px-3.5 font-display font-bold">{tr('Monedas', 'Coins')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-[#334155]">
                      {SUIT_GUIDE_ROWS.map((suit) => (
                        <tr key={suit.nameEn}>
                          <td className="py-3 px-3.5">
                            <div className="font-semibold text-[#0f2942]">
                              {isEn ? suit.nameEn : suit.nameEs}
                            </div>
                            <div className="text-xs text-[#64748b]">
                              {isEn ? suit.highlightEn : suit.highlightEs}
                            </div>
                          </td>
                          <td className="py-3 px-3.5 tabular-nums whitespace-nowrap">{suit.price}</td>
                          <td className="py-3 px-3.5 text-xs sm:text-sm whitespace-nowrap">{suit.luck}</td>
                          <td className="py-3 px-3.5 text-xs sm:text-sm whitespace-nowrap">{suit.coins}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* 05. Pro Tips, Strategies & Common Mistakes */}
          <section id="sec-tips" className="scroll-mt-8 pt-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0f2942] tracking-tight mb-4 text-center sm:text-left">
              {tr(
                '05. Consejos avanzados, estrategias y errores comunes',
                '05. Pro tips, strategies & common mistakes'
              )}
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-display font-bold text-lg text-[#0f2942]">
                  {tr('Ruta óptima por etapas', 'Optimal progression playbook')}
                </h3>
                <ul className="space-y-3 text-sm sm:text-base text-[#334155] leading-relaxed list-disc pl-5">
                  <li>
                    <strong className="text-[#0f2942]">
                      {tr('Inicio (Niveles 1–9):', 'Early Game (Levels 1–9):')}
                    </strong>{' '}
                    {tr(
                      'Amplía tu mochila a 20–25 espacios antes de gastar dinero en cebos caros, compra la Caña de Carbono (1.000) y da el salto a la Caña de Oro (5.000) para ganar +25% de estabilidad en la barra de tensión.',
                      'Expand your backpack to 20–25 slots before spending on single-use baits, grab the Carbon Rod (1,000), and upgrade to the Gold Rod (5,000) for +25% tension bar stability.'
                    )}
                  </li>
                  <li>
                    <strong className="text-[#0f2942]">
                      {tr('Tramo medio (Niveles 10–25):', 'Mid Game (Levels 10–25):')}
                    </strong>{' '}
                    {tr(
                      'En cuanto desbloquees el Inframundo, alterna sesiones entre la Caña de Platino (3x monedas) para llenar arcas y la Caña Profesional o de Aluminio para cazar especies raras. Coordina tus Gusanos de Marea o Carbón con la apertura del Cofre de la Suerte cada 100 capturas.',
                      'Upon unlocking the Underworld, alternate between the Platinum Rod (3x coins) for rapid coin income and the Professional or Aluminum Rod for rarity hunting. Save high-luck baits to fire alongside your 100-catch Lucky Chest window.'
                    )}
                  </li>
                  <li>
                    <strong className="text-[#0f2942]">
                      {tr('Final y Maestrías (Nivel 25+):', 'Late Game & Mastery (Level 25+):')}
                    </strong>{' '}
                    {tr(
                      'Prioriza un traje completo con suerte y monedas permanentes (Millonario, Cocardo de las nieves en Inframundo o Magma) antes de perseguir la Caña de Zafiro (100.000) o el Traje de Mago (1,8x suerte) para farmear Secretos Abisales y Maestrías de Platino.',
                      'Pick up a permanent-bonus suit (Millionaire, Cocardo for Underworld coins, or Magma) before pushing for the Sapphire Rod (100,000) or Wizard Suit (1.8x luck) to farm Abyssal Secrets and Platinum Shirts.'
                    )}
                  </li>
                </ul>
              </div>

              <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-display font-bold text-lg text-[#0f2942]">
                  {tr('Errores frecuentes que debes evitar', 'Common mistakes to avoid')}
                </h3>
                <ul className="space-y-3 text-sm sm:text-base text-[#334155] leading-relaxed list-disc pl-5">
                  <li>
                    <strong className="text-[#0f2942]">
                      {tr('Gastar cebos de 1 tirada al principio:', 'Burning 1-cast baits too early:')}
                    </strong>{' '}
                    {tr(
                      'Comprar cebos de 1.000 o 5.000 monedas sin una caña rápida y sin hueco en mochila reduce su rentabilidad. Úsalos cuando ya tengas multiplicadores de nivel o cofre activos.',
                      'Spending 1,000–5,000 coins on 1–2 cast baits without a fast rod or spacious backpack wastes value. Pair them with active level/chest multipliers.'
                    )}
                  </li>
                  <li>
                    <strong className="text-[#0f2942]">
                      {tr('Mantener pulsado demasiado tiempo en la barra verde:', 'Over-holding on the green tension bar:')}
                    </strong>{' '}
                    {tr(
                      'En peces Legendarios y Secretos la gravedad de la barra cambia rápido; da pulsaciones cortas y rítmicas cerca del centro de la zona verde en vez de dejar la tecla clavada.',
                      'On Legendary and Secret fish, bar momentum shifts quickly; feather short rhythmic holds around the center of the green zone instead of holding blindly.'
                    )}
                  </li>
                  <li>
                    <strong className="text-[#0f2942]">
                      {tr('Confundir duración con potencia en potenciadores:', 'Assuming timed luck durations add up:')}
                    </strong>{' '}
                    {tr(
                      'Los potenciadores temporales se multiplican entre sí mientras coinciden en pantalla, pero cada reloj cuenta atrás por separado.',
                      'Overlapping timed luck boosts multiply your odds together while active, but each boost keeps its own independent timer.'
                    )}
                  </li>
                  <li>
                    <strong className="text-[#0f2942]">
                      {tr('No respaldar cuentas largas con Google:', 'Skipping Google backup on long saves:')}
                    </strong>{' '}
                    {tr(
                      'Aunque el guardado local es inmediato, limpiar cookies/almacenamiento del navegador borraría una partida sin sincronizar.',
                      'Local saves are instant, but clearing browser site data deletes unsynced local storage unless backed up with Google Sign-In.'
                    )}
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* 06. Saving Progress, Browser Storage & Google Sign-In */}
          <section id="sec-saving" className="scroll-mt-8 pt-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0f2942] tracking-tight mb-4 text-center sm:text-left">
              {tr(
                '06. Guardado de progreso, almacenamiento local y Google Sign-In',
                '06. Saving progress, browser storage & Google Sign-In'
              )}
            </h2>
            <div className="space-y-4 text-base text-[#334155] leading-[1.8] bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
              <p>
                {tr(
                  'Infinite Catch utiliza una arquitectura de doble capa pensada para proteger tus capturas tanto sin conexión como con cuenta sincronizada. En primer lugar, cada cambio relevante del estado del jugador —monedas, experiencia, nivel, peces guardados en la mochila, especies descubiertas, pesos récord, cañas, cebos, trajes, muebles de la cabaña, zona activa, misiones diarias y ajustes— se escribe de forma inmediata en el almacenamiento local del navegador (localStorage) justo en el momento en que ocurre, además de ejecutar copias de seguridad automáticas cuando cambias de pestaña o cierras la ventana.',
                  'Infinite Catch uses a dual-layer persistence pipeline engineered to protect your catches offline and online. First, every state change—coins, XP, level, backpack inventory, discovered species, personal weight records, rods, baits, cosmetics, cabin furniture, active realm, Daily Quests, and audio/language settings—is written immediately to browser localStorage, backed by visibilitychange, pagehide, and beforeunload flush listeners.'
                )}
              </p>
              <p>
                {tr(
                  'Al recargar la página (F5), el juego lee e hidrata primero los datos guardados en localStorage antes de inicializar cualquier valor por defecto, evitando que un arranque limpio sobrescriba una partida existente. Si juegas sin sesión iniciada, esta copia local conserva todo tu progreso en ese navegador concreto.',
                  'When you reload the page (F5), the client hydrates your saved localStorage snapshot before initializing default values so a fresh mount never overwrites existing local progress. If you play as a guest, this local record retains everything inside that browser profile.'
                )}
              </p>
              <p>
                {tr(
                  'Cuando inicias sesión con Google, el motor de sincronización compara tu partida local con el documento guardado en Firebase Firestore mediante su marca temporal (lastUpdated) y métricas reales de avance. Si tu progreso local es más reciente, tiene mayor puntuación o la cuenta en la nube estaba vacía, el juego sube y fusiona tus datos locales hacia la nube sin borrar nada; únicamente descarga el estado remoto cuando la nube es genuinamente más nueva, combinando siempre desbloqueos permanentes como el Inframundo, la Cabaña del Bosque o tus cosméticos.',
                  'When you sign in with Google, the conflict-resolution engine compares your local snapshot against your Firebase Firestore save using lastUpdated timestamps and overall progress metrics. If your local session is newer, ahead in progress, or the cloud slot is empty, local progress is safely uploaded and merged rather than wiped; cloud state only replaces local state when genuinely newer, while monotonically merging permanent unlocks like the Underworld, Cabin, and owned cosmetics.'
                )}
              </p>
            </div>
          </section>

          {/* 07. Performance, Controls & Troubleshooting Guide */}
          <section id="sec-troubleshooting" className="scroll-mt-8 pt-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0f2942] tracking-tight mb-4 text-center sm:text-left">
              {tr(
                '07. Rendimiento, controles y solución de problemas',
                '07. Performance, controls & troubleshooting guide'
              )}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <h3 className="font-display font-bold text-base text-[#0f2942] mb-2">
                  {tr('Fluidez y calidad gráfica', 'Frame rate & graphics quality')}
                </h3>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {tr(
                    'Si juegas en un móvil antiguo o portátil con ahorro de batería y notas caídas de FPS en el Inframundo o con efectos de skins, abre el menú de Pausa y cambia la calidad gráfica a modo optimizado para reducir partículas y reflejos sin perder jugabilidad.',
                    'If you notice frame drops on older mobile devices or battery-saver laptops—especially during intense skin explosions or Underworld embers—open the Pause menu and lower graphics quality to reduce heavy particle passes without affecting gameplay physics.'
                  )}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <h3 className="font-display font-bold text-base text-[#0f2942] mb-2">
                  {tr('Caché del navegador y ventanas emergentes', 'Browser cache & Google pop-ups')}
                </h3>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {tr(
                    'Tras una actualización grande, una recarga forzada (Ctrl+Shift+R en Windows/Linux o Cmd+Shift+R en Mac) asegura que cargues los archivos más recientes sin borrar tu partida. Si Google Sign-In no abre la ventana, verifica que tu navegador no tenga bloqueados los pop-ups para infinite-catch.netlify.app.',
                    'After a major update, a hard refresh (Ctrl+Shift+R on Windows/Linux or Cmd+Shift+R on Mac) clears stale script caches without deleting localStorage saves. If Google Sign-In does not display the account chooser, allow pop-ups for infinite-catch.netlify.app.'
                  )}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <h3 className="font-display font-bold text-base text-[#0f2942] mb-2">
                  {tr('Audio, teclado y pantalla táctil', 'Audio, keyboard & touch input')}
                </h3>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {tr(
                    'Por políticas estándar de los navegadores, la música y los efectos permanecen silenciados hasta tu primera interacción (clic o toque). Desde Pausa o el botón superior de audio puedes regular música y SFX por separado. En móvil puedes jugar tanto en vertical como en horizontal.',
                    'Modern browsers mute Web Audio until your first tap or key press; sound wakes up automatically once you start playing. Adjust Music and SFX independently from the HUD audio popover or Pause menu. Touch controls adapt automatically to portrait and landscape screens.'
                  )}
                </p>
              </div>
            </div>
          </section>

          {/* 08. About the Project & Creator */}
          <section id="sec-about" className="scroll-mt-8 pt-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0f2942] tracking-tight mb-4 text-center sm:text-left">
              {tr('08. Sobre el proyecto Infinite Catch', '08. About the Infinite Catch project')}
            </h2>
            <div className="space-y-4 text-base text-[#334155] leading-[1.8] bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
              <p>
                {tr(
                  'Infinite Catch nace como un proyecto web independiente enfocado en ofrecer una experiencia de pesca arcade accesible, rápida y con profundidad real directamente en el navegador, sin registros obligatorios ni instalaciones pesadas. Lo que comenzó como un muelle minimalista sobre el hielo ha ido creciendo paso a paso gracias a las sugerencias de sus jugadores: hoy cuenta con 70 especies en el Río Normal, 60 criaturas originales en el Inframundo Volcánico, un sistema completo de cañas, cebos y skins con efectos propios, una Cabaña del Bosque en 3D decorable, amigos y clanes.',
                  'Infinite Catch is an independent web-first game project built to deliver a fast, responsive, deeply replayable fishing adventure right in the browser with zero mandatory downloads. What began as a compact icy-dock prototype has expanded continuously through player feedback into 70 River species, 60 bespoke Volcanic Underworld creatures, tiered rods and finite baits, animated special suits, a customizable 3D Forest Cabin, and social clan leaderboards.'
                )}
              </p>
              <p>
                {tr(
                  'El desarrollo continúa activo con el objetivo de pulir el equilibrio de recompensas, optimizar el rendimiento en móviles y preparar el futuro lanzamiento del Santuario del Cielo. Si encuentras algún error visual, problema de sincronización o quieres proponer nuevas especies o mejoras, puedes escribir directamente al equipo del proyecto en ',
                  'Active development continues on balance tuning, mobile responsiveness, and the upcoming Celestial Sky Sanctuary expansion. If you encounter a visual glitch, sync issue, or want to suggest new species and features, you can reach the creator directly at '
                )}
                <a
                  href="mailto:contacto.InfiniteCatch@gmail.com"
                  className="font-semibold text-[#0284c7] hover:underline"
                >
                  contacto.InfiniteCatch@gmail.com
                </a>
                .
              </p>
            </div>
          </section>

          {/* 09. Expanded Frequently Asked Questions (FAQ) */}
          <section id="sec-faq" className="scroll-mt-8 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0f2942] tracking-tight">
                  {tr('09. Preguntas frecuentes ampliadas (FAQ)', '09. Expanded frequently asked questions')}
                </h2>
                <p className="text-sm text-[#475569] mt-1">
                  {tr(
                    '12 respuestas detalladas sobre jugabilidad, guardado en la nube, equipo y soporte técnico.',
                    '12 detailed answers covering gameplay, cloud saves, gear scaling, and technical support.'
                  )}
                </p>
              </div>

              {/* Functional Interactive Category Filter Buttons */}
              <div
                role="group"
                aria-label={tr('Filtrar preguntas frecuentes', 'Filter FAQ by category')}
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/75 self-start sm:self-auto"
              >
                {(
                  [
                    { id: 'all', es: 'Todas', en: 'All' },
                    { id: 'gameplay', es: 'Juego', en: 'Gameplay' },
                    { id: 'saves', es: 'Guardado', en: 'Saves' },
                    { id: 'technical', es: 'Técnico', en: 'Technical' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFaqCategory(tab.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      faqCategory === tab.id
                        ? 'bg-white text-[#0f2942] shadow-xs'
                        : 'text-[#475569] hover:text-[#0f2942]'
                    }`}
                  >
                    {isEn ? tab.en : tab.es}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFaqs.map((item) => (
                <div
                  key={item.id}
                  className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col gap-2"
                >
                  <h3 className="font-display font-bold text-base text-[#0f2942] leading-snug">
                    {isEn ? item.qEn : item.qEs}
                  </h3>
                  <p className="text-sm text-[#334155] leading-relaxed">
                    {isEn ? item.aEn : item.aEs}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 10. Privacy Policy, Cookies & AdSense Information */}
          <section id="sec-privacy" className="scroll-mt-8 pt-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0f2942] tracking-tight mb-4 text-center sm:text-left">
              {tr(
                '10. Política de privacidad, cookies y publicidad (Google AdSense)',
                '10. Privacy policy, cookies & advertising (Google AdSense)'
              )}
            </h2>
            <div className="space-y-5 text-sm sm:text-base text-[#334155] leading-[1.8] bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
              <div>
                <h3 className="font-display font-bold text-base text-[#0f2942] mb-1">
                  {tr('Almacenamiento local técnico y preferencias', 'Technical local storage & preferences')}
                </h3>
                <p>
                  {tr(
                    'Infinite Catch utiliza el almacenamiento local del navegador (localStorage) de manera estrictamente funcional para guardar tu partida, inventario de peces, monedas, mejoras adquiridas, muebles de la cabaña, idioma elegido y preferencias de audio y gráficos. Estos datos permanecen en tu dispositivo y no se comparten con terceros fuera del propio funcionamiento del juego.',
                    'Infinite Catch uses browser localStorage strictly for core game functionality: saving your progress, backpack inventory, coins, upgrades, cabin layout, selected language, and audio/graphics preferences. This data stays on your device unless you opt into cloud synchronization.'
                  )}
                </p>
              </div>

              <div>
                <h3 className="font-display font-bold text-base text-[#0f2942] mb-1">
                  {tr('Inicio de sesión opcional con Google y Firebase', 'Optional Google Sign-In & Firebase cloud data')}
                </h3>
                <p>
                  {tr(
                    'Si decides iniciar sesión voluntariamente mediante Google Authentication, procesamos tu identificador único de usuario (UID) y correo verificado exclusivamente para autenticar tu sesión, sincronizar tus partidas en Cloud Firestore y habilitar funciones sociales opcionales como amigos, clanes y la tabla de clasificación pública (donde únicamente se muestra tu nombre de pescador elegido, nivel, capturas y emblema de clan). Puedes cerrar sesión o eliminar tu progreso desde el menú de Pausa en cualquier momento.',
                    'If you voluntarily choose to sign in with Google Authentication, your unique user ID (UID) and verified email are used solely to authenticate your session, synchronize your save file in Cloud Firestore, and enable optional social features such as Friends, Clans, and the public Leaderboard (which displays only your chosen angler username, level, catch counts, and clan tag). You may sign out or wipe your progress at any time via the Pause menu.'
                  )}
                </p>
              </div>

              <div>
                <h3 className="font-display font-bold text-base text-[#0f2942] mb-1">
                  {tr('Google AdSense, cookies publicitarias y archivo ads.txt', 'Google AdSense, advertising cookies & ads.txt')}
                </h3>
                <p>
                  {tr(
                    'Este sitio web integra Google AdSense (editor pub-2155216596931174) para financiar el mantenimiento y el desarrollo continuo del juego de forma gratuita, manteniendo la transparencia de vendedores autorizados en /ads.txt. Google y sus socios publicitarios pueden emplear cookies o identificadores similares para mostrar anuncios basados en visitas anteriores a este u otros sitios web, o bien anuncios no personalizados según tu configuración de consentimiento y la normativa vigente (incluido el RGPD en el Espacio Económico Europeo y Reino Unido). Los anuncios nunca se muestran dentro de pantallas vacías ni ventanas de carga.',
                    'This website uses Google AdSense (publisher ID pub-2155216596931174) to keep Infinite Catch free to play and actively updated, with verified seller transparency declared at /ads.txt. Google and third-party ad vendors may use cookies or similar identifiers to serve ads based on prior visits or deliver non-personalized ads depending on your regional consent choices (including GDPR across the EEA and UK). Ads are never placed on empty screens, loading overlays, or modals.'
                  )}
                </p>
              </div>

              <div>
                <h3 className="font-display font-bold text-base text-[#0f2942] mb-1">
                  {tr('Control del usuario y contacto sobre privacidad', 'Your privacy controls & contact details')}
                </h3>
                <p>
                  {tr(
                    'Puedes desactivar o gestionar la publicidad personalizada desde la Configuración de Anuncios de Google (adssettings.google.com), así como bloquear o eliminar cookies y almacenamiento local desde las opciones de privacidad de tu navegador. Para ejercer derechos de acceso, rectificación o eliminación de datos asociados a tu cuenta o realizar cualquier consulta legal, escríbenos a ',
                    'You can opt out of personalized advertising via Google Ad Settings (adssettings.google.com) and restrict or delete cookies and site storage anytime through your browser privacy preferences. For data deletion requests, GDPR inquiries, or privacy questions, contact us at '
                  )}
                  <a
                    href="mailto:contacto.InfiniteCatch@gmail.com"
                    className="font-semibold text-[#0284c7] hover:underline"
                  >
                    contacto.InfiniteCatch@gmail.com
                  </a>
                  .
                </p>
              </div>
            </div>
          </section>

          {/* Bottom Play CTA */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0f2942] text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
            <div className="text-center sm:text-left">
              <h2 className="font-display font-extrabold text-xl text-white">
                {tr('¿Listo para lanzar el anzuelo?', 'Ready to cast your line?')}
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                {tr(
                  'Tu partida se reanuda al instante desde tu último guardado local o cuenta de Google.',
                  'Your session resumes immediately from your latest local or Google cloud save.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onScrollToTop();
                onStartGame();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#38bdf8] hover:bg-[#0284c7] text-[#0f2942] hover:text-white font-display font-extrabold text-sm shadow-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>{tr(EDITORIAL_HEADER_COPY.playNowEs, EDITORIAL_HEADER_COPY.playNowEn)}</span>
            </button>
          </div>
        </div>

        {/* Quiet Footer */}
        <footer className="w-full max-w-3xl mx-auto mt-16 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748b]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-center sm:text-left">
            <span className="font-display font-bold text-[#0f2942]">Infinite Catch</span>
            <span aria-hidden="true">·</span>
            <span>infinite-catch.netlify.app</span>
            <span aria-hidden="true">·</span>
            <a
              href="mailto:contacto.InfiniteCatch@gmail.com"
              className="inline-flex items-center gap-1 hover:text-[#0f2942]"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>contacto.InfiniteCatch@gmail.com</span>
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href="#sec-overview" className="hover:text-[#0f2942]">
              {tr('Guía', 'Guide')}
            </a>
            <a href="#sec-faq" className="hover:text-[#0f2942]">
              FAQ
            </a>
            <a href="#sec-privacy" className="hover:text-[#0f2942]">
              {tr('Privacidad y Cookies', 'Privacy & Cookies')}
            </a>
            <a href="/ads.txt" className="hover:text-[#0f2942]">
              ads.txt
            </a>
          </div>
        </footer>
      </div>
    </article>
  );
};
