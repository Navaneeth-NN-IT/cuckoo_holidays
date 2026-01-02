document.addEventListener('DOMContentLoaded', function(){
  const mobileBtn = document.getElementById('mobile-nav-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileClose = document.getElementById('mobile-nav-close');
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('back-to-top');

  function toggleMobileMenu(force){
    const isOpen = mobileMenu.classList.contains('open');
    const shouldOpen = typeof force === 'boolean' ? force : !isOpen;
    mobileMenu.classList.toggle('open', shouldOpen);
    mobileBtn && mobileBtn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
    document.body.style.overflow = shouldOpen ? 'hidden' : '';
  }

  if(mobileBtn && mobileMenu){
    mobileBtn.addEventListener('click', function(e){
      e.stopPropagation();
      toggleMobileMenu();
    });
  }
  if(mobileClose){
    mobileClose.addEventListener('click', ()=> toggleMobileMenu(false));
  }

  // Close mobile menu when clicking a link inside it
  mobileMenu && mobileMenu.addEventListener('click', function(e){
    const t = e.target.closest('a');
    if(t && t.getAttribute('href') && t.getAttribute('href').startsWith('#')){
      toggleMobileMenu(false);
    }
  });

  // Close on Escape
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape') toggleMobileMenu(false);
  });

  // Navbar scroll shadow
  function onScroll(){
    if(window.scrollY > 40){
      navbar && navbar.classList.add('nav-scrolled');
      backToTop && backToTop.classList.add('show');
    } else {
      navbar && navbar.classList.remove('nav-scrolled');
      backToTop && backToTop.classList.remove('show');
    }
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // Smooth scrolling for internal links
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor){
    anchor.addEventListener('click', function(e){
      const href = anchor.getAttribute('href');
      if(href === '#' || href === '') return;
      const el = document.querySelector(href);
      if(el){
        e.preventDefault();
        el.scrollIntoView({behavior:'smooth', block:'start'});
        // update focus for accessibility
        el.setAttribute('tabindex','-1');
        setTimeout(()=> el.focus({preventScroll:true}), 500);
      }
    });
  });

  // Back to top
  if(backToTop){
    backToTop.addEventListener('click', function(){
      window.scrollTo({top:0, behavior:'smooth'});
    });
  }

  // Small enhancement: reveal non-AOS fade-in items
  const fades = document.querySelectorAll('.fade-in');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(ent=>{
      if(ent.isIntersecting){
        ent.target.classList.add('visible');
        io.unobserve(ent.target);
      }
    });
  }, {threshold:0.12});
  fades.forEach(f=> io.observe(f));
});