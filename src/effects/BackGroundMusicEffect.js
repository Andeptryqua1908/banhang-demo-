/**
 * BackGroundMusicEffect.js
 * Lớp OOP điều khiển nhạc nền Giáng sinh cho website ThePlape - Gian hàng gây quỹ.
 * Hỗ trợ:
 * - Danh sách nhiều bài hát (playlist) tự động lặp vòng.
 * - Hiệu ứng tăng/giảm âm lượng mượt mà (fade-in / fade-out).
 * - Tuân thủ chính sách Autoplay của trình duyệt: tự bật nhẹ ở lần chạm đầu tiên
 *   (nếu người dùng chưa chủ động tắt) và ghi nhớ lựa chọn tắt/bật vào localStorage.
 * - Phát sự kiện 'music:state-changed' qua EventBus để đồng bộ giao diện nút nhạc.
 */
(function (ns) {
    const MUTED_PREF_KEY = 'theplape_music_muted_v1';

    class BackgroundMusicEffect {
        /**
         * @param {Object} config
         * @param {Array<{title: string, url: string}>} [config.tracks]
         * @param {number} [config.volume] - Âm lượng mục tiêu (0.0 -> 1.0)
         * @param {boolean} [config.autoPlayOnFirstTouch]
         * @param {ThePlape.Core.EventBus} [eventBus]
         */
        constructor(config = {}, eventBus = null) {
            this.tracks = Array.isArray(config.tracks) ? config.tracks.filter((t) => t && t.url) : [];
            this.targetVolume = Math.min(1, Math.max(0.05, Number(config.volume ?? 0.35)));
            this.autoPlayOnFirstTouch = Boolean(config.autoPlayOnFirstTouch ?? true);
            this.eventBus = eventBus;

            this.currentTrackIndex = 0;
            this.isPlaying = false;
            this._audio = null;
            this._fadeTimer = null;
            this._unlockHandler = null;
            this._initAudio();
        }

        _initAudio() {
            if (this.tracks.length === 0) return;

            this._audio = new Audio();
            this._audio.preload = 'metadata';
            this._audio.loop = this.tracks.length === 1;
            this._audio.volume = 0;
            this._audio.src = this.tracks[0].url;

            this._audio.addEventListener('ended', () => {
                if (this.tracks.length > 1) {
                    this.nextTrack();
                }
            });

            this._audio.addEventListener('error', () => {
                this.isPlaying = false;
                this._emitState(true);
            });
        }

        /**
         * Cố gắng tự phát nhạc ngay khi tải trang; nếu trình duyệt chặn Autoplay
         * (Chrome/Safari), tự động mở khóa và phát êm dịu ở lần chạm/bấm đầu tiên.
         */
        async initAutoUnlock() {
            if (!this.autoPlayOnFirstTouch || !this._audio || this._isUserMuted()) {
                return;
            }

            // 1. Thử phát ngay khi vừa mở web (sẽ chạy ngay nếu trình duyệt cho phép)
            const immediate = await this.play({ silentFail: true });
            if (immediate.ok) {
                return;
            }

            // 2. Nếu bị trình duyệt chặn Autoplay -> tự phát ngay ở cú chạm/click đầu tiên
            this._unlockHandler = async (e) => {
                if (e && e.target && e.target.closest && e.target.closest('[data-action="toggle-music"]')) {
                    this._removeUnlockListeners();
                    return;
                }
                this._removeUnlockListeners();
                if (!this.isPlaying && !this._isUserMuted()) {
                    await this.play({ silentFail: true });
                }
            };

            window.addEventListener('pointerdown', this._unlockHandler, { once: true, passive: true });
            window.addEventListener('touchstart', this._unlockHandler, { once: true, passive: true });
            window.addEventListener('click', this._unlockHandler, { once: true, passive: true });
            window.addEventListener('keydown', this._unlockHandler, { once: true });
        }

        _removeUnlockListeners() {
            if (!this._unlockHandler) return;
            window.removeEventListener('pointerdown', this._unlockHandler);
            window.removeEventListener('touchstart', this._unlockHandler);
            window.removeEventListener('click', this._unlockHandler);
            window.removeEventListener('keydown', this._unlockHandler);
            this._unlockHandler = null;
        }

        getCurrentTrack() {
            return this.tracks[this.currentTrackIndex] || null;
        }

        /**
         * Phát nhạc nền kèm fade-in mượt mà
         * @param {{ silentFail?: boolean }} [options]
         * @returns {Promise<{ ok: boolean, reason?: string }>}
         */
        async play({ silentFail = false } = {}) {
            if (!this._audio || this.tracks.length === 0) {
                return { ok: false, reason: 'no_track' };
            }

            this._removeUnlockListeners();

            try {
                this._audio.volume = 0;
                await this._audio.play();
                this.isPlaying = true;
                this._saveUserMuted(false);
                this._fadeTo(this.targetVolume, 850);
                this._emitState(false);
                return { ok: true };
            } catch (err) {
                this.isPlaying = false;
                this._emitState(true);
                if (!silentFail) {
                    console.warn('[BackgroundMusicEffect] Không thể phát file nhạc:', err);
                }
                return { ok: false, reason: 'play_failed' };
            }
        }

        /**
         * Tạm dừng nhạc nền kèm fade-out nhẹ nhàng
         */
        pause() {
            if (!this._audio) return;
            this._removeUnlockListeners();
            this.isPlaying = false;
            this._saveUserMuted(true);

            this._fadeTo(0, 320, () => {
                if (!this.isPlaying && this._audio) {
                    this._audio.pause();
                }
            });
            this._emitState(false);
        }

        /**
         * Chuyển đổi bật / tắt nhạc
         * @returns {Promise<{ isPlaying: boolean, ok: boolean, reason?: string }>}
         */
        async toggle() {
            if (this.isPlaying) {
                this.pause();
                return { isPlaying: false, ok: true };
            }
            const res = await this.play({ silentFail: false });
            return { isPlaying: this.isPlaying, ok: res.ok, reason: res.reason };
        }

        /**
         * Chuyển sang bài kế tiếp trong danh sách playlist (nếu có nhiều hơn 1 bài)
         */
        async nextTrack() {
            if (!this._audio || this.tracks.length <= 1) return;
            this.currentTrackIndex = (this.currentTrackIndex + 1) % this.tracks.length;
            this._audio.src = this.tracks[this.currentTrackIndex].url;
            await this.play({ silentFail: true });
        }

        _fadeTo(targetVol, durationMs = 600, onDone = null) {
            if (!this._audio) return;
            if (this._fadeTimer) clearInterval(this._fadeTimer);

            const steps = 16;
            const stepTime = Math.max(15, Math.floor(durationMs / steps));
            const startVol = this._audio.volume;
            const delta = (targetVol - startVol) / steps;
            let currentStep = 0;

            this._fadeTimer = setInterval(() => {
                currentStep += 1;
                if (!this._audio) {
                    clearInterval(this._fadeTimer);
                    return;
                }
                const nextVol = currentStep >= steps ? targetVol : startVol + delta * currentStep;
                this._audio.volume = Math.min(1, Math.max(0, nextVol));

                if (currentStep >= steps) {
                    clearInterval(this._fadeTimer);
                    this._fadeTimer = null;
                    if (typeof onDone === 'function') onDone();
                }
            }, stepTime);
        }

        _emitState(hasError = false) {
            if (!this.eventBus) return;
            const track = this.getCurrentTrack();
            this.eventBus.emit('music:state-changed', {
                isPlaying: this.isPlaying,
                trackTitle: track ? track.title : '',
                hasError
            });
        }

        _isUserMuted() {
            try {
                return localStorage.getItem(MUTED_PREF_KEY) === '1';
            } catch (e) {
                return false;
            }
        }

        _saveUserMuted(muted) {
            try {
                localStorage.setItem(MUTED_PREF_KEY, muted ? '1' : '0');
            } catch (e) {
                // Bỏ qua nếu trình duyệt hạn chế storage
            }
        }
    }

    ns.Effects.BackgroundMusicEffect = BackgroundMusicEffect;
})(window.ThePlape);
