// ====== Replace video paths/URLs with your files ======
const videos = [
  { src: 'video1.mp4', title: 'Sample Video 1', res: '1280×720' },
  { src: 'video2.mp4', title: 'Sample Video 2', res: '1920×1080' },
  { src: 'video3.mp4', title: 'Sample Video 3', res: '854×480' }
];
// ===================================================

const video = document.getElementById('video');
const playBtn = document.getElementById('playPause');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const titleEl = document.getElementById('title');
const resolutionEl = document.getElementById('resolution');
const playlistEl = document.getElementById('playlist');
const progressEl = document.getElementById('progress');
const barEl = document.getElementById('bar');
const currentEl = document.getElementById('current');
const durationEl = document.getElementById('duration');
const volumeEl = document.getElementById('volume');
const speedSel = document.getElementById('speed');
const fsBtn = document.getElementById('fs');
const subToggle = document.getElementById('subToggle');
const overlay = document.getElementById('overlay');

let currentIndex = 0;
let isPlaying = false;
let subtitlesEnabled = false;

// Load initial playlist UI
videos.forEach((v, i) => {
  const div = document.createElement('div');
  div.className = 'track';
  div.innerHTML = `<div><strong>${v.title}</strong><div class="small">${v.res}</div></div><div class="small">${getExt(v.src)}</div>`;
  div.addEventListener('click', () => { currentIndex = i; loadVideo(i); play(); });
  playlistEl.appendChild(div);
});

function getExt(src) {
  return (src.split('.').pop() || '').toUpperCase();
}

function loadVideo(i) {
  const v = videos[i];
  video.src = v.src;
  titleEl.textContent = v.title;
  resolutionEl.textContent = v.res || '';
  updateActiveTrack();
}

function updateActiveTrack() {
  Array.from(document.querySelectorAll('.track')).forEach((el, idx) => {
    el.classList.toggle('active', idx === currentIndex);
  });
}

function play() {
  video.play().catch(()=>{});
  isPlaying = true;
  playBtn.textContent = '⏸️';
  showOverlay(false);
}
function pause() {
  video.pause();
  isPlaying = false;
  playBtn.textContent = '▶️';
  showOverlay(true);
}

playBtn.addEventListener('click', () => { isPlaying ? pause() : play(); });
prevBtn.addEventListener('click', () => { currentIndex = (currentIndex - 1 + videos.length) % videos.length; loadVideo(currentIndex); play(); });
nextBtn.addEventListener('click', () => { currentIndex = (currentIndex + 1) % videos.length; loadVideo(currentIndex); play(); });

// Video events
video.addEventListener('timeupdate', () => {
  if (video.duration) {
    const pct = (video.currentTime / video.duration) * 100;
    progressEl.style.width = pct + '%';
    currentEl.textContent = fmtTime(video.currentTime);
  }
});

video.addEventListener('loadedmetadata', () => {
  durationEl.textContent = fmtTime(video.duration);
});

video.addEventListener('ended', () => {
  // autoplay next
  currentIndex = (currentIndex + 1) % videos.length;
  loadVideo(currentIndex);
  play();
});

barEl.addEventListener('click', e => {
  const rect = barEl.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const pct = x / rect.width;
  if (video.duration) video.currentTime = pct * video.duration;
});

// Volume & speed
volumeEl.addEventListener('input', () => { video.volume = volumeEl.value; });
speedSel.addEventListener('change', () => { video.playbackRate = Number(speedSel.value); });

// Fullscreen
fsBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(()=>{});
  } else {
    document.exitFullscreen().catch(()=>{});
  }
});

// Subtitles (basic toggle - requires <track> in video or external VTT)
// This toggles first text track if present.
subToggle.addEventListener('click', () => {
  const tracks = video.textTracks;
  if (!tracks || tracks.length === 0) {
    alert('No subtitles/captions available for this video.');
    return;
  }
  subtitlesEnabled = !subtitlesEnabled;
  for (let i = 0; i < tracks.length; i++) {
    tracks[i].mode = subtitlesEnabled ? 'showing' : 'hidden';
  }
  subToggle.style.opacity = subtitlesEnabled ? '1' : '0.6';
});

// Overlay click toggles play/pause
overlay.addEventListener('click', () => { isPlaying ? pause() : play(); });

// Show clickable overlay briefly when paused
function showOverlay(show=true) {
  overlay.style.opacity = show ? '1' : '0';
  overlay.style.pointerEvents = show ? 'auto' : 'none';
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Space') { e.preventDefault(); isPlaying ? pause() : play(); }
  if (e.code === 'ArrowRight') { video.currentTime = Math.min(video.currentTime + 5, video.duration || 0); }
  if (e.code === 'ArrowLeft') { video.currentTime = Math.max(video.currentTime - 5, 0); }
  if (e.code === 'KeyF') { fsBtn.click(); }
  if (e.code === 'KeyM') { video.muted = !video.muted; }
});

// Utilities
function fmtTime(s) {
  if (!s || isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

// Initialize
loadVideo(currentIndex);
video.volume = volumeEl.value;
video.playbackRate = Number(speedSel.value);
showOverlay(true);
