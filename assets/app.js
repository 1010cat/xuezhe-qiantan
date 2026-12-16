// 学者浅谈 —— 单页应用：路由、渲染、投稿与留言
(function () {
  "use strict";

  var essays = window.SS_ESSAYS || [];
  var columns = window.SS_COLUMNS || [];

  // 留言（Giscus）配置：用户开通 GitHub Discussions 并安装 giscus 应用后，填上两个 id 即可。
  var GISCUS = {
    repo: "1010cat/xuezhe-qiantan",
    repoId: "R_kgDOWVa8OA",
    category: "Announcements",
    categoryId: "DIC_kwDOWVa8OM4DNmoJ",
    mapping: "og:title",
    theme: "light"
  };

  var view = document.getElementById("view");
  var backTop = document.getElementById("back-top");

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function column(id) {
    return columns.find(function (c) { return c.id === id; }) || { id: id, name: "未分类", color: "#6e6259", desc: "" };
  }

  function parseRoute() {
    var hash = location.hash.replace(/^#\/?/, "");
    var parts = hash.split("/").filter(Boolean);
    if (!parts.length) return { name: "home" };
    if (parts[0] === "essay" && parts[1]) return { name: "essay", id: parts[1] };
    if (parts[0] === "column" && parts[1]) return { name: "column", id: parts[1] };
    if (parts[0] === "submit") return { name: "submit" };
    if (parts[0] === "guestbook") return { name: "guestbook" };
    if (parts[0] === "about") return { name: "about" };
    return { name: "notfound" };
  }

  // ---------- 渲染 ----------

  function renderHome() {
    var latest = essays.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 6);
    var colCards = columns.map(function (c) {
      var n = essays.filter(function (e) { return e.cat === c.id; }).length;
      return (
        '<a class="col-card" href="#/column/' + c.id + '" style="--col:' + c.color + '">' +
          '<span class="col-en">' + esc(c.en) + "</span>" +
          "<h3>" + esc(c.name) + "</h3>" +
          "<p>" + esc(c.desc) + "</p>" +
          '<span class="col-count">' + n + " 篇</span>" +
        "</a>"
      );
    }).join("");

    view.innerHTML =
      '<section class="hero">' +
        '<p class="hero-kicker">学 者 浅 谈</p>' +
        "<h1>相谈梦乡</h1>" +
        '<p class="hero-poem">共谈藏学、人科、天文、地理……<br>以文会友，以谈问道。</p>' +
        '<div class="hero-actions">' +
          '<a class="btn btn-solid" href="#/submit">投 稿</a>' +
          '<a class="btn btn-outline" href="#/guestbook">留 言</a>' +
        "</div>" +
      "</section>" +
      '<section class="section">' +
        '<h2 class="section-title"><span class="title-mark">栏</span>目</h2>' +
        '<div class="col-grid">' + colCards + "</div>" +
      "</section>" +
      '<section class="section">' +
        '<h2 class="section-title"><span class="title-mark">新</span>近文章</h2>' +
        '<div class="essay-list">' +
          latest.map(function (e) { return essayRow(e); }).join("") +
        "</div>" +
        '<p class="section-more"><a href="#/column/' + columns[0].id + '">遍历诸栏目 →</a></p>' +
      "</section>";
  }

  function essayRow(e) {
    var c = column(e.cat);
    return (
      '<a class="essay-row" href="#/essay/' + esc(e.id) + '" style="--col:' + c.color + '">' +
        '<span class="essay-col">' + esc(c.name) + "</span>" +
        "<h3>" + esc(e.title) + "</h3>" +
        '<span class="essay-meta">' + esc(e.author) + " · " + esc(e.date) + "</span>" +
        '<span class="essay-arrow">→</span>' +
      "</a>"
    );
  }

  function renderColumn(id) {
    var c = column(id);
    var list = essays.filter(function (e) { return e.cat === id; });

    view.innerHTML =
      '<div class="page-head" style="--col:' + c.color + '">' +
        '<p class="kicker">' + esc(c.en) + "</p>" +
        "<h1>" + esc(c.name) + "</h1>" +
        '<p class="lead">' + esc(c.desc) + "</p>" +
      "</div>" +
      (list.length
        ? '<div class="essay-list">' + list.map(essayRow).join("") + "</div>"
        : '<div class="empty-state"><p>此栏目尚待来稿。</p><a class="btn btn-outline" href="#/submit">投第一篇稿 →</a></div>');
  }

  function renderEssay(id) {
    var e = essays.find(function (x) { return x.id === id; });
    if (!e) {
      renderNotFound();
      return;
    }
    var c = column(e.cat);
    var idx = essays.indexOf(e);
    var prev = idx > 0 ? essays[idx - 1] : null;
    var next = idx < essays.length - 1 ? essays[idx + 1] : null;

    view.innerHTML =
      '<article class="essay" style="--col:' + c.color + '">' +
        '<p class="kicker"><a href="#/column/' + c.id + '">' + esc(c.name) + "</a></p>" +
        "<h1>" + esc(e.title) + "</h1>" +
        '<p class="essay-byline">' + esc(e.author) + " · " + esc(e.date) +
          (e.tags && e.tags.length ? " · " + e.tags.map(function (t) { return esc(t); }).join(" / ") : "") +
        "</p>" +
        '<div class="essay-body">' + e.body + "</div>" +
        '<div class="essay-end" aria-hidden="true"><span class="end-seal">谈</span></div>' +
        '<nav class="essay-nav">' +
          (prev ? '<a class="essay-nav-link" href="#/essay/' + esc(prev.id) + '"><span class="nav-dir">← 上一篇</span><span>' + esc(prev.title) + "</span></a>" : "<span></span>") +
          (next ? '<a class="essay-nav-link right" href="#/essay/' + esc(next.id) + '"><span class="nav-dir">下一篇 →</span><span>' + esc(next.title) + "</span></a>" : "<span></span>") +
        "</nav>" +
      "</article>" +
      '<section class="comments">' +
        '<h2 class="section-title"><span class="title-mark">评</span>论</h2>' +
        renderGiscus() +
      "</section>";
  }

  function renderGiscus() {
    if (!GISCUS.repoId || !GISCUS.categoryId) {
      return (
        '<div class="giscus-placeholder">' +
          "<p>留言功能尚未开通。</p>" +
          "<p>开通步骤：① 在仓库 1010cat/xuezhe-qiantan 的设置中启用 Discussions；② 安装 giscus 应用；③ 告知站长完成接线。</p>" +
          "<p>开通后，这里即可用 GitHub 账号留言交流。</p>" +
        "</div>"
      );
    }
    return '<div class="giscus" data-giscus-host="1"></div>';
  }

  // 脚本必须用 DOM 注入（innerHTML 中的 script 不会执行）
  function giscusScriptAttrs(script) {
    script.setAttribute("data-repo", GISCUS.repo);
    script.setAttribute("data-repo-id", GISCUS.repoId);
    script.setAttribute("data-category", GISCUS.category);
    script.setAttribute("data-category-id", GISCUS.categoryId);
    script.setAttribute("data-mapping", GISCUS.mapping);
    script.setAttribute("data-strict", "0");
    script.setAttribute("data-reactions-enabled", "1");
    script.setAttribute("data-emit-metadata", "0");
    script.setAttribute("data-input-position", "top");
    script.setAttribute("data-theme", GISCUS.theme);
    script.setAttribute("data-lang", "zh-CN");
    script.crossOrigin = "anonymous";
  }

  function injectGiscusScript(host, busted) {
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://giscus.app/client.js" + (busted ? "?t=" + Date.now() : "");
    giscusScriptAttrs(script);
    host.appendChild(script);
  }

  function mountGiscus() {
    if (!GISCUS.repoId || !GISCUS.categoryId) return;
    var host = document.querySelector(".giscus");
    if (!host || host.dataset.mounted === "1") return;
    host.dataset.mounted = "1";
    injectGiscusScript(host, false);
    // 保险：若 5 秒后仍未生成评论框，带缓存破坏参数重试一次
    window.setTimeout(function () {
      var current = document.querySelector(".giscus");
      if (!current || current.dataset.mounted !== "1") return;
      if (!current.querySelector("iframe.giscus-frame")) {
        while (current.firstChild) current.firstChild.remove();
        injectGiscusScript(current, true);
      }
    }, 5000);
  }

  function renderSubmit() {
    view.innerHTML =
      '<div class="page-head" style="--col:#9e3b2f">' +
        '<p class="kicker">CONTRIBUTE</p>' +
        "<h1>投 稿</h1>" +
        '<p class="lead">学问贵在共谈。藏学、人科、天文、地理，抑或随笔札记，凡言之有物、心诚笔敬者，皆所欢迎。</p>' +
      "</div>" +
      '<div class="submit-panel">' +
        '<div class="form-row"><label for="f-name">署名（笔名）</label><input id="f-name" type="text" placeholder="如：雪庐"></div>' +
        '<div class="form-row"><label for="f-cat">栏目</label><select id="f-cat">' +
          columns.map(function (c) { return '<option value="' + esc(c.name) + '">' + esc(c.name) + "</option>"; }).join("") +
        "</select></div>" +
        '<div class="form-row"><label for="f-title">题目</label><input id="f-title" type="text" placeholder="文章标题"></div>' +
        '<div class="form-row"><label for="f-body">正文</label><textarea id="f-body" rows="12" placeholder="在此写下正文。段落之间空一行即可。"></textarea></div>' +
        '<div class="form-actions">' +
          '<button class="btn btn-solid" id="submit-btn" type="button">提交投稿</button>' +
          '<span class="form-hint">提交后将打开发表请求（需登录 GitHub）</span>' +
        "</div>" +
        '<div class="submit-note">' +
          "<p><strong>投稿须知</strong></p>" +
          "<ul>" +
          "<li>内容须为原创或已获授权；引文注明出处。</li>" +
          "<li>文风以文雅、平实为宜，勿作惊人之语。</li>" +
          "<li>站长审读后编入相应栏目；不合者退稿不咎。</li>" +
          "</ul>" +
        "</div>" +
      "</div>";
    document.getElementById("submit-btn").addEventListener("click", function () {
      var name = (document.getElementById("f-name").value || "").trim();
      var cat = document.getElementById("f-cat").value;
      var title = (document.getElementById("f-title").value || "").trim();
      var body = (document.getElementById("f-body").value || "").trim();
      if (!title || !body) {
        alert("请至少填写题目与正文。");
        return;
      }
      var issueTitle = "【投稿】" + cat + " · " + title + (name ? "（" + name + "）" : "");
      var issueBody = "署名：" + (name || "佚名") + "\n栏目：" + cat + "\n\n" + body;
      var url = "https://github.com/1010cat/xuezhe-qiantan/issues/new" +
        "?title=" + encodeURIComponent(issueTitle) +
        "&body=" + encodeURIComponent(issueBody);
      window.open(url, "_blank");
    });
  }

  function renderGuestbook() {
    view.innerHTML =
      '<div class="page-head" style="--col:#35506b">' +
        '<p class="kicker">GUESTBOOK</p>' +
        "<h1>留 言</h1>" +
        '<p class="lead">所谓相谈梦乡，是谈出来的。诸位雅言，皆留于此。</p>' +
      "</div>" +
      '<section class="comments">' +
        renderGiscus() +
      "</section>";
  }

  function renderAbout() {
    view.innerHTML =
      '<div class="page-head" style="--col:#8a6d3b">' +
        '<p class="kicker">ABOUT</p>' +
        "<h1>关于本站</h1>" +
        '<p class="lead">文雅 · 庄严 · 洁净</p>' +
      "</div>" +
      '<div class="about-body">' +
        "<p>「学者浅谈」是一处探讨学问的静斋。不谈功利，不逐热闹，唯愿以浅近之语，谈真切之问。</p>" +
        "<p>栏目初设藏学、人科、天文、地理与随笔五门，来日或可再添。文章皆出自投稿与编撰，敬谢每一位执笔之人。</p>" +
        "<p>本站为静态刊物，无广告、无追踪。愿来客皆能于此小坐，如对清茶，如会旧友。</p>" +
        '<p class="about-sign">—— 站长谨启<br>丙午年冬月</p>' +
      "</div>";
  }

  function renderNotFound() {
    view.innerHTML =
      '<div class="page-head"><p class="kicker">NOT FOUND</p><h1>此页无文</h1><p class="lead">所寻之文，或未刊出，或已撤下。</p></div>' +
      '<p class="section-more"><a href="#/">回到卷首 →</a></p>';
    document.title = "此页无文 · 学者浅谈";
  }

  // ---------- 通用 ----------

  function updateNav(r) {
    var map = { home: "home", essay: "home", column: "home", submit: "submit", guestbook: "guestbook", about: "about" };
    var active = map[r.name] || "";
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === active);
    });
  }

  function updateTitle(r) {
    var titleText;
    if (r.name === "essay") {
      var e = essays.find(function (x) { return x.id === r.id; });
      titleText = (e ? e.title + " · " : "") + "学者浅谈";
    } else {
      var names = { home: "学者浅谈 · 相谈梦乡", submit: "投稿 · 学者浅谈", guestbook: "留言 · 学者浅谈", about: "关于 · 学者浅谈" };
      titleText = names[r.name] || "学者浅谈";
    }
    document.title = titleText;
    var og = document.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute("content", titleText);
  }

  function render() {
    var r = parseRoute();
    if (r.name === "home") renderHome();
    else if (r.name === "column") renderColumn(r.id);
    else if (r.name === "essay") renderEssay(r.id);
    else if (r.name === "submit") renderSubmit();
    else if (r.name === "guestbook") renderGuestbook();
    else if (r.name === "about") renderAbout();
    else renderNotFound();
    updateNav(r);
    updateTitle(r);
    closeNav();
    window.scrollTo(0, 0);
    mountGiscus();
  }

  // 移动端导航
  var menuBtn = document.getElementById("menu-btn");
  var nav = document.getElementById("top-nav");
  var scrim = document.getElementById("scrim");

  function openNav() {
    nav.classList.add("nav-open");
    scrim.classList.add("show");
  }

  function closeNav() {
    nav.classList.remove("nav-open");
    scrim.classList.remove("show");
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      if (nav.classList.contains("nav-open")) closeNav();
      else openNav();
    });
  }

  if (scrim) {
    scrim.addEventListener("click", closeNav);
  }

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) closeNav();
  });

  // 回到顶部
  window.addEventListener("scroll", function () {
    if (backTop) {
      if (window.scrollY > 500) backTop.classList.add("show");
      else backTop.classList.remove("show");
    }
  }, { passive: true });

  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  window.addEventListener("hashchange", render);
  render();
})();
