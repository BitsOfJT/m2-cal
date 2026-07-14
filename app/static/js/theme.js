(function () {
  function readTheme() {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.cookie = "theme=" + theme + ";path=/;max-age=31536000;SameSite=Lax";
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      var next = theme === "dark" ? "light" : "dark";
      btn.textContent = "[" + next + "]";
      btn.setAttribute("aria-label", "Switch to " + next + " mode");
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    applyTheme(readTheme());
    btn.addEventListener("click", function () {
      applyTheme(readTheme() === "dark" ? "light" : "dark");
    });
  });
})();
