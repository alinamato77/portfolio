// Nav sub-menus (Work, Playground) on the desktop side rail.
// - Hover or focus a group: it opens with a fluid height change and the
//   other group closes, so moving between menus feels like one motion.
// - The blue marker pops to the item under the pointer (spring easing).
// - When the pointer leaves the nav, it settles back on the current page's group.
(function () {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  const list = nav.querySelector('.nav-links');
  const groups = Array.from(nav.querySelectorAll('.nav-group'));
  if (!list || !groups.length) return;
  const rail = window.matchMedia('(min-width: 901px)');

  // Mark the current page in the child lists
  const here = location.pathname.replace(/\/index\.html$/, '/');
  let homeGroup = null;
  let homeLink = null;
  groups.forEach((group) => {
    group.querySelectorAll('.nav-sub-link').forEach((link) => {
      const url = new URL(link.href, location.href);
      const path = url.pathname.replace(/\/index\.html$/, '/');
      if (!url.hash && path === here) {
        link.setAttribute('aria-current', 'page');
        homeGroup = group;
        homeLink = link;
      }
    });
  });

  const pop = document.createElement('span');
  pop.className = 'nav-pop';
  pop.setAttribute('aria-hidden', 'true');
  nav.appendChild(pop); // outside the list, so :first-child / :last-child nav rules are untouched

  function popTo(link) {
    if (!link || !rail.matches) { pop.classList.remove('is-on'); return; }
    const box = nav.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    pop.style.setProperty('--pop-x', (r.left - box.left - 14.5) + 'px');
    pop.style.setProperty('--pop-y', (r.top - box.top + r.height / 2 - 3) + 'px');
    pop.classList.add('is-on');
  }

  function open(group) {
    groups.forEach((g) => g.classList.toggle('is-open', g === group));
  }

  function settle() {
    open(homeGroup);
    // Wait for the height change before placing the marker on the current page
    setTimeout(() => popTo(homeLink), homeLink ? 460 : 0);
  }

  groups.forEach((group) => {
    group.addEventListener('pointerenter', () => open(group));
    group.addEventListener('focusin', () => open(group));
    group.querySelectorAll('.nav-sub-link').forEach((link) => {
      link.addEventListener('pointerenter', () => popTo(link));
      link.addEventListener('focus', () => popTo(link));
    });
    group.querySelector('.nav-link').addEventListener('pointerenter', () => popTo(null));
  });
  // Moving onto another top-level link (Info, Alina, [say hi]) closes the open group
  nav.querySelectorAll('.nav-links > li:not(.nav-group)').forEach((li) => {
    li.addEventListener('pointerenter', () => { open(null); popTo(null); });
  });
  nav.addEventListener('pointerleave', settle);
  nav.addEventListener('focusout', (event) => {
    if (!nav.contains(event.relatedTarget)) settle();
  });
  rail.addEventListener('change', settle);
  settle();
})();
