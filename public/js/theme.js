
// theme.js - toggle dark/light theme persistence
(function(){
  const key='wl_theme';
  function apply(t){ document.documentElement.setAttribute('data-theme', t); localStorage.setItem(key,t); }
  function init(){ const saved = localStorage.getItem(key) || 'light'; apply(saved); const btn = document.getElementById('themeToggle'); if(btn) btn.addEventListener('click', ()=> apply(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark')); }
  window.addEventListener('load', init);
})();

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler

// filler
