/**
 * Unified AdManager for Infinite Catch
 * Supports both Web (AdSense) and Play Store (AdMob) with identical rules,
 * automatic environment detection, simulation mode fallback, and security checks.
 */

export type AppEnvironment = 'web' | 'play_store_app';

export type RewardedAdType = 'revive' | 'luck_extension' | 'free_bait';

export interface AdManagerOptions {
  onAudioPause?: () => void;
  onAudioResume?: () => void;
  simulationDurationMs?: number;
}

export class AdManager {
  private static instance: AdManager;
  private options: AdManagerOptions;
  private isSimulatingActive = false;

  private constructor(options: AdManagerOptions = {}) {
    this.options = options;
  }

  public static getInstance(options?: AdManagerOptions): AdManager {
    if (!AdManager.instance) {
      AdManager.instance = new AdManager(options);
    } else if (options) {
      AdManager.instance.options = { ...AdManager.instance.options, ...options };
    }
    return AdManager.instance;
  }

  /**
   * Automatically detects if the game is running in a web browser or Play Store Android container.
   */
  public getEnvironment(): AppEnvironment {
    if (typeof window === 'undefined') return 'web';
    const w = window as unknown as Record<string, unknown>;
    if (
      w.AndroidBridge ||
      w.isPlayStoreApp ||
      (typeof navigator !== 'undefined' && /Android.*wv/.test(navigator.userAgent))
    ) {
      return 'play_store_app';
    }
    return 'web';
  }

  /**
   * Checks if real Ad SDK (AdMob / AdSense) is initialized or available.
   */
  public hasRealSdk(): boolean {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    const env = this.getEnvironment();
    if (env === 'play_store_app') {
      // // PLAY STORE ADMOB SDK check
      return Boolean(w.AdMobRewarded || w.AdMobInterstitial || w.CordovaAdMob);
    } else {
      // // WEB ADSENSE SDK check
      return Boolean(w.Adsbygoogle || w.AdSenseRewarded);
    }
  }

  /**
   * Shows a rewarded ad. Never grants reward if closed early or fails.
   */
  public async showRewarded(
    adType: RewardedAdType,
    onComplete: () => void,
    onDismiss?: () => void,
    onError?: () => void
  ): Promise<void> {
    if (this.isSimulatingActive) return;
    this.isSimulatingActive = true;

    this.options.onAudioPause?.();

    try {
      const env = this.getEnvironment();
      if (this.hasRealSdk()) {
        if (env === 'play_store_app') {
          // // PLAY STORE ADMOB REWARDED AD LOGIC
          const admob = (window as unknown as Record<string, any>).AdMobRewarded;
          if (admob && typeof admob.show === 'function') {
            const watched = await admob.show();
            if (watched) {
              onComplete();
            } else {
              onDismiss?.();
            }
            return;
          }
        } else {
          // // WEB ADSENSE REWARDED AD LOGIC
          const adsense = (window as unknown as Record<string, any>).AdSenseRewarded;
          if (adsense && typeof adsense.show === 'function') {
            const watched = await adsense.show();
            if (watched) {
              onComplete();
            } else {
              onDismiss?.();
            }
            return;
          }
        }
      }

      // Fallback: Simulation mode for preview / development / unconfigured IDs
      const success = await this.runSimulationModal(adType);
      if (success) {
        onComplete();
      } else {
        onDismiss?.();
      }
    } catch (err) {
      console.error('AdManager showRewarded error:', err);
      onError?.();
    } finally {
      this.isSimulatingActive = false;
      this.options.onAudioResume?.();
    }
  }

  /**
   * Shows an interstitial ad (e.g. every 40 catches).
   */
  public async showInterstitial(
    onComplete?: () => void,
    onDismiss?: () => void
  ): Promise<void> {
    if (this.isSimulatingActive) return;
    this.isSimulatingActive = true;

    this.options.onAudioPause?.();

    try {
      const env = this.getEnvironment();
      if (this.hasRealSdk()) {
        if (env === 'play_store_app') {
          // // PLAY STORE ADMOB INTERSTITIAL AD LOGIC
          const admob = (window as unknown as Record<string, any>).AdMobInterstitial;
          if (admob && typeof admob.show === 'function') {
            await admob.show();
            onComplete?.();
            return;
          }
        } else {
          // // WEB ADSENSE INTERSTITIAL AD LOGIC
          const adsense = (window as unknown as Record<string, any>).AdSenseInterstitial;
          if (adsense && typeof adsense.show === 'function') {
            await adsense.show();
            onComplete?.();
            return;
          }
        }
      }

      // Fallback: Simulation mode for interstitial
      const success = await this.runSimulationModal('interstitial');
      if (success) {
        onComplete?.();
      } else {
        onDismiss?.();
      }
    } catch (err) {
      console.error('AdManager showInterstitial error:', err);
      onDismiss?.();
    } finally {
      this.isSimulatingActive = false;
      this.options.onAudioResume?.();
    }
  }

