(() => {
  const key = "five-elements-language";
  const nodes = [...document.querySelectorAll("[data-zh]")].map(node => ({
    node, en: node.textContent, zh: node.dataset.zh
  }));
  const attributes = [];
  for (const name of ["alt", "aria-label", "content"]) {
    document.querySelectorAll("[data-zh-" + name + "]").forEach(node => {
      attributes.push({
        node, name, en: node.getAttribute(name), zh: node.getAttribute("data-zh-" + name)
      });
    });
  }
  const title = document.querySelector("title[data-zh-title]");
  const enTitle = document.title;
  const button = document.querySelector("[data-lang-toggle]");
  let language = "en";
  try { if (localStorage.getItem(key) === "zh") language = "zh"; } catch (_) {}
  function render() {
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    nodes.forEach(({node, en, zh}) => { node.textContent = language === "zh" ? zh : en; });
    attributes.forEach(({node, name, en, zh}) => node.setAttribute(name, language === "zh" ? zh : en));
    if (title) document.title = language === "zh" ? title.dataset.zhTitle : enTitle;
    if (button) {
      button.textContent = language === "zh" ? "Switch to English" : "切换中文";
      button.lang = language === "zh" ? "en" : "zh-CN";
    }
  }
  if (button) button.addEventListener("click", () => {
    language = language === "en" ? "zh" : "en";
    try { localStorage.setItem(key, language); } catch (_) {}
    render();
  });
  render();
})();
