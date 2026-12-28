/* ==========================================================================
   Kişisel Site 2 — Ana Etkileşim Betiği
   Harici kütüphane kullanmadan modüler Vanilla JS mimarisi
   ========================================================================== */

(() => {
  'use strict';

  const GITHUB_USER = 'alperpkmr';
  const EMAIL = 'pekdemiralper511@gmail.com';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  /* ------------------------------------------------------------------------
     1. AÇILIŞ EKRANI (PRELOADER) VE HERO GİRİŞİ
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const preloader = document.getElementById('preloader');
    const fill = document.getElementById('preloader-fill');
    const count = document.getElementById('preloader-count');

    const finish = () => {
      document.body.classList.add('hero-ready');
      if (preloader) preloader.classList.add('is-done');
    };

    if (!preloader || prefersReducedMotion) {
      finish();
      return;
    }

    const duration = 850;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * 100);

      if (fill) fill.style.width = `${value}%`;
      if (count) count.textContent = String(value).padStart(2, '0');

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setTimeout(finish, 120);
      }
    }

    requestAnimationFrame(step);
    // Güvenlik ağı: herhangi bir gecikmede ekranın takılı kalmasını önler
    setTimeout(finish, 1400);
  }

  /* ------------------------------------------------------------------------
     2. TEMA YÖNETİMİ (KOYU / AYDINLIK)
     ------------------------------------------------------------------------ */
  function setTheme(nextTheme) {
    document.documentElement.setAttribute('data-theme', nextTheme);
    try {
      localStorage.setItem('ap-theme', nextTheme);
    } catch (_) {}

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', nextTheme === 'light' ? '#f8f8fb' : '#0a0a0b');
    }
    return nextTheme;
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    return setTheme(current === 'dark' ? 'light' : 'dark');
  }

  function initTheme() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const next = toggleTheme();
      showToast(next === 'dark' ? 'Koyu tema etkinleştirildi' : 'Aydınlık tema etkinleştirildi');
    });
  }

  /* ------------------------------------------------------------------------
     3. ÜST MENÜ, MOBİL MENÜ VE AKTİF BÖLÜM TAKİBİ
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const navbar = document.getElementById('navbar');
    const progressBar = document.getElementById('scroll-progress');
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    const navLinks = document.querySelectorAll('.nav-link');

    const closeMenu = () => {
      if (!menuToggle || !mobileMenu) return;
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Menüyü aç');
      mobileMenu.classList.remove('is-open');
      mobileMenu.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');
    };

    if (menuToggle && mobileMenu) {
      menuToggle.addEventListener('click', () => {
        const willOpen = !mobileMenu.classList.contains('is-open');
        menuToggle.setAttribute('aria-expanded', String(willOpen));
        menuToggle.setAttribute('aria-label', willOpen ? 'Menüyü kapat' : 'Menüyü aç');
        mobileMenu.classList.toggle('is-open', willOpen);
        mobileMenu.setAttribute('aria-hidden', String(!willOpen));
        document.body.classList.toggle('menu-open', willOpen);
      });

      mobileLinks.forEach((link, idx) => {
        link.style.transitionDelay = `${idx * 0.04}s`;
        link.addEventListener('click', closeMenu);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
          closeMenu();
          menuToggle.focus();
        }
      });
    }

    // Kaydırma ilerleme çubuğu & navbar kenarlığı
    const updateScrollUI = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0;

      if (progressBar) progressBar.style.width = `${pct}%`;
      if (navbar) navbar.classList.toggle('is-scrolled', scrollY > 18);
    };

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();

    // IntersectionObserver ile aktif sekme vurgulama
    const sections = document.querySelectorAll('main section[id]');
    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          });
        },
        { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
      );
      sections.forEach((sec) => observer.observe(sec));
    }
  }

  /* ------------------------------------------------------------------------
     4. HERO PARÇACIK AĞI (CANVAS)
     ------------------------------------------------------------------------ */
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    const hero = document.getElementById('anasayfa');
    if (!canvas || !hero || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let rafId = null;
    let isVisible = true;
    const pointer = { x: -9999, y: -9999, active: false };

    function resize() {
      const rect = hero.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(72, Math.max(28, Math.floor((width * height) / 18000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.6 + 1.1,
      }));
    }

    function draw() {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const dotColor = isLight ? 'rgba(109, 40, 217, 0.55)' : 'rgba(167, 139, 250, 0.65)';
      const maxDist = 135;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        if (pointer.active) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150 && dist > 1) {
            p.x -= (dx / dist) * 0.6;
            p.y -= (dy / dist) * 0.6;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isLight ? 0.2 : 0.28);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = isLight
              ? `rgba(8, 145, 178, ${alpha})`
              : `rgba(34, 211, 238, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(draw);
    }

    function start() {
      if (!rafId && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }, { passive: true });

    hero.addEventListener('mouseleave', () => {
      pointer.active = false;
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) start();
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible) start();
      });
      io.observe(hero);
    }

    start();
  }

  /* ------------------------------------------------------------------------
     5. DAKTİLO ROL ANİMASYONU (TYPEWRITER)
     ------------------------------------------------------------------------ */
  function initTypewriter() {
    const el = document.getElementById('typewriter-text');
    if (!el || prefersReducedMotion) return;

    const roles = [
      'Yazılım Geliştirici',
      'Linux Tutkunu',
      'Açık Kaynak Gönüllüsü',
      'Arayüz Zanaatkârı',
    ];

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = false;

    function tick() {
      const current = roles[roleIndex];

      if (!deleting) {
        charIndex++;
        el.textContent = current.slice(0, charIndex);
        if (charIndex >= current.length) {
          deleting = true;
          setTimeout(tick, 1900);
          return;
        }
        setTimeout(tick, 68);
      } else {
        charIndex--;
        el.textContent = current.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 36);
      }
    }

    setTimeout(() => {
      deleting = true;
      tick();
    }, 2100);
  }

  /* ------------------------------------------------------------------------
     6. KAYDIRMAYLA GÖRÜNME, METİN AYDINLANMASI VE ZAMAN ÇİZELGESİ
     ------------------------------------------------------------------------ */
  function initScrollEffects() {
    // Genel .reveal öğeleri
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const io = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }

    // Hakkımda bölümünde kelimeleri kaydırma ile aydınlatma
    const highlightParagraph = document.getElementById('scroll-highlight');
    let wordSpans = [];
    if (highlightParagraph && !prefersReducedMotion) {
      const words = highlightParagraph.textContent.trim().split(/\s+/);
      highlightParagraph.textContent = '';
      words.forEach((word, i) => {
        const span = document.createElement('span');
        span.className = 'word';
        span.textContent = i < words.length - 1 ? `${word} ` : word;
        highlightParagraph.appendChild(span);
        wordSpans.push(span);
      });
    }

    // Zaman çizelgesi doluluk çubuğu
    const timeline = document.getElementById('timeline');
    const timelineProgress = document.getElementById('timeline-progress');

    function onScroll() {
      const vh = window.innerHeight;

      if (highlightParagraph && wordSpans.length) {
        const rect = highlightParagraph.getBoundingClientRect();
        const start = vh * 0.88;
        const end = vh * 0.28;
        const ratio = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
        const litCount = Math.round(ratio * wordSpans.length);
        wordSpans.forEach((span, idx) => {
          span.classList.toggle('is-lit', idx < litCount);
        });
      }

      if (timeline && timelineProgress) {
        const rect = timeline.getBoundingClientRect();
        const total = rect.height;
        const progress = Math.min(1, Math.max(0, (vh * 0.72 - rect.top) / total));
        timelineProgress.style.height = `${progress * 100}%`;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------------
     7. ÖZEL İMLEÇ, MANYETİK BUTONLAR, 3B TİLT VE SPOTLIGHT KARTLAR
     ------------------------------------------------------------------------ */
  function initPointerEffects() {
    if (prefersReducedMotion || isCoarsePointer) return;

    // Özel imleç (nokta + gecikmeli halka)
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    if (dot && ring) {
      let mx = -100;
      let my = -100;
      let rx = -100;
      let ry = -100;
      let visible = false;

      document.addEventListener('mousemove', (e) => {
        mx = e.clientX;
        my = e.clientY;
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
        if (!visible) {
          visible = true;
          rx = mx;
          ry = my;
          document.body.classList.add('cursor-visible');
        }
      }, { passive: true });

      document.addEventListener('mouseleave', () => {
        visible = false;
        document.body.classList.remove('cursor-visible');
      });

      const interactiveSelector = 'a, button, input, .quick-cmd, .repo-card';
      document.addEventListener('mouseover', (e) => {
        if (e.target.closest(interactiveSelector)) {
          document.body.classList.add('cursor-hover');
        }
      });
      document.addEventListener('mouseout', (e) => {
        if (e.target.closest(interactiveSelector)) {
          document.body.classList.remove('cursor-hover');
        }
      });

      function animateRing() {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        requestAnimationFrame(animateRing);
      }
      requestAnimationFrame(animateRing);
    }

    // Manyetik CTA butonları
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    // Kimlik kartında 3B eğim (tilt)
    const tiltCard = document.getElementById('identity-card');
    if (tiltCard) {
      tiltCard.addEventListener('mousemove', (e) => {
        const rect = tiltCard.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 12;
        const rotX = (0.5 - py) * 12;
        tiltCard.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        tiltCard.style.setProperty('--gx', `${px * 100}%`);
        tiltCard.style.setProperty('--gy', `${py * 100}%`);
      });
      tiltCard.addEventListener('mouseleave', () => {
        tiltCard.style.transform = '';
      });
    }

    // Bento & Öne Çıkan Kartlarda Işık Takibi (Spotlight)
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--y', `${e.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  /* ------------------------------------------------------------------------
     8. CANLI GITHUB PROFİL İSTATİSTİKLERİ VE REPOLARI
     ------------------------------------------------------------------------ */
  const LANG_COLORS = {
    HTML: '#e34c26',
    CSS: '#563d7c',
    JavaScript: '#f1e05a',
    TypeScript: '#3178c6',
    Python: '#3572a5',
    Shell: '#89e051',
    Rust: '#dea584',
    Go: '#00add8',
    C: '#555555',
    'C++': '#f34b7d',
  };

  function animateNumber(el, target) {
    if (!el) return;
    if (prefersReducedMotion || target === 0) {
      el.textContent = String(target);
      return;
    }
    const duration = 900;
    const start = performance.now();
    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(eased * target));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function formatTurkishDate(isoString) {
    try {
      return new Intl.DateTimeFormat('tr-TR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(isoString));
    } catch (_) {
      return '';
    }
  }

  function renderReposFallback(grid) {
    grid.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'repo-fallback';
    const text = document.createElement('span');
    text.textContent = 'GitHub repoları şu an yüklenemedi (API hız sınırı veya bağlantı gecikmesi).';
    const link = document.createElement('a');
    link.href = `https://github.com/${GITHUB_USER}?tab=repositories`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'text-link';
    link.textContent = 'GitHub Profilinde Gör ↗';
    box.append(text, link);
    grid.appendChild(box);
  }

  async function initGitHubData() {
    const reposGrid = document.getElementById('repos-grid');
    const statRepos = document.getElementById('stat-repos');
    const statFollowers = document.getElementById('stat-followers');
    const statFollowing = document.getElementById('stat-following');

    // Profil istatistikleri
    fetch(`https://api.github.com/users/${GITHUB_USER}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('profile'))))
      .then((user) => {
        const strip = document.getElementById('gh-stats-strip');
        const runCount = () => {
          animateNumber(statRepos, user.public_repos ?? 0);
          animateNumber(statFollowers, user.followers ?? 0);
          animateNumber(statFollowing, user.following ?? 0);
        };

        if (strip && 'IntersectionObserver' in window) {
          const io = new IntersectionObserver((entries, obs) => {
            if (entries[0].isIntersecting) {
              runCount();
              obs.disconnect();
            }
          }, { threshold: 0.2 });
          io.observe(strip);
        } else {
          runCount();
        }
      })
      .catch(() => {
        if (statRepos) statRepos.textContent = '—';
        if (statFollowers) statFollowers.textContent = '—';
        if (statFollowing) statFollowing.textContent = '—';
      });

    // Güncel repolar
    if (!reposGrid) return;
    try {
      const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=6`);
      if (!res.ok) throw new Error('repos');
      const repos = await res.json();
      if (!Array.isArray(repos) || repos.length === 0) {
        renderReposFallback(reposGrid);
        return;
      }

      reposGrid.innerHTML = '';
      repos.forEach((repo) => {
        const card = document.createElement('a');
        card.className = 'repo-card';
        card.href = repo.html_url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';

        const top = document.createElement('div');
        top.className = 'repo-card-top';
        const name = document.createElement('strong');
        name.className = 'repo-name';
        name.textContent = repo.name;
        const arrow = document.createElement('span');
        arrow.className = 'repo-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '↗';
        top.append(name, arrow);

        const desc = document.createElement('p');
        desc.className = 'repo-desc';
        desc.textContent = repo.description || 'Bu repo için henüz açıklama eklenmemiş.';

        const meta = document.createElement('div');
        meta.className = 'repo-meta';

        if (repo.language) {
          const lang = document.createElement('span');
          lang.className = 'repo-lang';
          const dot = document.createElement('span');
          dot.className = 'lang-dot';
          dot.style.backgroundColor = LANG_COLORS[repo.language] || '#8b5cf6';
          lang.append(dot, document.createTextNode(repo.language));
          meta.appendChild(lang);
        }

        const stars = document.createElement('span');
        stars.textContent = `★ ${repo.stargazers_count ?? 0}`;
        meta.appendChild(stars);

        if (repo.updated_at) {
          const updated = document.createElement('span');
          updated.textContent = formatTurkishDate(repo.updated_at);
          meta.appendChild(updated);
        }

        card.append(top, desc, meta);
        reposGrid.appendChild(card);
      });
    } catch (_) {
      renderReposFallback(reposGrid);
    }
  }

  /* ------------------------------------------------------------------------
     9. ETKİLEŞİMLİ TERMİNAL
     ------------------------------------------------------------------------ */
  function initTerminal() {
    const body = document.getElementById('terminal-body');
    const output = document.getElementById('terminal-output');
    const form = document.getElementById('terminal-form');
    const input = document.getElementById('terminal-input');
    const clearBtn = document.getElementById('terminal-clear-btn');
    const quickButtons = document.querySelectorAll('.quick-cmd');

    if (!body || !output || !form || !input) return;

    const history = [];
    let historyIndex = -1;

    const commandNames = [
      'help',
      'hakkimda',
      'yetenekler',
      'projeler',
      'iletisim',
      'github',
      'tema',
      'tarih',
      'neofetch',
      'sudo',
      'clear',
    ];

    function scrollToBottom() {
      body.scrollTop = body.scrollHeight;
    }

    function appendLine(text, className = '') {
      const div = document.createElement('div');
      div.className = `term-line ${className}`.trim();
      div.textContent = text;
      output.appendChild(div);
      scrollToBottom();
      return div;
    }

    function appendHTML(html) {
      const div = document.createElement('div');
      div.className = 'term-line';
      div.innerHTML = html;
      output.appendChild(div);
      scrollToBottom();
    }

    function printWelcome() {
      appendHTML(
        '<span class="term-accent">AlperOS 2.0 LTS</span> <span class="term-muted">(GNU/Linux x86_64)</span>\n' +
        '<span class="term-muted">Hoş geldin! Komut listesini görmek için</span> <span class="term-violet">help</span> <span class="term-muted">veya sistem kartı için</span> <span class="term-violet">neofetch</span> <span class="term-muted">yazabilirsin.</span>'
      );
    }

    function runCommand(raw) {
      const trimmed = raw.trim();
      if (!trimmed) return;

      history.push(trimmed);
      historyIndex = history.length;

      // Girilen komutu ekrana yansıt (XSS güvenli)
      const echo = document.createElement('div');
      echo.className = 'term-line term-cmd-echo';
      const promptSpan = document.createElement('span');
      promptSpan.innerHTML = '<span class="prompt-user">alper@ubuntu</span><span class="prompt-sep">:</span><span class="prompt-path">~</span><span class="prompt-dollar">$</span> ';
      echo.append(promptSpan, document.createTextNode(trimmed));
      output.appendChild(echo);

      const parts = trimmed.split(/\s+/);
      const cmd = parts[0].toLowerCase();

      switch (cmd) {
        case 'help':
          appendHTML(
            '<span class="term-accent">Kullanılabilir Komutlar:</span>\n' +
            '  <span class="term-violet">hakkimda</span>    Kısa tanıtım ve çalışma yaklaşımı\n' +
            '  <span class="term-violet">yetenekler</span>  Odaklandığım teknolojiler ve araçlar\n' +
            '  <span class="term-violet">projeler</span>    Öne çıkan web projeleri\n' +
            '  <span class="term-violet">iletisim</span>    E-posta ve GitHub bilgileri\n' +
            '  <span class="term-violet">github</span>      GitHub profilini yeni sekmede aç\n' +
            '  <span class="term-violet">tema</span>        Koyu / aydınlık temayı değiştir\n' +
            '  <span class="term-violet">tarih</span>       İstanbul yerel tarih ve saati\n' +
            '  <span class="term-violet">neofetch</span>    ASCII sanatlı profil özeti\n' +
            '  <span class="term-violet">clear</span>       Terminal ekranını temizle'
          );
          break;

        case 'hakkimda':
          appendLine(
            'Alper Pekdemir — Yazılım Geliştirici.\n' +
            'Linux sistemleri, terminal iş akışları, modern HTML/CSS/JS arayüzleri ve açık kaynak dünyası üzerine çalışıyorum.'
          );
          break;

        case 'yetenekler':
          appendHTML(
            '<span class="term-accent">Web:</span>      HTML5, CSS3, Vanilla JavaScript, Responsive, SVG, Canvas\n' +
            '<span class="term-accent">Sistem:</span>   Ubuntu Linux, Bash, CLI Araçları, SSH\n' +
            '<span class="term-accent">Sürüm:</span>    Git, GitHub, GitHub Pages\n' +
            '<span class="term-accent">Diğer:</span>    Python, Node.js, Chrome DevTools'
          );
          break;

        case 'projeler':
          appendHTML(
            '1. <span class="term-violet">Kişisel Site v2</span> — Saf HTML/CSS/JS, Canvas, Bento Grid, Terminal\n' +
            '   → <a class="term-link" href="https://github.com/alperpkmr/kisisel-site-2" target="_blank" rel="noopener noreferrer">github.com/alperpkmr/kisisel-site-2</a>\n' +
            '2. <span class="term-violet">Kişisel Site v1</span> — Minimalist siyah-beyaz ilk sürüm\n' +
            '   → <a class="term-link" href="https://alperpkmr.github.io/kisisel-site/" target="_blank" rel="noopener noreferrer">alperpkmr.github.io/kisisel-site</a>'
          );
          break;

        case 'iletisim':
          appendHTML(
            '<span class="term-accent">E-posta:</span> <a class="term-link" href="mailto:' + EMAIL + '">' + EMAIL + '</a>\n' +
            '<span class="term-accent">GitHub:</span>  <a class="term-link" href="https://github.com/' + GITHUB_USER + '" target="_blank" rel="noopener noreferrer">https://github.com/' + GITHUB_USER + '</a>'
          );
          break;

        case 'github':
          appendHTML(
            '<span class="term-success">GitHub profili açılıyor:</span> <a class="term-link" href="https://github.com/' + GITHUB_USER + '" target="_blank" rel="noopener noreferrer">https://github.com/' + GITHUB_USER + '</a>'
          );
          window.open(`https://github.com/${GITHUB_USER}`, '_blank', 'noopener,noreferrer');
          break;

        case 'tema': {
          const next = toggleTheme();
          appendLine(
            `Tema değiştirildi → ${next === 'dark' ? 'Koyu (Dark)' : 'Aydınlık (Light)'}`,
            'term-success'
          );
          break;
        }

        case 'tarih': {
          const nowStr = new Intl.DateTimeFormat('tr-TR', {
            timeZone: 'Europe/Istanbul',
            dateStyle: 'full',
            timeStyle: 'medium',
          }).format(new Date());
          appendLine(`İstanbul: ${nowStr}`, 'term-accent');
          break;
        }

        case 'neofetch': {
          const themeNow = document.documentElement.getAttribute('data-theme') || 'dark';
          const ascii = [
            '    ___    ____  ',
            '   /   |  / __ \\ ',
            '  / /| | / /_/ / ',
            ' / ___ |/ ____/  ',
            '/_/  |_/_/       ',
          ].join('\n');

          appendHTML(
            '<div class="term-neofetch">' +
              `<pre class="term-ascii">${ascii}</pre>` +
              '<div class="term-specs">' +
                '<div><span class="term-violet">alper</span>@<span class="term-accent">ubuntu</span></div>' +
                '<div class="term-muted">────────────────────────</div>' +
                '<div><span class="term-accent">OS:</span> Ubuntu Linux</div>' +
                '<div><span class="term-accent">Shell:</span> bash / interactive-web</div>' +
                '<div><span class="term-accent">Stack:</span> HTML5 · CSS3 · Vanilla JS</div>' +
                `<div><span class="term-accent">Tema:</span> ${themeNow === 'dark' ? 'Koyu' : 'Aydınlık'}</div>` +
                '<div><span class="term-accent">GitHub:</span> @alperpkmr</div>' +
              '</div>' +
            '</div>'
          );
          break;
        }

        case 'sudo':
          appendLine(
            '[sudo] alper için parola: ********\n' +
            'Üzgünüm, root yetkisi yalnızca kahve karşılığında veriliyor. Güzel denemeydi!',
            'term-error'
          );
          break;

        case 'clear':
          output.innerHTML = '';
          break;

        default: {
          const err = document.createElement('div');
          err.className = 'term-line term-error';
          err.textContent = `Komut bulunamadı: "${cmd}". Yardım için 'help' yazın.`;
          output.appendChild(err);
          scrollToBottom();
        }
      }
    }

    printWelcome();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value;
      input.value = '';
      runCommand(val);
    });

    // Komut geçmişi (↑ / ↓) ve Tab tamamlama
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (history.length && historyIndex > 0) {
          historyIndex--;
          input.value = history[historyIndex];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIndex < history.length - 1) {
          historyIndex++;
          input.value = history[historyIndex];
        } else {
          historyIndex = history.length;
          input.value = '';
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const val = input.value.trim().toLowerCase();
        if (!val) return;
        const matches = commandNames.filter((c) => c.startsWith(val));
        if (matches.length === 1) {
          input.value = matches[0];
        } else if (matches.length > 1) {
          appendLine(`Öneriler: ${matches.join('  ')}`, 'term-muted');
        }
      }
    });

    // Terminal gövdesine tıklayınca girişe odaklan
    body.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      if (window.getSelection && window.getSelection().toString()) return;
      input.focus();
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        output.innerHTML = '';
        input.focus();
      });
    }

    quickButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-cmd');
        if (cmd) runCommand(cmd);
        input.focus();
      });
    });

    // Klavye kısayolu: '?' tuşu ile terminale odaklan
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === '?') {
        e.preventDefault();
        const section = document.getElementById('terminal');
        if (section) section.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        setTimeout(() => input.focus(), 350);
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. E-POSTA KOPYALAMA, TOAST VE İSTANBUL CANLI SAATİ
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  function initContactAndClock() {
    const copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const email = copyBtn.getAttribute('data-email') || EMAIL;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const tmp = document.createElement('textarea');
            tmp.value = email;
            tmp.style.position = 'fixed';
            tmp.style.opacity = '0';
            document.body.appendChild(tmp);
            tmp.select();
            document.execCommand('copy');
            tmp.remove();
          }
          showToast('E-posta adresi panoya kopyalandı!');
        } catch (_) {
          showToast(`E-posta: ${email}`);
        }
      });
    }

    const clockEl = document.getElementById('istanbul-time');
    if (clockEl) {
      const formatter = new Intl.DateTimeFormat('tr-TR', {
        timeZone: 'Europe/Istanbul',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      const updateClock = () => {
        clockEl.textContent = formatter.format(new Date());
      };
      updateClock();
      setInterval(updateClock, 1000);
    }
  }

  /* ------------------------------------------------------------------------
     BAŞLATICI
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initTheme();
    initNavigation();
    initHeroCanvas();
    initTypewriter();
    initScrollEffects();
    initPointerEffects();
    initGitHubData();
    initTerminal();
    initContactAndClock();
  });
})();
