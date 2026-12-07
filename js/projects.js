/* ============================================================
   PROJECT PHOTO CAROUSELS
   ============================================================
   Each project on pages/projects.html has a photo carousel:

     <div class="project-carousel">
       <div class="project-carousel__viewport">
         <div class="project-carousel__track"> ...one slide per photo... </div>
       </div>
       <button class="project-carousel__btn project-carousel__btn--prev">
       <button class="project-carousel__btn project-carousel__btn--next">
       <div class="project-carousel__dots"></div>   (dots are built here)
     </div>

   The slides come from content/projects.json through cms.js, so the
   carousels are set up again each time cms.js fills the page
   (event "cms:data:projects"). Setup is idempotent per element.
   Carousels with fewer than two photos hide their controls.
   ============================================================ */
(function () {
  "use strict";

  function setupCarousel(root) {
    if (root.hasAttribute("data-carousel-ready")) return;
    root.setAttribute("data-carousel-ready", "");

    var viewport = root.querySelector(".project-carousel__viewport");
    var track = root.querySelector(".project-carousel__track");
    var dotsWrap = root.querySelector(".project-carousel__dots");
    var prevBtn = root.querySelector(".project-carousel__btn--prev");
    var nextBtn = root.querySelector(".project-carousel__btn--next");
    if (!track || !viewport) return;

    var slides = track.querySelectorAll(".project-carousel__slide");
    var count = slides.length;
    var index = 0;

    if (count < 2) {
      root.setAttribute("data-single", "");
    }
    if (!count) return;

    var dots = [];
    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      for (var i = 0; i < count; i++) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "project-carousel__dot";
        dot.setAttribute("aria-label", "Show photo " + (i + 1) + " of " + count);
        dot.setAttribute("aria-current", "false");
        dot.setAttribute("data-index", String(i));
        dotsWrap.appendChild(dot);
        dots.push(dot);
      }
      dotsWrap.addEventListener("click", function (e) {
        var target = e.target.closest(".project-carousel__dot");
        if (target) go(parseInt(target.getAttribute("data-index"), 10));
      });
    }

    function go(i) {
      index = ((i % count) + count) % count;
      track.style.transform = "translateX(" + -index * 100 + "%)";
      dots.forEach(function (d, n) {
        d.setAttribute("aria-current", n === index ? "true" : "false");
      });
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { go(index - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(index + 1); });

    // Swipe on touch screens.
    var startX = null;
    viewport.addEventListener(
      "touchstart",
      function (e) {
        startX = e.touches[0].clientX;
      },
      { passive: true }
    );
    viewport.addEventListener(
      "touchend",
      function (e) {
        if (startX === null) return;
        var dx = e.changedTouches[0].clientX - startX;
        startX = null;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      },
      { passive: true }
    );

    go(0);
  }

  function setupAll() {
    document.querySelectorAll(".project-carousel").forEach(setupCarousel);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupAll);
  } else {
    setupAll();
  }
  document.addEventListener("cms:data:projects", setupAll);
})();