  private runSimulationModal(type: RewardedAdType | 'interstitial'): Promise<boolean> {
    return new Promise((resolve) => {
      if (typeof document === 'undefined') {
        resolve(true);
        return;
      }

      const overlay = document.createElement('div');
      overlay.id = 'infinite-catch-ad-simulation-overlay';

      if (type === 'interstitial') {
        overlay.className =
          'fixed inset-0 w-screen h-dvh bg-[#020617] flex flex-col items-center justify-between p-5 sm:p-8 z-[120] select-none overflow-hidden';

        const totalSeconds = 30;
        let secondsLeft = totalSeconds;

        overlay.innerHTML = `
          <div class="w-full max-w-5xl flex items-center justify-between gap-3 pt-1">
            <div class="flex items-center gap-2.5">
              <span class="px-3 py-1 rounded-full bg-slate-800/90 border border-slate-600 text-slate-200 text-xs font-extrabold uppercase tracking-wider">
                ${this.getEnvironment() === 'play_store_app' ? 'Google AdMob · Anuncio' : 'Google AdSense · Anuncio'}
              </span>
              <span id="ad-interstitial-badge" class="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/40 text-sky-300 text-xs font-bold tabular-nums">
                El anuncio terminará en ${secondsLeft} s
              </span>
            </div>
            <div class="flex items-center">
              <button
                id="ad-interstitial-close-btn"
                type="button"
                aria-label="Cerrar anuncio"
                style="display: none;"
                class="w-11 h-11 rounded-full bg-white hover:bg-slate-200 text-slate-950 font-black text-xl shadow-[0_0_24px_rgba(255,255,255,0.45)] border-2 border-slate-300 items-center justify-center cursor-pointer transition-transform active:scale-95"
              >
                ✕
              </button>
            </div>
          </div>

          <div class="w-full max-w-2xl flex-1 flex flex-col items-center justify-center text-center gap-6 my-auto px-4">
            <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-sky-500/25 via-indigo-500/20 to-slate-900 border-2 border-sky-400/50 flex items-center justify-center shadow-[0_0_50px_rgba(56,189,248,0.25)]">
              <span class="text-5xl sm:text-6xl">📺</span>
            </div>
            <div class="space-y-2 max-w-lg">
              <h2 class="font-display font-black text-2xl sm:text-4xl text-white tracking-tight">
                Pausa Publicitaria · Infinite Catch
              </h2>
              <p class="text-sm sm:text-base text-slate-300 font-medium">
                Anuncio periódico de partida a pantalla completa. La partida continuará al finalizar el tiempo.
              </p>
            </div>
            <div class="w-full max-w-md bg-slate-900/90 border border-slate-700/80 rounded-2xl p-5 flex flex-col items-center gap-3 shadow-xl">
              <div class="w-full h-3 rounded-full bg-slate-800 overflow-hidden p-0.5">
                <div
                  id="ad-interstitial-progress-bar"
                  class="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-all duration-1000 ease-linear"
                  style="width: 0%;"
                ></div>
              </div>
              <p id="ad-countdown-text" class="text-sm sm:text-base font-extrabold text-sky-200 tabular-nums">
                Reproduciendo anuncio... ${secondsLeft}s restantes
              </p>
            </div>
          </div>

          <div class="w-full max-w-5xl flex items-center justify-center pb-2">
            <p class="text-xs text-slate-500 font-semibold">
              Anuncio estándar sin recompensa · El botón de cerrar (✕) aparecerá al terminar los ${totalSeconds} segundos
            </p>
          </div>
        `;

        document.body.appendChild(overlay);

        const countdownEl = overlay.querySelector('#ad-countdown-text');
        const badgeEl = overlay.querySelector('#ad-interstitial-badge');
        const progressEl = overlay.querySelector('#ad-interstitial-progress-bar') as HTMLElement | null;
        const closeBtn = overlay.querySelector('#ad-interstitial-close-btn') as HTMLButtonElement | null;

        const cleanup = () => {
          if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
          }
          resolve(true);
        };

        const timer = setInterval(() => {
          secondsLeft--;
          const elapsed = totalSeconds - Math.max(0, secondsLeft);
          const pct = Math.min(100, Math.round((elapsed / totalSeconds) * 100));
          if (progressEl) {
            progressEl.style.width = `${pct}%`;
          }
          if (secondsLeft > 0) {
            if (countdownEl) {
              countdownEl.textContent = `Reproduciendo anuncio... ${secondsLeft}s restantes`;
            }
            if (badgeEl) {
              badgeEl.textContent = `El anuncio terminará en ${secondsLeft} s`;
            }
          } else {
            clearInterval(timer);
            if (countdownEl) {
              countdownEl.textContent = 'Anuncio completado · Pulsa la ✕ arriba a la derecha para cerrar';
            }
            if (badgeEl) {
              badgeEl.textContent = 'Anuncio finalizado';
            }
            if (closeBtn) {
              closeBtn.style.display = 'inline-flex';
            }
          }
        }, 1000);

        if (closeBtn) {
          closeBtn.onclick = () => {
            if (secondsLeft > 0) return;
            clearInterval(timer);
            cleanup();
          };
        }
        return;
      }

      overlay.className =
        'fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-ui-backdrop';

      const titles: Record<string, { es: string; en: string }> = {
        revive: { es: 'Anuncio: Revivir sin Monedas', en: 'Ad: Revive Without Coins' },
        luck_extension: { es: 'Anuncio: +1 Minuto de Suerte 2x', en: 'Ad: +1 Min 2x Luck' },
        free_bait: { es: 'Anuncio: Cebo Gratis', en: 'Ad: Free Bait' },
      };

      const info = titles[type] || { es: 'Anuncio Patrocinado', en: 'Sponsored Ad' };

      overlay.innerHTML = `
        <div class="w-full max-w-sm rounded-2xl bg-gradient-to-b from-[#1e293b] to-[#0f172a] border-2 border-[#f97316] p-5 shadow-2xl text-white flex flex-col items-center gap-4 text-center">
          <div class="px-3 py-1 rounded-full bg-[#f97316]/20 border border-[#f97316]/50 text-[#fdba74] text-xs font-bold uppercase tracking-wider">
            ${this.getEnvironment() === 'play_store_app' ? 'Google AdMob (Simulation)' : 'Google AdSense (Simulation)'}
          </div>
          <h3 class="font-display font-extrabold text-lg text-amber-200">
            ${info.es}
          </h3>
          <div class="w-full h-24 rounded-xl bg-slate-900 border border-slate-700 flex flex-col items-center justify-center gap-2 relative overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-orange-500/20 to-amber-500/10 animate-pulse"></div>
            <span class="text-3xl">📺</span>
            <p id="ad-countdown-text" class="text-sm font-bold text-slate-300">Reproduciendo anuncio... 3s</p>
          </div>
          <p class="text-xs text-slate-400">
            No cierres ni omitas el anuncio para recibir tu recompensa garantizada.
          </p>
          <div class="flex gap-2 w-full pt-1">
            <button id="ad-sim-cancel-btn" class="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 font-bold text-xs cursor-pointer">
              Cerrar (Sin Recompensa)
            </button>
            <button id="ad-sim-complete-btn" disabled class="flex-1 py-2.5 rounded-xl bg-gradient-to-b from-[#f97316] to-[#ea580c] disabled:opacity-40 text-white font-bold text-xs shadow-md cursor-pointer">
              Ver Completo (3s)
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);

      let secondsLeft = 3;
      const countdownEl = overlay.querySelector('#ad-countdown-text');
      const completeBtn = overlay.querySelector('#ad-sim-complete-btn') as HTMLButtonElement;
      const cancelBtn = overlay.querySelector('#ad-sim-cancel-btn') as HTMLButtonElement;

      const cleanup = (result: boolean) => {
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
        resolve(result);
      };

      const timer = setInterval(() => {
        secondsLeft--;
        if (secondsLeft > 0) {
          if (countdownEl) {
            countdownEl.textContent = `Reproduciendo anuncio... ${secondsLeft}s`;
          }
        } else {
          clearInterval(timer);
          if (countdownEl) {
            countdownEl.textContent = '¡Anuncio finalizado!';
          }
          if (completeBtn) {
            completeBtn.disabled = false;
            completeBtn.textContent = 'Reclamar Recompensa';
          }
        }
      }, 1000);

      cancelBtn.onclick = () => {
        clearInterval(timer);
        cleanup(false);
      };

      completeBtn.onclick = () => {
        clearInterval(timer);
        cleanup(true);
      };
    });
  }
}

export const adManager = AdManager.getInstance();
