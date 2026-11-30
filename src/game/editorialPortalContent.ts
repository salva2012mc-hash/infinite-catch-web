import type { Language } from './i18n';

export interface EditorialNavLink {
  id: string;
  labelEs: string;
  labelEn: string;
}

export const EDITORIAL_SECTION_LINKS: EditorialNavLink[] = [
  { id: 'sec-overview', labelEs: 'Visión General', labelEn: 'Overview' },
  { id: 'sec-mechanics', labelEs: 'Controles y Mecánicas', labelEn: 'Controls & Mechanics' },
  { id: 'sec-worlds', labelEs: 'Mundos y Zonas', labelEn: 'Worlds & Zones' },
  { id: 'sec-progression', labelEs: 'Mejoras y Skins', labelEn: 'Upgrades & Skins' },
  { id: 'sec-tips', labelEs: 'Estrategias', labelEn: 'Strategies' },
  { id: 'sec-saving', labelEs: 'Guardado y Google', labelEn: 'Saves & Google' },
  { id: 'sec-troubleshooting', labelEs: 'Rendimiento', labelEn: 'Troubleshooting' },
  { id: 'sec-about', labelEs: 'Proyecto', labelEn: 'About' },
  { id: 'sec-faq', labelEs: 'Preguntas (FAQ)', labelEn: 'FAQ' },
  { id: 'sec-privacy', labelEs: 'Privacidad y AdSense', labelEn: 'Privacy & AdSense' },
];

export interface RodGuideRow {
  nameEs: string;
  nameEn: string;
  marketEs: string;
  marketEn: string;
  price: string;
  castTime: string;
  luck: string;
  coins: string;
  noteEs: string;
  noteEn: string;
}

export const ROD_GUIDE_ROWS: RodGuideRow[] = [
  {
    nameEs: 'Caña de Carbono',
    nameEn: 'Carbon Rod',
    marketEs: 'La Tierra (Río)',
    marketEn: 'Earth (River)',
    price: '1.000',
    castTime: '4 s',
    luck: '1x',
    coins: '1x',
    noteEs: 'Primera mejora económica para acelerar tiradas.',
    noteEn: 'Affordable first upgrade to speed up cast cycles.',
  },
  {
    nameEs: 'Caña de Oro',
    nameEn: 'Gold Rod',
    marketEs: 'La Tierra (Río)',
    marketEn: 'Earth (River)',
    price: '5.000',
    castTime: '3 s',
    luck: '1,5x',
    coins: '1x',
    noteEs: 'Añade +25% de control de tensión en el minijuego.',
    noteEn: 'Adds +25% tension bar stability during catches.',
  },
  {
    nameEs: 'Caña Profesional',
    nameEn: 'Professional Rod',
    marketEs: 'La Tierra (Río)',
    marketEn: 'Earth (River)',
    price: '10.000',
    castTime: '3 s',
    luck: '2x',
    coins: '1,3x',
    noteEs: 'Equilibrio ideal de suerte y monedas para preparar el Inframundo.',
    noteEn: 'Balanced luck and coin boost ideal for Underworld prep.',
  },
  {
    nameEs: 'Caña de Aluminio',
    nameEn: 'Aluminum Rod',
    marketEs: 'Inframundo',
    marketEn: 'Underworld',
    price: '20.000',
    castTime: '3,5 s',
    luck: '2,2x',
    coins: '1,4x',
    noteEs: 'Aleación ligera térmica pensada para el mercado volcánico.',
    noteEn: 'Heat-tempered alloy built for volcanic fishing runs.',
  },
  {
    nameEs: 'Caña de Platino',
    nameEn: 'Platinum Rod',
    marketEs: 'La Tierra (Río)',
    marketEn: 'Earth (River)',
    price: '35.000',
    castTime: '3 s',
    luck: '1x',
    coins: '3x',
    noteEs: 'Especializada en multiplicar ingresos (3x monedas) rápidamente.',
    noteEn: 'Coin-farming powerhouse with a 3x sell multiplier.',
  },
  {
    nameEs: 'Caña de Magma',
    nameEn: 'Magma Rod',
    marketEs: 'Inframundo',
    marketEn: 'Underworld',
    price: '55.000',
    castTime: '3 s',
    luck: '2,5x',
    coins: '1,8x',
    noteEs: 'Gran potencia mixta para cazar especies míticas y legendarias.',
    noteEn: 'Strong hybrid stats for chasing Mythic and Legendary catches.',
  },
  {
    nameEs: 'Caña de Zafiro',
    nameEn: 'Sapphire Rod',
    marketEs: 'Exclusiva Inframundo',
    marketEn: 'Underworld Exclusive',
    price: '100.000',
    castTime: '4 s',
    luck: '3x',
    coins: '2x',
    noteEs: 'Máxima suerte base en cañas (3x) junto con 2x monedas.',
    noteEn: 'Highest base rod luck (3x) paired with 2x coin rewards.',
  },
];

