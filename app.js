// Futuristic HUD App Logic
document.addEventListener('DOMContentLoaded', () => {
  
  // Initialize Lucide Icons
  lucide.createIcons();

  // 1. Boot Loader Simulation
  const loader = document.getElementById('boot-loader');
  const progressFill = document.querySelector('.boot-progress-fill');
  const progressPercent = document.querySelector('.boot-percent');
  const mainContent = document.body;

  let progress = 0;
  const bootInterval = setInterval(() => {
    // Random increment speeds for realistic booting look
    progress += Math.floor(Math.random() * 8) + 2;
    if (progress >= 100) {
      progress = 100;
      clearInterval(bootInterval);
      
      // Trigger Boot Completion Animations
      setTimeout(() => {
        loader.style.opacity = '0';
        loader.style.visibility = 'hidden';
        triggerIntroAnimations();
      }, 500);
    }
    progressFill.style.width = progress + '%';
    progressPercent.innerText = progress + '%';
  }, 60);

  function triggerIntroAnimations() {
    // Slide navbar from top
    gsap.to('header', {
      y: 0,
      opacity: 1,
      duration: 1,
      ease: 'power3.out'
    });

    // Fade in HUD status readouts
    gsap.from('.hud-status-item', {
      opacity: 0,
      y: -10,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power2.out',
      delay: 0.3
    });

    // Fade in Hero content
    gsap.fromTo('.hero-content > *', 
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1.2, stagger: 0.2, ease: 'power3.out', delay: 0.5 }
    );

    // Fade in canvas
    gsap.to('.canvas-container-3d', {
      opacity: 1,
      duration: 1.5,
      delay: 0.8
    });
  }

  // 2. Local Time Auto Update
  const timeDisplay = document.getElementById('local-time-display');
  if (timeDisplay) {
    setInterval(() => {
      const now = new Date();
      timeDisplay.innerText = now.toLocaleTimeString();
    }, 1000);
  }

  // 3. Navigation Scroll Background Toggle
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
      header.style.background = 'rgba(2, 2, 2, 0.85)';
      header.style.backdropFilter = 'blur(16px)';
      header.style.borderBottom = '1px solid rgba(255, 255, 255, 0.08)';
    } else {
      header.classList.remove('scrolled');
      header.style.background = 'transparent';
      header.style.backdropFilter = 'none';
      header.style.borderBottom = 'none';
    }
    
    // Update active nav link underline position
    updateActiveNavLink();
  });

  // Mobile menu trigger
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
  });

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });

  // Highlight Active Link on Scroll
  const sections = document.querySelectorAll('section');
  const navItems = document.querySelectorAll('.nav-links a');

  function updateActiveNavLink() {
    let scrollPos = window.scrollY + 120;
    sections.forEach(section => {
      if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
        navItems.forEach(item => {
          if (item.getAttribute('href') === '#' + section.id) {
            item.style.color = '#ffffff';
            item.style.opacity = '1';
          } else {
            item.style.color = '';
            item.style.opacity = '';
          }
        });
      }
    });
  }

  // 4. Custom Active Cursor Glow (Desktop Only)
  const cursorDot = document.querySelector('.custom-cursor');
  const cursorFollower = document.querySelector('.custom-cursor-follower');

  if (window.innerWidth > 1024) {
    document.addEventListener('mousemove', (e) => {
      cursorDot.style.left = e.clientX + 'px';
      cursorDot.style.top = e.clientY + 'px';
      
      gsap.to(cursorFollower, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.2,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    });

    // Custom hover triggers
    const hoverElements = document.querySelectorAll('a, button, input, textarea, .tab-btn, .hud-panel, .tech-dock-item');
    hoverElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorFollower.classList.add('hovering');
        gsap.to(cursorFollower, {
          scale: 1.5,
          borderColor: '#22d3ee',
          backgroundColor: 'rgba(34, 211, 238, 0.05)',
          duration: 0.2
        });
      });
      el.addEventListener('mouseleave', () => {
        cursorFollower.classList.remove('hovering');
        gsap.to(cursorFollower, {
          scale: 1,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.03)',
          duration: 0.2
        });
      });
    });
  } else {
    if (cursorDot) cursorDot.style.display = 'none';
    if (cursorFollower) cursorFollower.style.display = 'none';
  }

  // 5. 3D Holographic Canvas Particle Mesh (Simulating 240-frame sequence)
  const canvas = document.getElementById('holo-canvas');
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  let nodes = [];
  const nodeCount = 120;
  let scrollProgress = 0;
  
  // Calculate scroll percent dynamically
  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = window.scrollY / (docHeight || 1);
  });

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Dual-mode Image Sequence Detection
  const testImg = new Image();
  testImg.src = 'images/frame-029.jpg';
  
  testImg.onload = () => {
    console.log("[HUD] Frame sequence assets detected. Initializing Image Sequence mode starting from frame 29.");
    initImageSequence();
  };
  
  testImg.onerror = () => {
    console.log("[HUD] No frame sequence folder found. Initializing Holographic Mesh fallback.");
    initHologramSphere();
  };

  // --- MODE A: Cinematic Image Sequence Scroll ---
  function initImageSequence() {
    const startFrame = 29;
    const frameCount = 240;
    const totalFramesToLoad = frameCount - startFrame + 1;
    const images = [];
    let loadedCount = 0;

    // Preload all frames starting from frame 29
    for (let i = startFrame; i <= frameCount; i++) {
      const img = new Image();
      const numStr = String(i).padStart(3, '0');
      img.src = `images/frame-${numStr}.jpg`;
      img.onload = () => {
        loadedCount++;
        // Update boot progress if loader is still active
        const progressEl = document.querySelector('.boot-progress-fill');
        const percentEl = document.querySelector('.boot-percent');
        if (progressEl && percentEl && progress < 90) {
          const loadPct = Math.floor((loadedCount / totalFramesToLoad) * 100);
          // Let the asset load sync with progress loader
          progress = Math.max(progress, loadPct);
        }
      };
      images.push(img);
    }

    function renderSequence() {
      ctx.clearRect(0, 0, width, height);

      // Determine current frame index based on scroll position within loaded range
      const frameIndex = Math.min(images.length - 1, Math.floor(scrollProgress * images.length));
      const activeImg = images[frameIndex];

      if (activeImg && activeImg.complete && activeImg.width > 0) {
        // Draw image using cover algorithm to maintain aspect ratio and fill viewport
        drawCoverImage(ctx, activeImg, 0, 0, width, height);
      }

      requestAnimationFrame(renderSequence);
    }

    renderSequence();
  }

  // Cover image algorithm (mimicking object-fit: cover on canvas)
  function drawCoverImage(context, img, x, y, w, h) {
    const imgRatio = img.width / img.height;
    const screenRatio = w / h;
    let sx, sy, sWidth, sHeight;

    if (imgRatio > screenRatio) {
      sHeight = img.height;
      sWidth = img.height * screenRatio;
      sx = (img.width - sWidth) / 2;
      sy = 0;
    } else {
      sWidth = img.width;
      sHeight = img.width / screenRatio;
      sx = 0;
      sy = 0; // Show the upper/top part of the image, crop from bottom up
    }

    context.drawImage(img, sx, sy, sWidth, sHeight, x, y, w, h);
    
    // Apply soft vignette overlay to image sequence
    const grad = context.createRadialGradient(w/2, h/2, Math.min(w, h)*0.2, w/2, h/2, Math.max(w, h)*0.7);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, 'rgba(2, 2, 2, 0.6)');
    context.fillStyle = grad;
    context.fillRect(0, 0, w, h);
  }

  // --- MODE B: 3D Holographic Particle Sphere (Code Fallback) ---
  function initHologramSphere() {
    // Create Hologram structure points (sphere coordinates)
    for (let i = 0; i < nodeCount; i++) {
      const theta = Math.acos(1 - 2 * i / nodeCount);
      const phi = Math.PI * (1 + Math.sqrt(5)) * i;
      
      nodes.push({
        x: Math.sin(theta) * Math.cos(phi),
        y: Math.sin(theta) * Math.sin(phi),
        z: Math.cos(theta),
        baseRadius: 180
      });
    }

    let angleX = 0.005;
    let angleY = 0.005;

    function renderHologram() {
      ctx.clearRect(0, 0, width, height);

      const scaleFactor = 1 + (scrollProgress * 1.5);
      const currentRadius = 180 * scaleFactor;
      
      angleX = 0.002 + (scrollProgress * 0.015);
      angleY = 0.003 + (scrollProgress * 0.015);

      nodes.forEach(node => {
        let y1 = node.y * Math.cos(angleX) - node.z * Math.sin(angleX);
        let z1 = node.z * Math.cos(angleX) + node.y * Math.sin(angleX);
        let x2 = node.x * Math.cos(angleY) - z1 * Math.sin(angleY);
        let z2 = z1 * Math.cos(angleY) + node.x * Math.sin(angleY);
        
        node.x = x2;
        node.y = y1;
        node.z = z2;

        const focalLength = 400;
        const perspectiveScale = focalLength / Math.max(50, focalLength + (node.z * currentRadius));
        
        node.screenX = (width / 2) + (node.x * currentRadius * perspectiveScale);
        node.screenY = (height / 2) + (node.y * currentRadius * perspectiveScale) + (scrollProgress * -200);
        node.pScale = perspectiveScale;
      });

      // Lines wireframe
      ctx.strokeStyle = `rgba(34, 211, 238, ${0.12 - (scrollProgress * 0.05)})`;
      ctx.lineWidth = 0.5;

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          let dx = nodes[i].x - nodes[j].x;
          let dy = nodes[i].y - nodes[j].y;
          let dz = nodes[i].z - nodes[j].z;
          let distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (distance < 0.5) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].screenX, nodes[i].screenY);
            ctx.lineTo(nodes[j].screenX, nodes[j].screenY);
            ctx.stroke();
          }
        }
      }

      // Nodes glowing dots
      nodes.forEach(node => {
        const alpha = Math.max(0.1, node.pScale * 0.4);
        ctx.fillStyle = `rgba(34, 211, 238, ${alpha})`;
        ctx.beginPath();
        ctx.arc(node.screenX, node.screenY, node.pScale * 2, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(renderHologram);
    }

    renderHologram();
  }

  // 6. About Tabs Toggle
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });

  // 7. Technology Dock Magnetic Interaction
  const techItems = document.querySelectorAll('.tech-dock-item');
  techItems.forEach(item => {
    item.addEventListener('mousemove', (e) => {
      const rect = item.getBoundingClientRect();
      const x = e.clientX - rect.left - (rect.width / 2);
      const y = e.clientY - rect.top - (rect.height / 2);
      
      gsap.to(item, {
        x: x * 0.35,
        y: y * 0.35,
        duration: 0.2,
        ease: 'power1.out'
      });
    });

    item.addEventListener('mouseleave', () => {
      gsap.to(item, {
        x: 0,
        y: 0,
        duration: 0.4,
        ease: 'elastic.out(1, 0.3)'
      });
    });
  });

  // 8. Contact Form - Futuristic Terminal Feedback Transmission
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      
      submitBtn.innerHTML = `TRANSMITTING... <span class="pulse-indicator ml-2"></span>`;
      submitBtn.disabled = true;

      // Extract Form Data
      const formData = new FormData(contactForm);

      // Submit to Web3Forms API
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      })
      .then(response => response.json())
      .then(data => {
        const toast = document.createElement('div');
        toast.className = 'transmission-toast';
        
        if (data.success) {
          toast.innerHTML = `
            <div class="flex items-center gap-3">
              <i data-lucide="shield-check" class="w-5 h-5 text-cyan-400"></i>
              <div>
                <h5 class="text-white font-bold text-sm tracking-wider uppercase">TRANSMISSION COMPLETE 🚀</h5>
                <p class="text-slate-400 text-xs mt-0.5 font-hud">System code: 200 OK. Connection established with The Spy.</p>
              </div>
            </div>
          `;
          contactForm.reset();
        } else {
          // If the access key is missing or invalid, show a guide message
          toast.innerHTML = `
            <div class="flex items-center gap-3">
              <i data-lucide="shield-alert" class="w-5 h-5 text-red-400"></i>
              <div>
                <h5 class="text-white font-bold text-sm tracking-wider uppercase">GATEWAY ERROR ⚠️</h5>
                <p class="text-slate-400 text-xs mt-0.5 font-hud">Code 401. Please insert your active Web3Forms Access Key.</p>
              </div>
            </div>
          `;
        }
        
        document.body.appendChild(toast);
        lucide.createIcons(); // Hydrate icon in toast

        // Auto remove toast
        setTimeout(() => {
          gsap.to(toast, {
            y: 50,
            opacity: 0,
            duration: 0.4,
            onComplete: () => toast.remove()
          });
        }, 6000);
      })
      .catch(error => {
        const toast = document.createElement('div');
        toast.className = 'transmission-toast';
        toast.innerHTML = `
          <div class="flex items-center gap-3">
            <i data-lucide="wifi-off" class="w-5 h-5 text-red-500"></i>
            <div>
              <h5 class="text-white font-bold text-sm tracking-wider uppercase">OFFLINE ERROR 📡</h5>
              <p class="text-slate-400 text-xs mt-0.5 font-hud">Network connection failure. Comms link failed to resolve host.</p>
            </div>
          </div>
        `;
        document.body.appendChild(toast);
        lucide.createIcons();

        setTimeout(() => {
          gsap.to(toast, {
            y: 50,
            opacity: 0,
            duration: 0.4,
            onComplete: () => toast.remove()
          });
        }, 6000);
      })
      .finally(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
      });
    });
  }

  // 9. GSAP Timeline & ScrollTrigger Core Animations
  gsap.registerPlugin(ScrollTrigger);

  // Stagger entry for Skill lists
  gsap.from('.skill-progress-fill', {
    scrollTrigger: {
      trigger: '#skills',
      start: 'top 75%'
    },
    width: '0%',
    duration: 1.5,
    stagger: 0.08,
    ease: 'power3.out',
    onStart: function() {
      document.querySelectorAll('.skill-progress-fill').forEach(fill => {
        fill.style.width = fill.dataset.percent + '%';
      });
    }
  });

  // Stagger entry for Services Cards
  gsap.from('.services-grid > *', {
    scrollTrigger: {
      trigger: '.services-grid',
      start: 'top 80%'
    },
    opacity: 0,
    y: 40,
    duration: 0.8,
    stagger: 0.15,
    ease: 'power3.out'
  });

  // Increment numeric statistics
  const statsNumbers = document.querySelectorAll('.stat-number');
  statsNumbers.forEach(stat => {
    const target = parseInt(stat.dataset.target, 10);
    const suffix = stat.innerText.replace(/[0-9]/g, '');
    
    gsap.from(stat, {
      scrollTrigger: {
        trigger: '.about-stats',
        start: 'top 90%'
      },
      innerText: 0,
      duration: 2,
      snap: { innerText: 1 },
      ease: 'power2.out',
      onUpdate: function() {
        stat.innerText = Math.ceil(this.targets()[0].innerText) + suffix;
      }
    });
  });

  // Timeline entries
  const timelineItems = document.querySelectorAll('.timeline-item');
  timelineItems.forEach(item => {
    gsap.from(item.querySelector('.timeline-content'), {
      scrollTrigger: {
        trigger: item,
        start: 'top 85%'
      },
      opacity: 0,
      x: 30,
      duration: 0.8,
      ease: 'power2.out'
    });
  });

  // Dark/Light Theme Toggle
  const themeToggle = document.getElementById('theme-toggle-btn');
  const sunIcon = document.getElementById('sun-icon');
  const moonIcon = document.getElementById('moon-icon');

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    
    if (document.body.classList.contains('light-theme')) {
      sunIcon.classList.add('hidden');
      moonIcon.classList.remove('hidden');
      
      // Update hologram color to blue on light mode
      nodes.forEach(node => {
        node.color = 'rgba(59, 130, 246, 0.4)';
      });
    } else {
      sunIcon.classList.remove('hidden');
      moonIcon.classList.add('hidden');
      
      nodes.forEach(node => {
        node.color = 'rgba(34, 211, 238, 0.3)';
      });
    }
  });

});
