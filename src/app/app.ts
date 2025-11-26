import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router'; // أضف هذا الاستيراد

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
  standalone: true,
  imports: [CommonModule]
})
export class App implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('loadingVideo', { static: false }) loadingVideoRef!: ElementRef<HTMLVideoElement>;

  // Loading state
  isLoading = signal(true);
  hasInitialLoadingCompleted = false;
  videoHasStarted = false;

  // Menu state
  isMenuOpen = signal(false);

  // Carousel state
  currentSlide = signal(0);
  isCarouselPaused = signal(false);
  carouselInterval: any = null;

  // Hero interactive motion state
  isHeroHover = signal(false);
  mouseRelX = signal(0);
  mouseRelY = signal(0);

  // Navbar state for white sections
  isNavbarOnWhiteSection = signal(false);

  // Back to top button state
  showBackToTop = signal(false);

  // إزالة حالة المودال
  // showPrivacyModal = signal(false);

  // Carousel data
  carouselSlides = [
    {
      title: 'أساسيات طب الأسنان السريري',
      description: 'تعرّف على مبادئ التعقيم، والتخدير الموضعي، وخيارات التعويضات ومعالجة تسوّس الأسنان بخطط علاجية آمنة.',
      image: '/assets/images/1.jpg'
    },
    {
      title: 'الإنعاش القلبي الرئوي والإسعافات الأولية',
      description: 'تدريب عملي على CPR واستخدام قناع الإنعاش والتعامل مع حالات الطوارئ داخل العيادات التعليمية والصحية.',
      image: '/assets/images/2.jpg'
    },
    {
      title: 'زراعة الأسنان والتصوير ثلاثي الأبعاد',
      description: 'خطط الزرع اعتماداً على الصور الشعاعية ثلاثية الأبعاد وتقييم العظم لتحديد موضع الغرسة بدقة.',
      image: '/assets/images/3.jpg'
    }
  ];

  // أضف الـ Router في constructor
  constructor(private router: Router) {}

  ngOnInit() {
    // Start loading sequence only if not completed before
    if (!this.hasInitialLoadingCompleted) {
      this.startInitialLoading();
    } else {
      this.isLoading.set(false);
    }

    // Start carousel
    this.startCarousel();

    // Setup smooth scrolling for navigation links
    this.setupSmoothScrolling();
  }

  ngAfterViewInit() {
    // Additional setup after view initialization
    console.log('View initialized');

    // Setup smooth scrolling after view is fully initialized
    setTimeout(() => {
      this.setupSmoothScrolling();
      this.setupNavbarScrollEffect();
    }, 100);
  }

  // Add scroll event listener to update navbar style
  private setupNavbarScrollEffect(): void {
    if (typeof window === 'undefined') return;
    
    const navbar = document.querySelector('.navbar') as HTMLElement;
    const whiteSections = document.querySelectorAll('.white-section');
    
    if (!navbar) return;

    const handleScroll = () => {
      // Check if any white section is in view
      let isWhiteSectionInView = false;
      const scrollPosition = window.scrollY + 100; // Add offset for better UX

      whiteSections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const sectionTop = rect.top + window.scrollY;
        const sectionBottom = sectionTop + rect.height;

        if (scrollPosition >= sectionTop && scrollPosition <= sectionBottom) {
          isWhiteSectionInView = true;
        }
      });

      // Toggle on-white-section class based on scroll position
      if (isWhiteSectionInView) {
        navbar.classList.add('on-white-section');
        this.isNavbarOnWhiteSection.set(true);
      } else {
        navbar.classList.remove('on-white-section');
        this.isNavbarOnWhiteSection.set(false);
      }

      // Show/hide back to top button
      if (window.scrollY > 300) {
        this.showBackToTop.set(true);
      } else {
        this.showBackToTop.set(false);
      }
    };

    // Initial check
    handleScroll();

    // Add scroll event listener
    window.addEventListener('scroll', handleScroll);

    // Store the cleanup function as a class property
    this.cleanupNavbarScroll = () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }

  ngOnDestroy() {
    this.stopCarousel();
    
    // Clean up the scroll event listener when component is destroyed
    if (this.cleanupNavbarScroll) {
      this.cleanupNavbarScroll();
      this.cleanupNavbarScroll = null;
    }
  }

  // Cleanup function for scroll event listener
  private cleanupNavbarScroll: (() => void) | null = null;

  // ===== Loading screen methods =====
  private startInitialLoading() {
    console.log('Starting loading video sequence');
    this.startLoadingVideo(() => {
      this.hasInitialLoadingCompleted = true;
      this.isLoading.set(false);
    });
  }

  private startLoadingVideo(onComplete: () => void) {
    // Set a fallback timer in case video doesn't work
    const fallbackTimer = setTimeout(() => {
      console.log('Video fallback timer triggered - hiding loading screen');
      this.hasInitialLoadingCompleted = true;
      onComplete();
    }, 8000); // 8 seconds fallback

    // Listen for video end to complete loading
    const handleVideoEnd = () => {
      console.log('Video ended event handler triggered');
      clearTimeout(fallbackTimer);
      this.hasInitialLoadingCompleted = true;
      onComplete();
    };

    // Set up video event listener using ViewChild
    if (this.loadingVideoRef?.nativeElement) {
      const video = this.loadingVideoRef.nativeElement;
      video.addEventListener('ended', handleVideoEnd);
      console.log('Video event listener added');
    } else {
      console.warn('No video element found, using fallback timer');
    }
  }

  // ===== Video event handlers =====
  public onVideoLoaded(event: Event) {
    const video = event.target as HTMLVideoElement | null;
    if (video && !this.hasInitialLoadingCompleted) {
      console.log('Video loaded successfully');
      // Ensure video settings for Chrome compatibility
      video.muted = true;
      video.playsInline = true;
    }
  }

  public onVideoCanPlay(event: Event) {
    const video = event.target as HTMLVideoElement | null;
    if (video && !this.videoHasStarted && !this.hasInitialLoadingCompleted) {
      this.videoHasStarted = true;
      console.log('Video can play, starting playback');

      // Ensure video settings for Chrome compatibility
      video.muted = true;
      video.playsInline = true;

      // Try to play
      video.play().catch(error => {
        console.error('Video play failed:', error);
        this.onVideoError(event);
      });
    }
  }

  public onVideoError(event: Event) {
    console.warn('Video failed to load, using fallback');
    this.videoHasStarted = true;
    this.hasInitialLoadingCompleted = true;

    // Show fallback image and hide loading after 2 seconds
    setTimeout(() => {
      this.isLoading.set(false);
    }, 2000);
  }

  public onVideoEnded(event: Event) {
    console.log('Video ended');
    this.hasInitialLoadingCompleted = true;
    this.isLoading.set(false);
  }

  // ===== Menu methods =====
  public toggleMenu() {
    this.isMenuOpen.set(!this.isMenuOpen());
  }

  public closeMenu() {
    this.isMenuOpen.set(false);
  }

  // ===== Public navigation methods =====
  public navigateToSection(sectionId: string, event?: Event) {
    if (event) {
      event.preventDefault();
    }

    const targetElement = document.getElementById(sectionId);
    if (targetElement) {
      this.smoothScrollToElement(targetElement);

      // Close mobile menu if open
      if (this.isMenuOpen()) {
        this.closeMenu();
      }
    }
  }

  // ===== Carousel methods =====
  private startCarousel() {
    this.carouselInterval = setInterval(() => {
      if (!this.isCarouselPaused()) {
        this.goNext();
      }
    }, 5000);
  }

  private stopCarousel() {
    if (this.carouselInterval) {
      clearInterval(this.carouselInterval);
      this.carouselInterval = null;
    }
  }

  public pauseCarousel() {
    this.isCarouselPaused.set(true);
  }

  public resumeCarousel() {
    this.isCarouselPaused.set(false);
  }

  public goNext() {
    // في RTL، التالي يعني الذهاب لليسار (الشريحة السابقة في الترتيب)
    const nextSlide = this.currentSlide() === 0 ? this.carouselSlides.length - 1 : this.currentSlide() - 1;
    this.currentSlide.set(nextSlide);
  }

  public goPrev() {
    // في RTL، السابق يعني الذهاب لليمين (الشريحة التالية في الترتيب)
    const prevSlide = (this.currentSlide() + 1) % this.carouselSlides.length;
    this.currentSlide.set(prevSlide);
  }

  public goToSlide(index: number) {
    this.currentSlide.set(index);
  }

  public goToAndResume(index: number) {
    this.goToSlide(index);
    this.resumeCarousel();
  }

  // ===== Hero interactive motion handlers =====
  public onHeroEnter() {
    this.isHeroHover.set(true);
  }

  public onHeroLeave() {
    this.isHeroHover.set(false);
    this.mouseRelX.set(0);
    this.mouseRelY.set(0);
  }

  public onHeroMouseMove(event: MouseEvent) {
    if (!this.isHeroHover()) return;

    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    this.mouseRelX.set(Math.max(-0.5, Math.min(0.5, x - 0.5)));
    this.mouseRelY.set(Math.max(-0.5, Math.min(0.5, y - 0.5)));
  }

  // ===== Transform methods for template =====
  public heroTransform() {
    const base = 'none';
    if (!this.isHeroHover()) return base;
    const dx = this.mouseRelX();
    const dy = this.mouseRelY();
    const tx = (dx * 20).toFixed(2);
    const ty = (dy * 20).toFixed(2);
    const rx = (-dy * 8).toFixed(2);
    const ry = (dx * 8).toFixed(2);
    return `translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg)`;
  }

  public shape1Transform() {
    const base = 'rotate(-15deg)';
    const dx = this.mouseRelX();
    const dy = this.mouseRelY();
    const tx = (-dx * 30).toFixed(2);
    const ty = (-dy * 30).toFixed(2);
    return `translate(${tx}px, ${ty}px) ${base}`;
  }

  public shape2Transform() {
    const base = 'rotate(25deg)';
    const dx = this.mouseRelX();
    const dy = this.mouseRelY();
    const tx = (dx * 40).toFixed(2);
    const ty = (dy * 40).toFixed(2);
    return `translate(${tx}px, ${ty}px) ${base}`;
  }

  // ===== Smooth scrolling methods =====
  private setupSmoothScrolling() {
    // Add click event listeners to all navigation links
    if (typeof document !== 'undefined') {
      // Remove existing listeners first to prevent duplicates
      const navLinks = document.querySelectorAll('a[href^="#"]');
      navLinks.forEach(link => {
        // Remove existing listener if any
        link.removeEventListener('click', this.handleSmoothScroll.bind(this));
        // Add new listener
        link.addEventListener('click', this.handleSmoothScroll.bind(this));
      });
      console.log(`Smooth scrolling setup for ${navLinks.length} navigation links`);
    }
  }

  private handleSmoothScroll(event: Event) {
    event.preventDefault();

    const link = event.target as HTMLAnchorElement;
    const href = link.getAttribute('href');

    console.log('Smooth scroll triggered for:', href);

    if (href && href.startsWith('#')) {
      const targetId = href.substring(1);
      const targetElement = document.getElementById(targetId);

      if (targetElement) {
        console.log('Scrolling to element:', targetId);
        this.smoothScrollToElement(targetElement);

        // Update active nav link
        this.updateActiveNavLink(link);

        // Close mobile menu if open
        if (this.isMenuOpen()) {
          this.closeMenu();
        }
      } else {
        console.warn('Target element not found:', targetId);
      }
    }
  }

  private updateActiveNavLink(activeLink: HTMLAnchorElement) {
    // Remove active class from all nav links
    const allNavLinks = document.querySelectorAll('.nav-link');
    allNavLinks.forEach(link => link.classList.remove('active'));

    // Add active class to clicked link
    activeLink.classList.add('active');
  }

  private smoothScrollToElement(element: HTMLElement) {
    const headerHeight = window.innerWidth <= 768 ? 70 : 80; // Responsive header height
    const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - headerHeight;

    console.log('Scrolling to position:', offsetPosition);

    // Enhanced smooth scrolling with custom easing
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });

    // Fallback for browsers that don't support smooth scrolling
    if (!('scrollBehavior' in document.documentElement.style)) {
      this.animateScrollTo(offsetPosition);
    }
  }

  private animateScrollTo(targetPosition: number) {
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    const duration = 800; // 800ms duration
    let start: number | null = null;

    const step = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = timestamp - start;
      const percentage = Math.min(progress / duration, 1);

      // Easing function (ease-in-out)
      const easeInOutCubic = percentage < 0.5
        ? 4 * percentage * percentage * percentage
        : 1 - Math.pow(-2 * percentage + 2, 3) / 2;

      window.scrollTo(0, startPosition + distance * easeInOutCubic);

      if (progress < duration) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  }

  // ===== Scroll to top =====
  public scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // ===== Error handlers =====
  public onLogoError(event: Event) {
    const img = event.target as HTMLImageElement | null;
    if (!img) return;

    // Prevent infinite loop
    if ((img as any).dataset?.fallbackApplied === '1') {
      return;
    }

    if ((img as any).dataset) {
      (img as any).dataset.fallbackApplied = '1';
    }

    img.src = '/assets/images/tallam-logo.png';
  }

  // ===== Privacy Policy Navigation =====
  // إزالة دوال المودال وإضافة دوال التوجيه

  openPrivacyPolicy(event: Event) {
    event.preventDefault();
    // الانتقال لصفحة سياسة الخصوصية بدلاً من فتح المودال
    this.router.navigate(['/privacy-policy']);
  }

  openTermsOfService(event: Event) {
    event.preventDefault();
    // يمكنك إضافة صفحة منفصلة لشروط الخدمة لاحقاً
    // حالياً نفتح نفس صفحة سياسة الخصوصية
    this.router.navigate(['/privacy-policy']);
  }

  // إزالة دالة إغلاق المودال
  // closePrivacyModal() { ... }
}