export interface BaitGuideRow {
  nameEs: string;
  nameEn: string;
  originEs: string;
  originEn: string;
  price: string;
  casts: string;
  effectEs: string;
  effectEn: string;
}

export const BAIT_GUIDE_ROWS: BaitGuideRow[] = [
  {
    nameEs: 'Gusano de Puerto',
    nameEn: 'Harbor Worm',
    originEs: 'Río / General',
    originEn: 'River / General',
    price: '250',
    casts: '1',
    effectEs: '2x Suerte',
    effectEn: '2x Luck',
  },
  {
    nameEs: 'Gusano Coreano',
    nameEn: 'Korean Worm',
    originEs: 'Río / Recompensas',
    originEn: 'River / Rewards',
    price: '500',
    casts: '5',
    effectEs: '2x Velocidad · 2x Suerte',
    effectEn: '2x Speed · 2x Luck',
  },
  {
    nameEs: 'Gusano de Marea x5',
    nameEn: 'Tide Worm x5',
    originEs: 'Río / General',
    originEn: 'River / General',
    price: '1.000',
    casts: '1',
    effectEs: '5x Suerte',
    effectEn: '5x Luck',
  },
  {
    nameEs: 'Gusano de Carbón',
    nameEn: 'Coal Worm',
    originEs: 'Inframundo',
    originEn: 'Underworld',
    price: '1.200',
    casts: '2',
    effectEs: '4x Suerte · 1,5x Velocidad',
    effectEn: '4x Luck · 1.5x Speed',
  },
  {
    nameEs: 'Cebo de Magma',
    nameEn: 'Magma Bait',
    originEs: 'Inframundo',
    originEn: 'Underworld',
    price: '2.500',
    casts: '2',
    effectEs: '6x Suerte · 1,5x Velocidad',
    effectEn: '6x Luck · 1.5x Speed',
  },
  {
    nameEs: 'Cebo de Obsidiana',
    nameEn: 'Obsidian Bait',
    originEs: 'Inframundo',
    originEn: 'Underworld',
    price: '5.000',
    casts: '2',
    effectEs: '10x Suerte · 2x Velocidad',
    effectEn: '10x Luck · 2x Speed',
  },
];

export interface SuitGuideRow {
  nameEs: string;
  nameEn: string;
  price: string;
  luck: string;
  coins: string;
  highlightEs: string;
  highlightEn: string;
}

export const SUIT_GUIDE_ROWS: SuitGuideRow[] = [
  {
    nameEs: 'Traje de Millonario',
    nameEn: 'Millionaire Suit',
    price: '50.000',
    luck: '1,5x permanente',
    coins: '1,5x monedas',
    highlightEs: 'Esmoquin dorado con aura de monedas para escalar ingresos pronto.',
    highlightEn: 'Gold tuxedo with coin aura ideal for scaling mid-late income.',
  },
  {
    nameEs: 'Cocardo de las nieves',
    nameEn: 'Cocardo of the Snows',
    price: '65.000',
    luck: '1,2x permanente',
    coins: '1,5x en Inframundo',
    highlightEs: 'Coco con delantal de helados, cucurucho de 3 bolas y explosión de escarcha RTX.',
    highlightEn: 'Coconut angler with ice-cream apron, 3-scoop cone rod, and frost VFX.',
  },
  {
    nameEs: 'Traje de Magma',
    nameEn: 'Magma Suit',
    price: '75.000',
    luck: '1,5x permanente',
    coins: '1,5x monedas',
    highlightEs: 'Armadura volcánica de obsidiana con erupción ígnea optimizada al capturar.',
    highlightEn: 'Volcanic obsidian armor with optimized fiery eruption on catch.',
  },
  {
    nameEs: 'Traje de Mago',
    nameEn: 'Wizard Suit',
    price: '100.000',
    luck: '1,8x permanente',
    coins: '1x monedas',
    highlightEs: 'Sustituye la caña por varita estelar y ofrece la mayor suerte pasiva en trajes.',
    highlightEn: 'Replaces your rod with a star wand and grants the highest suit luck.',
  },
];

