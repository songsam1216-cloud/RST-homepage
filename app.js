/* 주식회사 알에스티 홈페이지 — 최소 자바스크립트
   1) 모바일 메뉴 열고 닫기
   2) 스크롤 시 헤더 그림자
   3) 맨 위로 버튼
*/
(function () {
  "use strict";

  var header = document.getElementById("siteHeader");
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("primary-nav");
  var toTop = document.getElementById("toTop");

  /* ── 모바일 메뉴 ─────────────────────────────────────── */
  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "메뉴 열기");
    closeSubs(null);
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });

    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) closeNav();
    });
  }

  /* ── 상단 드롭다운 메뉴 (기업 정보·제품) ────────────────── */
  var subItems = document.querySelectorAll(".primary-nav .has-submenu");
  var desktopHover = window.matchMedia
    ? window.matchMedia("(min-width: 901px) and (hover: hover)")
    : null;

  function setSub(item, open) {
    var btn = item.querySelector(".nav-sub-toggle");
    item.classList.toggle("is-open", open);
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function closeSubs(except) {
    Array.prototype.forEach.call(subItems, function (item) {
      if (item !== except) setSub(item, false);
    });
  }

  Array.prototype.forEach.call(subItems, function (item) {
    var btn = item.querySelector(".nav-sub-toggle");
    var sub = item.querySelector(".nav-submenu");
    if (!btn || !sub) return;

    // 클릭·탭: 열고 닫기 (모바일에서는 아코디언으로 펼쳐진다)
    btn.addEventListener("click", function (e) {
      // 마우스를 올리면 이미 열려 있으므로, 데스크톱 마우스 클릭은 열린 상태를 유지한다
      if (desktopHover && desktopHover.matches && e.detail > 0) {
        closeSubs(item);
        setSub(item, true);
        return;
      }
      var willOpen = !item.classList.contains("is-open");
      closeSubs(item);
      setSub(item, willOpen);
    });

    // 데스크톱: 마우스를 올리면 열고 내리면 닫는다 (다른 드롭다운은 닫아 하나만 연다)
    item.addEventListener("mouseenter", function () {
      if (desktopHover && desktopHover.matches) {
        closeSubs(item);
        setSub(item, true);
      }
    });
    item.addEventListener("mouseleave", function () {
      if (desktopHover && desktopHover.matches) setSub(item, false);
    });

    // 데스크톱: 키보드 포커스가 메뉴 안으로 들어오면 열고 빠지면 닫는다
    item.addEventListener("focusin", function () {
      if (!(desktopHover && desktopHover.matches)) return;
      if (item._skipFocusOpen) {
        item._skipFocusOpen = false;
        return;
      }
      closeSubs(item);
      setSub(item, true);
    });
    item.addEventListener("focusout", function (e) {
      if (desktopHover && desktopHover.matches && !item.contains(e.relatedTarget)) {
        setSub(item, false);
      }
    });

    // 하위 항목을 누르면 이동하면서 메뉴를 닫는다
    sub.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      setSub(item, false);
      if (a.blur) a.blur();
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest(".primary-nav .has-submenu")) closeSubs(null);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    Array.prototype.forEach.call(subItems, function (item) {
      if (item.classList.contains("is-open")) {
        setSub(item, false);
        var btn = item.querySelector(".nav-sub-toggle");
        if (btn) {
          item._skipFocusOpen = true;
          btn.focus();
        }
      }
    });
  });

  /* ── 스크롤 상태 ─────────────────────────────────────── */
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (toTop) toTop.classList.toggle("is-visible", y > 720);
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();

  /* ── 맨 위로 ─────────────────────────────────────────── */
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ── 첫 화면 배경 영상 ──────────────────────────────── */
  var heroVideo = document.querySelector(".hero-media");
  if (heroVideo) {
    var reduceMotion = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

    var playHero = function () {
      heroVideo.muted = true;
      heroVideo.defaultMuted = true;
      var p = heroVideo.play();
      if (p && p.catch) p.catch(function () {});
    };

    var syncHeroVideo = function () {
      if (reduceMotion && reduceMotion.matches) {
        heroVideo.pause();
        heroVideo.removeAttribute("autoplay");
        return;
      }
      heroVideo.setAttribute("autoplay", "");
      playHero();
    };

    syncHeroVideo();

    if (reduceMotion) {
      if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", syncHeroVideo);
      else if (reduceMotion.addListener) reduceMotion.addListener(syncHeroVideo);
    }

    // 첫 화면이 화면 밖으로 벗어나면 잠시 멈춰 배터리를 아끼고, 돌아오면 다시 재생한다.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          var e = entries[0];
          if (!e) return;
          if (e.isIntersecting) {
            if (!(reduceMotion && reduceMotion.matches) && heroVideo.paused) playHero();
          } else if (!heroVideo.paused) {
            heroVideo.pause();
          }
        },
        { threshold: 0 }
      ).observe(heroVideo);
    }
  }

  /* ── 인증서 크게 보기 ──────────────────────────────────── */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightboxImg");
  var lbCap = document.getElementById("lightboxCap");
  var lbClose = lb ? lb.querySelector(".lightbox-close") : null;
  var lbOpener = null;

  function openLightbox(a) {
    if (!lb || !lbImg) return;
    lbImg.src = a.getAttribute("href");
    lbImg.alt = a.getAttribute("data-lightbox") || "";
    if (lbCap) lbCap.textContent = a.getAttribute("data-lightbox") || "";
    lb.classList.add("is-open");
    document.body.classList.add("no-scroll");
    lbOpener = a;
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
    if (lbImg) lbImg.removeAttribute("src");
    if (lbOpener && lbOpener.focus) lbOpener.focus();
    lbOpener = null;
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[data-lightbox]") : null;
    if (a) {
      e.preventDefault();
      openLightbox(a);
      return;
    }
    if (lb && lb.classList.contains("is-open") && e.target === lb) closeLightbox();
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lb && lb.classList.contains("is-open")) closeLightbox();
  });

  /* ── 자주 묻는 질문 아코디언 ────────────────────────────── */
  var faqButtons = document.querySelectorAll(".faq-q");

  function setFaq(btn, open) {
    var item = btn.closest(".faq-item");
    if (!item) return;
    item.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  Array.prototype.forEach.call(faqButtons, function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      if (!item) return;
      var willOpen = !item.classList.contains("is-open");
      // 한 번에 하나만 펼친다.
      Array.prototype.forEach.call(faqButtons, function (other) {
        if (other !== btn) setFaq(other, false);
      });
      setFaq(btn, willOpen);
    });
  });
})();
