// === Music persistence across pages ===
(function(){
  var audio = document.getElementById('bgmAudio');
  var player = document.getElementById('vinylPlayer');
  var isNewAudio = false;
  var isNewPlayer = false;

  // Determine audio path based on current page location
  var isSubPage = window.location.pathname.includes('/characters/');
  var audioSrc = isSubPage ? '../首页/音乐/【轻音少女】全网最清晰！- 《轻飘飘时间》全分轨（多P、含唯和梓喵的独立吉他音轨）_哔哩哔哩_音轨1.mp3' : '首页/音乐/【轻音少女】全网最清晰！- 《轻飘飘时间》全分轨（多P、含唯和梓喵的独立吉他音轨）_哔哩哔哩_音轨1.mp3';

  // Create audio if it doesn't exist (sub pages)
  if (!audio) {
    audio = document.createElement('audio');
    audio.id = 'bgmAudio';
    audio.src = audioSrc;
    audio.preload = 'auto';
    audio.loop = true;
    audio.volume = 0.6;
    document.body.appendChild(audio);
    isNewAudio = true;
  }

  // Create vinyl player if it doesn't exist (sub pages)
  if (!player) {
    player = document.createElement('div');
    player.id = 'vinylPlayer';
    player.className = 'vinyl-player';
    player.title = '点击播放/暂停';
    player.innerHTML = '<div class="vinyl-disc"><div class="vinyl-label"><span class="vinyl-label-text">ふわふわ時間</span><span class="vinyl-label-sub">放課後ティータイム</span></div></div><div class="vinyl-info"><span class="vinyl-title">轻飘飘时间</span><span class="vinyl-band">放学后TEA TIME</span></div>';
    document.body.appendChild(player);
    isNewPlayer = true;
  }

  // Save state before leaving (once per page)
  function saveState() {
    sessionStorage.setItem('bgmState', JSON.stringify({
      playing: !audio.paused,
      currentTime: audio.currentTime,
      volume: audio.volume
    }));
  }
  if (!window._bgmSaveBound) {
    window._bgmSaveBound = true;
    window.addEventListener('beforeunload', saveState);
    window.addEventListener('pagehide', saveState);
  }

  // Click to toggle (once per page)
  if (!player._clickBound) {
    player._clickBound = true;
    player.addEventListener('click', function(){
      if (audio.paused) {
        audio.play();
        player.classList.add('playing');
      } else {
        audio.pause();
        player.classList.remove('playing');
      }
    });
  }

  // Restore or autoplay (only for pages where we created the audio)
  if (isNewAudio) {
    var saved = sessionStorage.getItem('bgmState');
    if (saved) {
      saved = JSON.parse(saved);
      audio.currentTime = saved.currentTime || 0;
      audio.volume = saved.volume || 0.6;
      if (saved.playing) {
        audio.play().then(function(){ player.classList.add('playing'); }).catch(function(){});
      }
    } else {
      audio.play().then(function(){ player.classList.add('playing'); }).catch(function(){});
    }
  }
})();

// Nav scroll effect
var nav = document.querySelector('.nav');
if (nav) {
  var ticking = false;
  window.addEventListener('scroll', function() {
    if (!ticking) {
      requestAnimationFrame(function() {
        nav.classList.toggle('scrolled', window.scrollY > 20);
        ticking = false;
      });
      ticking = true;
    }
  });
}

// Highlight active nav link
var currentPath = window.location.pathname;
document.querySelectorAll('.nav-links a').forEach(function(link) {
  if (link.getAttribute('href') === currentPath.split('/').pop() ||
      (currentPath.endsWith('/') && link.getAttribute('href') === 'index.html')) {
    link.classList.add('active');
  }
});

// Scroll-triggered animations
var observerOptions = { threshold: 0.15, rootMargin: '0px 0px -40px 0px' };
var observer = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add('animate-in');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.char-card, .creator-card, .bio-card, .gallery-item').forEach(function(el) {
  observer.observe(el);
});

// Lightbox for gallery
function initLightbox() {
  var galleryItems = document.querySelectorAll('.gallery-item img');
  if (!galleryItems.length) return;

  var currentIndex = 0;
  var images = Array.from(galleryItems).map(function(img) { return img.src; });

  var lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.innerHTML = '<button class="lightbox-close" aria-label="Close">&#10005;</button><button class="lightbox-prev" aria-label="Previous">&#8249;</button><button class="lightbox-next" aria-label="Next">&#8250;</button><img src="" alt="">';
  document.body.appendChild(lightbox);

  var lightboxImg = lightbox.querySelector('img');
  var closeBtn = lightbox.querySelector('.lightbox-close');
  var prevBtn = lightbox.querySelector('.lightbox-prev');
  var nextBtn = lightbox.querySelector('.lightbox-next');

  function open(index) {
    currentIndex = index;
    lightboxImg.src = images[currentIndex];
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function prevImg() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    lightboxImg.src = images[currentIndex];
  }

  function nextImg() {
    currentIndex = (currentIndex + 1) % images.length;
    lightboxImg.src = images[currentIndex];
  }

  galleryItems.forEach(function(img, i) {
    img.parentElement.addEventListener('click', function() { open(i); });
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', prevImg);
  nextBtn.addEventListener('click', nextImg);

  lightbox.addEventListener('click', function(e) {
    if (e.target === lightbox) close();
  });

  document.addEventListener('keydown', function(e) {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') prevImg();
    if (e.key === 'ArrowRight') nextImg();
  });

  var touchStartX = 0;
  lightbox.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].screenX;
  });
  lightbox.addEventListener('touchend', function(e) {
    var diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? nextImg() : prevImg();
    }
  });
}

// Smooth image loading
document.querySelectorAll('img').forEach(function(img) {
  img.addEventListener('load', function() {
    img.style.opacity = '1';
  });
  if (!img.complete) {
    img.style.opacity = '0';
    img.style.transition = 'opacity 0.4s ease';
  }
});

// Init
document.addEventListener('DOMContentLoaded', function() {
  initLightbox();
});