export type FaqCategory = 'all' | 'gameplay' | 'saves' | 'technical';

export interface FaqEntry {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  qEs: string;
  qEn: string;
  aEs: string;
  aEn: string;
}

export const EXPANDED_FAQS: FaqEntry[] = [
  {
    id: 'free-browser',
    category: 'gameplay',
    qEs: '¿Hace falta descargar o instalar algo para jugar a Infinite Catch?',
    qEn: 'Do I need to download or install anything to play Infinite Catch?',
    aEs: 'No. Infinite Catch funciona íntegramente en el navegador web (tanto en ordenador como en teléfonos móviles y tabletas) sin descargas, sin instaladores externos y con carga directa desde la portada principal.',
    aEn: 'No. Infinite Catch runs directly inside your web browser on both desktop computers and mobile devices with zero downloads or external installers required.',
  },
  {
    id: 'local-save-reload',
    category: 'saves',
    qEs: '¿Se pierde el progreso si recargo la página (F5) o cierro la pestaña?',
    qEn: 'Will I lose my progress if I refresh the page (F5) or close the browser tab?',
    aEs: 'No en condiciones normales. El juego guarda automáticamente en localStorage de forma inmediata tras cada captura, venta, compra, mejora de mochila, cambio de skin o decoración de la cabaña, además de ejecutar un guardado de respaldo al ocultar o cerrar la pestaña. Solo se perdería el progreso local si limpias los datos del sitio manualmente o juegas en modo incógnito sin cuenta de Google.',
    aEn: 'Not under normal browsing conditions. The game writes your complete state to localStorage immediately on every catch, sale, purchase, backpack upgrade, outfit change, or cabin update, plus backup flushes on tab hide and unload. Local progress is only cleared if you manually wipe site data or play in private/incognito mode without Google Sign-In.',
  },
  {
    id: 'google-signin-merge',
    category: 'saves',
    qEs: '¿Qué ocurre si ya jugué sin cuenta y luego inicio sesión con Google?',
    qEn: 'What happens if I already played locally and then sign in with Google?',
    aEs: 'El sistema compara tu partida local con la partida en la nube mediante la marca temporal de actualización y métricas de progreso. Si tu partida local es más reciente o tiene mayor avance (o si tu cuenta en la nube estaba vacía), la conserva y la sube automáticamente a tu cuenta sin sobrescribir tus logros. Además fusiona desbloqueos permanentes como el Inframundo, la Cabaña o cosméticos comprados.',
    aEn: 'The sync engine compares your local save against the cloud record using lastUpdated timestamps and overall progress metrics. If your local session is newer or ahead—or if the cloud account has no save yet—your local progress is preserved and uploaded safely rather than overwritten, while permanent unlocks are merged cleanly.',
  },
  {
    id: 'cross-device',
    category: 'saves',
    qEs: '¿Puedo continuar la misma partida en PC y en el móvil?',
    qEn: 'Can I continue the same save between PC and mobile?',
    aEs: 'Sí. Si inicias sesión con la misma cuenta de Google en ambos dispositivos, tu progreso (monedas, nivel, inventario, especies descubiertas, muebles de la cabaña y zonas desbloqueadas) se sincroniza con Firestore para que puedas jugar desde donde lo dejaste.',
    aEn: 'Yes. When you sign in with the same Google account on both devices, your coins, level, backpack inventory, discovered species, cabin furniture, and unlocked realms stay synchronized via Firestore.',
  },
  {
    id: 'unlock-underworld-cabin',
    category: 'gameplay',
    qEs: '¿Cómo se desbloquean el Inframundo Volcánico y la Cabaña del Bosque?',
    qEn: 'How do I unlock the Volcanic Underworld and the Forest Cabin?',
    aEs: 'El Inframundo Volcánico se desbloquea al alcanzar el Nivel 10 y aceptar la entrada a la segunda zona desde el Mapa en Pergamino o el evento de ascenso. Al desbloquear el Inframundo también recibes acceso automático a la Cabaña del Bosque, donde puedes colocar muebles comprados en el mercado y guardar tu decoración de forma permanente.',
    aEn: 'The Volcanic Underworld unlocks once you reach Level 10 and enter Zone Two through the Parchment Map or progression prompt. Unlocking the Underworld also automatically unlocks your customizable 3D Forest Cabin, where placed furniture is saved persistently.',
  },
  {
    id: 'sky-coming-soon',
    category: 'gameplay',
    qEs: '¿Por qué el Santuario del Cielo aparece como "Coming Soon"?',
    qEn: 'Why does the Celestial Sky Sanctuary show "Coming Soon"?',
    aEs: 'El Santuario del Cielo está reservado como la tercera gran zona de expansión de Infinite Catch para una próxima actualización importante. Se muestra en el Mapa en Pergamino para anticipar los requisitos orientativos de nivel y capturas mientras el río (70 especies) y el Inframundo (60 especies) concentran el contenido jugable actual.',
    aEn: 'The Celestial Sky Sanctuary is reserved as the third major expansion realm for an upcoming update. It appears on the Parchment Map as a preview while the River (70 species) and Volcanic Underworld (60 species) deliver the active 130-species catalog.',
  },
  {
    id: 'platinum-vs-sapphire',
    category: 'gameplay',
    qEs: '¿Qué diferencia hay entre la Caña de Platino y la Caña de Zafiro?',
    qEn: 'What is the difference between the Platinum Rod and the Sapphire Rod?',
    aEs: 'La Caña de Platino (35.000 monedas en la Tierra) tarda 3 segundos y otorga un multiplicador puro de 3x monedas sin bonus de suerte, por lo que es perfecta para acumular dinero vendiendo capturas. La Caña de Zafiro (100.000 monedas, exclusiva del mercado del Inframundo) tarda 4 segundos pero ofrece 3x de suerte base más 2x de monedas, ideal para buscar especies Secretas y Secretos Abisales.',
    aEn: 'The Platinum Rod (35,000 coins on Earth) casts in 3 seconds and gives a pure 3x coin multiplier with no luck bonus, making it ideal for raw coin farming. The Sapphire Rod (100,000 coins, exclusive to the Underworld market) casts in 4 seconds and combines 3x base luck with 2x coins for rare and abyssal hunting.',
  },
  {
    id: 'luck-stacking',
    category: 'gameplay',
    qEs: '¿Cómo se acumula la suerte de cañas, cebos, trajes y cofres?',
    qEn: 'How do luck multipliers from rods, baits, suits, and chests stack?',
    aEs: 'Las fuentes de suerte permitidas —caña equipada, nivel del jugador, cebo activo, trajes especiales y potenciadores temporales de misiones o del Cofre de la Suerte— se multiplican entre sí hasta un límite máximo combinado de 100x. Ten en cuenta que los potenciadores temporales mantienen cuentas atrás independientes: no suman minutos entre sí, sino que potencian el multiplicador mientras ambos siguen activos.',
    aEn: 'Permitted luck sources—equipped rod, player level, active bait, special suits, and timed boosts from quests or the Lucky Chest—multiply together up to a strict 100x cap. Timed boosts run on independent countdowns rather than adding durations together.',
  },
  {
    id: 'backpack-full',
    category: 'gameplay',
    qEs: '¿Qué pasa cuando se llena la mochila y cómo la amplío?',
    qEn: 'What happens when the backpack is full, and how do I expand it?',
    aEs: 'Cuando alcanzas la capacidad actual (10 huecos al inicio), el botón principal te avisará de que la mochila está llena para evitar perder capturas. Camina hacia el Mercado junto al río o la pasarela de lava para vender tus peces en el puesto de venta y usa parte de esas monedas para ampliar tu mochila progresivamente hasta un máximo de 100 espacios.',
    aEn: 'Once you hit your current slot limit (10 at the start), casting pauses so catches are never lost. Walk to the Market along the shore or lava boardwalk to sell your fish and invest coins to expand your backpack capacity up to 100 slots.',
  },
  {
    id: 'masteries',
    category: 'gameplay',
    qEs: '¿Cómo funcionan las Maestrías de Oro y Platino en el Índice?',
    qEn: 'How do Gold and Platinum Species Masteries work in the Index?',
    aEs: 'Al capturar 50 ejemplares de una misma especie obtienes su Maestría de Oro en la colección. Al alcanzar 100 capturas de esa especie desbloqueas la Maestría de Platino y recibes gratis una camiseta exclusiva "I LOVE [Especie]" equipada desde la tienda de cosméticos, además de registrar siempre tu peso récord en kilogramos.',
    aEn: 'Catching 50 specimens of a species earns its Gold Mastery badge. Reaching 100 catches unlocks Platinum Mastery and awards a free custom "I LOVE [Species]" shirt for that catch alongside your heaviest recorded weight in kilograms.',
  },
  {
    id: 'friends-clans',
    category: 'gameplay',
    qEs: '¿Cómo funcionan los Amigos, Clanes y Clasificación Mundial?',
    qEn: 'How do Friends, Clans, and the Global Leaderboard work?',
    aEs: 'Con la sesión de Google activa puedes cambiar tu nombre público (con enfriamiento entre cambios), enviar solicitudes de amistad, consultar perfiles y unirte o crear clanes de hasta 30 jugadores con roles de Presidente, Vicepresidente y Miembro que compiten en un ranking conjunto por capturas totales.',
    aEn: 'While signed in with Google, you can customize your public angler name, send friend requests, inspect player profiles, and join or create clans of up to 30 members with President, Vice President, and Member roles competing on total catches.',
  },
  {
    id: 'performance-mobile',
    category: 'technical',
    qEs: '¿Qué hago si noto tirones en móvil o el sonido no se escucha al empezar?',
    qEn: 'What can I do if I notice lag on mobile or audio does not start right away?',
    aEs: 'En el menú de Pausa puedes bajar la calidad gráfica para reducir partículas y reflejos en dispositivos modestos, así como ajustar por separado el volumen de música y efectos. Los navegadores modernos bloquean el audio hasta tu primer clic o toque en pantalla, por lo que el sonido se activará automáticamente en cuanto pulses Jugar o lances el anzuelo.',
    aEn: 'Inside the Pause menu you can switch graphics quality to reduce heavy particles on older devices and independently adjust music and SFX sliders. Modern browsers block audio until your first tap or click, so sound initializes automatically as soon as you press Play or cast your line.',
  },
];

