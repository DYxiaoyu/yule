/* ============================================================
   themes.js · 主题引擎
   ------------------------------------------------------------
   · 负责：读取记忆的主题 → 切换主题 → 遮罩过渡 → 广播事件
   · UI 按钮与粒子联动在 main.js 中监听 'yule:themechange'
   ============================================================ */
(function () {
  "use strict";

  var THEME_KEY = CONFIG.storage.theme; // 'yule_theme'
  var THEME_KEY_V2 = "yule_theme_v2";   // v2 记忆键：首次运行强制默认玫瑰，并清掉旧版残留

  var Theme = {
    current: "rose", // 'rose' 玫瑰梦境（默认） | 'gold' 深色奢华金

    /* 初始化：默认玫瑰梦境；v2 首次运行时强制玫瑰并清理旧键，之后正常记住切换 */
    init: function () {
      var saved = "rose";
      try {
        var v2 = localStorage.getItem(THEME_KEY_V2);
        if (v2 === "rose" || v2 === "gold") {
          saved = v2;
        } else {
          /* 首次运行新版：忽略旧键残留，强制玫瑰 */
          localStorage.removeItem(THEME_KEY);
          localStorage.setItem(THEME_KEY_V2, "rose");
          saved = "rose";
        }
      } catch (e) { /* 隐私模式下静默降级 */ }
      this.current = saved;
      document.body.setAttribute("data-theme", saved);
    },

    /* 切换主题：遮罩过渡 + 持久化 + 广播事件 */
    toggle: function () {
      var next = this.current === "gold" ? "rose" : "gold";
      var shade = document.querySelector(".theme-shade." + next);
      if (shade) shade.classList.add("on"); // 新主题底色先盖住画面

      var self = this;
      setTimeout(function () {
        document.body.setAttribute("data-theme", next);
        try { localStorage.setItem(THEME_KEY_V2, next); } catch (e) {}
        self.current = next;
        document.dispatchEvent(new CustomEvent("yule:themechange", { detail: { theme: next } }));
      }, 130);

      setTimeout(function () {
        if (shade) shade.classList.remove("on"); // 遮罩淡出，新主题浮现
      }, 720);
    },

    /* 读取当前主题的 CSS 变量（供 canvas 粒子等取色） */
    cssVar: function (name) {
      return getComputedStyle(document.body).getPropertyValue(name).trim();
    }
  };

  window.Theme = Theme;

  /* 启动时把上次选的主题应用回来（之前漏了这一步：刷新后又变回玫瑰） */
  Theme.init();
})();
