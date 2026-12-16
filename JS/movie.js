document.addEventListener('DOMContentLoaded', () => {
  const savePageBtn = document.getElementById('save-page-btn');
  const modalBackdrop = document.getElementById('saved-modal-backdrop');
  const modalCloseBtn = document.getElementById('saved-modal-close');

  function openSavedModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('d-none');
    modalBackdrop.classList.add('is-open');
  }

  function closeSavedModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.classList.add('d-none');
  }

  if (savePageBtn) {
    savePageBtn.addEventListener('click', () => {
      const isSaved = savePageBtn.dataset.saved === 'true';

      if (!isSaved) {
        savePageBtn.dataset.saved = 'true';
        savePageBtn.textContent = 'Сохранено';
        openSavedModal();
      } else {
        savePageBtn.dataset.saved = 'false';
        savePageBtn.textContent = 'Сохранить';
      }
    });
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeSavedModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (event) => {
      if (event.target === modalBackdrop) {
        closeSavedModal();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modalBackdrop && modalBackdrop.classList.contains('is-open')) {
      closeSavedModal();
    }
  });

  const charTrack = document.getElementById('characters-track');
  const charPrev = document.getElementById('char-prev');
  const charNext = document.getElementById('char-next');
  let charAnimating = false;

  function getStepWidth(track, selector) {
    const items = track.querySelectorAll(selector);
    if (items.length < 2) return 0;
    const rect0 = items[0].getBoundingClientRect();
    const rect1 = items[1].getBoundingClientRect();
    return Math.abs(rect1.left - rect0.left);
  }

  function shiftCharacters(direction) {
    if (!charTrack || charAnimating) return;
    const items = charTrack.querySelectorAll('.char-item');
    if (items.length <= 1) return;

    const step = getStepWidth(charTrack, '.char-item');
    if (!step) return;

    charAnimating = true;

    if (direction === 'next') {
      charTrack.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
      charTrack.style.transform = `translateX(${-step}px)`;

      const onEnd = () => {
        charTrack.removeEventListener('transitionend', onEnd);
        charTrack.style.transition = 'none';
        charTrack.appendChild(items[0]);
        charTrack.style.transform = 'translateX(0)';
        void charTrack.offsetWidth;
        charAnimating = false;
      };
      charTrack.addEventListener('transitionend', onEnd);
    } else {
      charTrack.style.transition = 'none';
      charTrack.prepend(items[items.length - 1]);
      charTrack.style.transform = `translateX(${-step}px)`;
      void charTrack.offsetWidth;

      requestAnimationFrame(() => {
        charTrack.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
        charTrack.style.transform = 'translateX(0)';

        const onEnd = () => {
          charTrack.removeEventListener('transitionend', onEnd);
          charTrack.style.transition = 'none';
          charAnimating = false;
        };
        charTrack.addEventListener('transitionend', onEnd);
      });
    }
  }

  if (charTrack && charPrev && charNext) {
    charNext.addEventListener('click', () => shiftCharacters('next'));
    charPrev.addEventListener('click', () => shiftCharacters('prev'));
  }

  const stylePrev = document.getElementById('style-prev');
  const styleNext = document.getElementById('style-next');
  const styleImages = document.querySelectorAll('#styles-track .style-item img');

  const styleSlides = [
    { src: 'IMG/twilight-style-1.svg', alt: 'Образ 1' },
    { src: 'IMG/twilight-style-2.svg', alt: 'Образ 2' },
    { src: 'IMG/twilight-style-3.svg', alt: 'Образ 3' }
  ];
  let styleOffset = 0;
  let styleAnimating = false;

  function renderStylesSmooth(direction) {
    if (styleAnimating) return;
    styleAnimating = true;
    const fadeClass = direction === 'next' ? 'is-fading-next' : 'is-fading-prev';
    const enterClass = direction === 'next' ? 'is-fading-prev' : 'is-fading-next';

    styleImages.forEach((img) => img.classList.add(fadeClass));

    setTimeout(() => {
      styleImages.forEach((img, idx) => {
        const slide = styleSlides[(idx + styleOffset) % styleSlides.length];
        img.style.transition = 'none';
        img.classList.remove(fadeClass);
        img.classList.add(enterClass);
        img.src = slide.src;
        img.alt = slide.alt;
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          styleImages.forEach((img) => {
            img.style.transition = '';
            img.classList.remove(enterClass);
          });
          setTimeout(() => {
            styleAnimating = false;
          }, 320);
        });
      });
    }, 220);
  }

  if (stylePrev && styleNext && styleImages.length) {
    styleNext.addEventListener('click', () => {
      styleOffset = (styleOffset + 1) % styleSlides.length;
      renderStylesSmooth('next');
    });

    stylePrev.addEventListener('click', () => {
      styleOffset = (styleOffset - 1 + styleSlides.length) % styleSlides.length;
      renderStylesSmooth('prev');
    });
  }

  // Плейлист: воспроизведение трека из папки sound/
  const audioEl = document.getElementById('kk-audio');
  const songEl = document.querySelector('.kk-player-song');
  const bandEl = document.querySelector('.kk-player-band');
  const coverEl = document.querySelector('.kk-player-cover-img');
  const currentTimeEl = document.getElementById('kk-current-time');
  const remainingTimeEl = document.getElementById('kk-remaining-time');
  const progressBar = document.getElementById('kk-progress-bar');
  const progressFill = document.getElementById('kk-progress-fill');
  const progressThumb = document.getElementById('kk-progress-thumb');
  const playBtn = document.getElementById('kk-play-btn');
  const playIcon = document.getElementById('kk-play-icon');
  const prevTrackBtn = document.getElementById('kk-prev-btn');
  const nextTrackBtn = document.getElementById('kk-next-btn');

  const playlist = [
    {
      song: 'EYES ON FIRE',
      band: 'BLUE FOUNDATION',
      cover: 'IMG/bella.png',
      src: 'sound/Eyes On Fire - Blue Foundation.mp3',
      fallbackDuration: 301
    }
  ];

  let currentTrackIdx = 0;
  let isPlaying = false;
  let fallbackSec = 0;
  let fallbackTimer = null;

  function formatPlayerTime(sec) {
    const total = Math.max(0, Math.floor(sec || 0));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  function renderPlayIcon() {
    if (!playIcon) return;
    playIcon.innerHTML = isPlaying
      ? '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />'
      : '<path d="M8 5v14l11-7z" />';
  }

  function renderProgress(curSec, totalSec) {
    const safeTotal = totalSec > 0 ? totalSec : 1;
    const clamped = Math.min(safeTotal, Math.max(0, curSec));
    const left = Math.max(0, safeTotal - clamped);
    const pct = (clamped / safeTotal) * 100;

    if (currentTimeEl) currentTimeEl.textContent = formatPlayerTime(clamped);
    if (remainingTimeEl) remainingTimeEl.textContent = `-${formatPlayerTime(left)}`;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressThumb) progressThumb.style.left = `${pct}%`;
  }

  function stopFallback() {
    if (fallbackTimer) {
      clearInterval(fallbackTimer);
      fallbackTimer = null;
    }
  }

  function startFallback() {
    stopFallback();
    const dur = playlist[currentTrackIdx].fallbackDuration || 301;
    fallbackTimer = setInterval(() => {
      if (!isPlaying) return;
      fallbackSec += 0.25;
      if (fallbackSec >= dur) fallbackSec = 0;
      renderProgress(fallbackSec, dur);
    }, 250);
  }

  function setTrack(index, autoplay = false) {
    currentTrackIdx = (index + playlist.length) % playlist.length;
    const track = playlist[currentTrackIdx];
    fallbackSec = 0;
    stopFallback();

    if (songEl) songEl.textContent = track.song;
    if (bandEl) bandEl.textContent = track.band;
    if (coverEl) coverEl.src = track.cover;
    renderProgress(0, track.fallbackDuration || 301);

    if (audioEl) {
      audioEl.src = track.src;
      audioEl.load();
    }

    if (autoplay) {
      startAudio();
    } else {
      isPlaying = false;
      renderPlayIcon();
    }
  }

  function startAudio() {
    isPlaying = true;
    renderPlayIcon();
    if (audioEl && audioEl.getAttribute('src')) {
      audioEl.play().catch(() => startFallback());
    } else {
      startFallback();
    }
  }

  function pauseAudio() {
    isPlaying = false;
    stopFallback();
    renderPlayIcon();
    if (audioEl) audioEl.pause();
  }

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      if (isPlaying) pauseAudio();
      else startAudio();
    });
  }

  if (prevTrackBtn) {
    prevTrackBtn.addEventListener('click', () => {
      if (audioEl && audioEl.currentTime > 3) audioEl.currentTime = 0;
      else setTrack(currentTrackIdx - 1, isPlaying);
    });
  }

  if (nextTrackBtn) {
    nextTrackBtn.addEventListener('click', () => {
      setTrack(currentTrackIdx + 1, isPlaying);
    });
  }

  if (progressBar) {
    progressBar.addEventListener('click', (e) => {
      const rect = progressBar.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));

      if (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        audioEl.currentTime = ratio * audioEl.duration;
        renderProgress(audioEl.currentTime, audioEl.duration);
      } else {
        const dur = playlist[currentTrackIdx].fallbackDuration || 301;
        fallbackSec = ratio * dur;
        renderProgress(fallbackSec, dur);
      }
    });
  }

  if (audioEl) {
    audioEl.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        renderProgress(audioEl.currentTime || 0, audioEl.duration);
      }
    });

    audioEl.addEventListener('timeupdate', () => {
      if (!Number.isFinite(audioEl.duration) || audioEl.duration <= 0) return;
      renderProgress(audioEl.currentTime, audioEl.duration);
    });

    audioEl.addEventListener('ended', () => {
      isPlaying = false;
      renderPlayIcon();
      renderProgress(0, audioEl.duration || 301);
    });
  }

  setTrack(0, false);

  const wallpaperThumbs = document.querySelectorAll('.kk-wallpaper-thumb');
  const wpBackdrop = document.getElementById('wallpaper-modal-backdrop');
  const wpCloseBtn = document.getElementById('wallpaper-modal-close');
  const wpModalImg = document.getElementById('wallpaper-modal-img');
  const wpDownloadBtn = document.getElementById('wallpaper-download-action');
  let currentWallpaperSrc = '';

  function resetWallpaperDownloadState() {
    if (!wpDownloadBtn) return;
    wpDownloadBtn.dataset.downloaded = 'false';
    wpDownloadBtn.textContent = 'скачать';
    wpDownloadBtn.classList.remove('is-downloaded');
  }

  function openWallpaperModal(src, alt) {
    if (!wpBackdrop || !wpModalImg) return;
    currentWallpaperSrc = src;
    wpModalImg.src = src;
    wpModalImg.alt = alt || 'Обои';
    resetWallpaperDownloadState();
    wpBackdrop.classList.remove('d-none');
    wpBackdrop.classList.add('is-open');
  }

  function closeWallpaperModal() {
    if (!wpBackdrop) return;
    wpBackdrop.classList.remove('is-open');
    wpBackdrop.classList.add('d-none');
    resetWallpaperDownloadState();
  }

  wallpaperThumbs.forEach((img) => {
    img.addEventListener('click', () => {
      openWallpaperModal(img.getAttribute('src'), img.getAttribute('alt'));
    });
  });

  if (wpDownloadBtn) {
    wpDownloadBtn.addEventListener('click', () => {
      if (wpDownloadBtn.dataset.downloaded === 'true') return;
      wpDownloadBtn.dataset.downloaded = 'true';
      wpDownloadBtn.textContent = 'скачано!';
      wpDownloadBtn.classList.add('is-downloaded');
    });
  }

  if (wpCloseBtn) {
    wpCloseBtn.addEventListener('click', closeWallpaperModal);
  }

  if (wpBackdrop) {
    wpBackdrop.addEventListener('click', (event) => {
      if (event.target === wpBackdrop) {
        closeWallpaperModal();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && wpBackdrop && wpBackdrop.classList.contains('is-open')) {
      closeWallpaperModal();
    }
  });
});