export interface EditorialSectionText {
  heroTaglineEs: string;
  heroTaglineEn: string;
  heroScrollCtaEs: string;
  heroScrollCtaEn: string;
  guideHeaderKickerEs: string;
  guideHeaderKickerEn: string;
  guideHeaderTitleEs: string;
  guideHeaderTitleEn: string;
  guideHeaderLeadEs: string;
  guideHeaderLeadEn: string;
  backToGameEs: string;
  backToGameEn: string;
  playNowEs: string;
  playNowEn: string;
}

export const EDITORIAL_HEADER_COPY: EditorialSectionText = {
  heroTaglineEs: 'Guía oficial del jugador, zonas, equipo, guardado y privacidad debajo',
  heroTaglineEn: 'Complete player guide, zones, gear stats, save FAQ, and privacy below',
  heroScrollCtaEs: 'Leer Guía Completa',
  heroScrollCtaEn: 'Read Full Guide',
  guideHeaderKickerEs: 'Enciclopedia Oficial de Infinite Catch · Actualización 2.4.0',
  guideHeaderKickerEn: 'Official Infinite Catch Handbook · Update 2.4.0',
  guideHeaderTitleEs: 'Guía completa de juego, mundos, equipamiento, guardado y privacidad',
  guideHeaderTitleEn: 'Complete gameplay handbook, realms, gear tables, cloud saves & privacy',
  guideHeaderLeadEs:
    'Todo lo que necesitas saber para dominar Infinite Catch desde tu primer lanzamiento en el muelle helado hasta las capturas abisales del Inframundo Volcánico, explicado con cifras reales del juego y consejos prácticos.',
  guideHeaderLeadEn:
    'Everything you need to master Infinite Catch from your very first cast on the icy riverbank to deep Volcanic Underworld hunts, backed by exact in-game stats, saving mechanics, and practical troubleshooting.',
  backToGameEs: 'Subir al juego',
  backToGameEn: 'Back to game',
  playNowEs: 'Jugar ahora a Infinite Catch',
  playNowEn: 'Play Infinite Catch Now',
};

export function getLangText(lang: Language, es: string, en: string): string {
  return lang === 'en' ? en : es;
}
