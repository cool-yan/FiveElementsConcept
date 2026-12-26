(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const assets = window.SPRITE_ASSETS;
  let language = "en", skillsReady = false;
  const t = value => {
    if (language !== "zh") return value;
    const prefix = "Some assets failed to load: ";
    if (value.startsWith(prefix)) return window.DEMO_ZH[prefix] + value.slice(prefix.length);
    return window.DEMO_ZH[value] || value;
  };
  const images = {};
  const canvas = $("game");
  const ctx = canvas.getContext("2d");
  const floor = 395;
  const skillKeys = ["k", "l", "u", "i", "o"];
  const skillData = [
    ["Metal · Parry", "vfx_metal_parry", 0.7, "parry"],
    ["Fire · Firebolt", "vfx_fire_bolt", 1.1, "bolt"],
    ["Fire · Burst", "vfx_fire_burst", 1.6, "burst"],
    ["Wood · Bind", "vfx_wood_bind", 2.5, "bind"],
    ["Wood · Tether", "vfx_wood_root_tether", 2.5, "tether"]
  ];
  let hero, enemy, effects, cooldowns, keys = new Set(), paused = false, gallery = false;
  let last = 0, time = 0, message = "", messageTime = 0;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  function reset() {
    hero = {x: 235, y: 0, vy: 0, dir: 1, action: "", act: 0, dodge: 0, guard: 0, hp: 100};
    enemy = {x: 790, dir: -1, hp: 100, wind: 0, wait: 1, hit: 0, bound: 0};
    effects = []; cooldowns = skillData.map(() => 0); keys.clear();
    announce("Ready");
  }
  function announce(s) { message = s; messageTime = 2; }
  function addEffect(name, x, y, dir, duration, size, velocity = 0) {
    effects.push({name, x, y, dir, life: duration, max: duration, size, velocity});
  }
  function damage(amount) {
    if (enemy.hp <= 0) return;
    enemy.hp = Math.max(0, enemy.hp - amount); enemy.hit = 0.28;
    if (!enemy.hp) { enemy.wind = 0; announce("Stone Guard defeated. Reset to try again."); }
  }
  function near(range) { return enemy.hp > 0 && Math.abs(enemy.x - hero.x) < range && (enemy.x - hero.x) * hero.dir > -25; }
  function attack() {
    if (hero.act > 0 || hero.dodge > 0) return;
    hero.action = "attack"; hero.act = .34;
    addEffect("vfx_metal_slash", hero.x + hero.dir * 45, floor - hero.y - 65, hero.dir, .25, 105);
    if (near(115)) damage(9);
  }
  function guard() {
    if (hero.dodge > 0) return;
    hero.action = "parry"; hero.act = .4; hero.guard = .4;
    addEffect("vfx_metal_parry", hero.x + hero.dir * 37, floor - hero.y - 70, hero.dir, .4, 90);
  }
  function skill(i) {
    if (paused || gallery || cooldowns[i] > 0 || hero.dodge > 0) return;
    const [label, name, cd, kind] = skillData[i];
    cooldowns[i] = cd; hero.action = kind === "parry" ? "parry" : "attack"; hero.act = .35;
    const x = hero.x + hero.dir * 40, y = floor - hero.y - 65;
    if (kind === "parry") guard();
    else if (kind === "slash") {
      addEffect(name, x, y, hero.dir, .35, 150); if (near(155)) damage(15);
    } else if (kind === "bolt") {
      addEffect(name, x, y, hero.dir, 1.1, 105, 540);
    } else if (kind === "burst") {
      const tx = clamp(hero.x + hero.dir * 135, 35, 1085);
      addEffect(name, tx, floor - 55, 1, .65, 150);
      if (enemy.hp > 0 && Math.abs(enemy.x - tx) < 90) damage(22);
    } else {
      if (near(kind === "bind" ? 360 : 420)) {
        enemy.bound = 1.8;
        addEffect(name, kind === "bind" ? enemy.x : (hero.x + enemy.x) / 2, floor - 60, hero.dir, 1.1, kind === "bind" ? 125 : Math.max(90, Math.abs(enemy.x - hero.x)));
        if (kind === "tether") enemy.x = hero.x + hero.dir * 85;
      } else addEffect(name, x, y, hero.dir, .5, 95);
    }
    announce(label);
  }
  function input(key) {
    if (paused || gallery) return;
    if (key === "w" || key === " ") {
      if (hero.y <= 0) hero.vy = 570;
    } else if (key === "shift") {
      if (hero.dodge <= 0) { hero.dodge = .28; hero.action = "dodge"; hero.act = .28; }
    } else if (key === "j") attack();
    else if (skillKeys.includes(key)) skill(skillKeys.indexOf(key));
  }
  window.addEventListener("keydown", e => {
    if (/^(INPUT|SELECT|BUTTON)$/.test(document.activeElement.tagName) && e.key === " ") return;
    const key = e.key.toLowerCase();
    if (["a","d","w"," ","shift","j",...skillKeys].includes(key) && !gallery) {
      e.preventDefault(); keys.add(key); if (!e.repeat) input(key);
    }
  });
  window.addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
  window.addEventListener("blur", () => keys.clear());
  function update(dt) {
    time += dt; messageTime -= dt;
    hero.act = Math.max(0, hero.act - dt); hero.guard = Math.max(0, hero.guard - dt);
    hero.dodge = Math.max(0, hero.dodge - dt);
    let move = Number(keys.has("d")) - Number(keys.has("a"));
    if (hero.dodge > 0) move = hero.dir * 3.4;
    else if (move) hero.dir = move;
    hero.x = clamp(hero.x + move * 205 * dt, 28, 1092);
    hero.vy -= 1450 * dt; hero.y = Math.max(0, hero.y + hero.vy * dt);
    if (!hero.y) hero.vy = 0;
    cooldowns = cooldowns.map(v => Math.max(0, v - dt));
    enemy.hit = Math.max(0, enemy.hit - dt); enemy.bound = Math.max(0, enemy.bound - dt);
    if (enemy.hp > 0 && hero.hp > 0) {
      enemy.dir = hero.x < enemy.x ? -1 : 1;
      const distance = Math.abs(hero.x - enemy.x);
      if (enemy.wind > 0) {
        enemy.wind -= dt;
        if (enemy.wind <= 0) {
          if (distance < 100 && hero.y < 48) {
            if (hero.guard > 0 || hero.dodge > 0) { enemy.hit = .3; announce("Defense successful"); }
            else { hero.hp = Math.max(0, hero.hp - 12); announce(hero.hp ? "Hit" : "Challenge ended. Please reset."); }
          }
          enemy.wait = 1.1;
        }
      } else if (enemy.bound <= 0) {
        enemy.wait -= dt;
        if (distance > 70) enemy.x += enemy.dir * 85 * dt;
        if (distance < 92 && enemy.wait <= 0) enemy.wind = .65;
      }
    }
    for (const fx of effects) {
      const previous = fx.x;
      fx.life -= dt; fx.x += fx.velocity * fx.dir * dt;
      if (fx.velocity && enemy.hp > 0 && Math.min(previous, fx.x) - 35 < enemy.x && Math.max(previous, fx.x) + 35 > enemy.x) {
        damage(18); fx.life = 0;
        addEffect("vfx_fire_burst", enemy.x, floor - 60, 1, .4, 100);
      }
    }
    effects = effects.filter(f => f.life > 0 && f.x > -200 && f.x < 1320);
  }
  function sprite(name, frame, x, bottom, height, dir) {
    const a = assets[name], im = images[name];
    if (!a || !im || !im.complete || !im.naturalWidth) return;
    const [sx, sy, sw, sh] = a.frames[frame % a.frames.length];
    const width = height * sw / sh;
    ctx.save(); ctx.translate(x, bottom); ctx.scale(dir, 1);
    ctx.drawImage(im, sx, sy, sw, sh, -width / 2, -height, width, height); ctx.restore();
  }
  function effect(f) {
    const a = assets[f.name], im = images[f.name];
    if (!a || !im || !im.naturalWidth) return;
    const [sx, sy, sw, sh] = a.frames[0];
    const w = f.size, h = w * sh / sw;
    ctx.save(); ctx.globalAlpha = Math.min(1, f.life / f.max * 3);
    ctx.translate(f.x, f.y); ctx.scale(f.dir, 1);
    ctx.drawImage(im, sx, sy, sw, sh, -w/2, -h/2, w, h); ctx.restore();
  }
  function scenery() {
    const sky = ctx.createLinearGradient(0, 0, 0, floor);
    sky.addColorStop(0, "#1a3340"); sky.addColorStop(1, "#658078");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1120, 490);
    ctx.fillStyle = "#d3d9ae"; ctx.beginPath(); ctx.arc(890, 87, 38, 0, Math.PI * 2); ctx.fill();
    for (let layer = 0; layer < 3; layer++) {
      ctx.fillStyle = ["#435e61", "#354e50", "#293e42"][layer];
      ctx.beginPath(); ctx.moveTo(0, floor);
      for (let x = 0; x <= 1140; x += 20) {
        const y = 240 + layer * 34 + Math.sin(x * (.009 + layer * .003) + layer * 2) * (45 - layer * 7) + Math.cos(x * .025 + layer) * 12;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(1120, floor); ctx.fill();
    }
    ctx.fillStyle = "#26332e"; ctx.fillRect(0, floor, 1120, 95);
    ctx.fillStyle = "#729270"; ctx.fillRect(0, floor, 1120, 5);
    ctx.strokeStyle = "#37473d"; ctx.lineWidth = 2;
    for (let x = 0; x < 1120; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, floor + 10); ctx.lineTo(x + 13, floor + 28); ctx.lineTo(x + 42, floor + 34); ctx.stroke();
    }
  }
  function bar(x, y, hp, label, color) {
    ctx.fillStyle = "#eaf2eb"; ctx.font = "15px system-ui"; ctx.fillText(label + "  " + hp + "/100", x, y);
    ctx.fillStyle = "#172528"; ctx.fillRect(x, y + 8, 200, 9);
    ctx.fillStyle = color; ctx.fillRect(x, y + 8, hp * 2, 9);
  }
  function draw() {
    scenery();
    for (const p of [hero, enemy]) {
      ctx.fillStyle = "#18282788"; ctx.beginPath(); ctx.ellipse(p.x, floor + 2, 31, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    let state = hero.act > 0 ? (hero.action === "parry" ? "parry" : hero.action === "dodge" ? "dodge" : "attack") :
      hero.y > 0 ? "jump" : keys.has("a") || keys.has("d") ? "run" : "idle";
    if (hero.dodge > 0) ctx.globalAlpha = .65;
    sprite("player_" + state + "_sheet", Math.floor(time * (state === "idle" ? 5 : 13)), hero.x, floor - hero.y, 146, hero.dir);
    ctx.globalAlpha = 1;
    if (enemy.hp > 0) {
      const state = enemy.hit > 0 ? "hit" : enemy.wind > 0 ? "attack" : "idle";
      sprite("stone_guard_" + state + "_sheet", Math.floor(time * 8), enemy.x, floor, 158, -enemy.dir);
      if (enemy.wind > 0) {
        ctx.fillStyle = "#ffcf70"; ctx.font = "bold 26px system-ui"; ctx.fillText("!", enemy.x - 5, floor - 170);
      }
      if (enemy.bound > 0) effect({name:"vfx_wood_bind", x:enemy.x, y:floor - 65, dir:1, size:110, life:1, max:1});
    }
    effects.forEach(effect);
    bar(22, 28, hero.hp, t("Hero"), "#80dca4"); bar(898, 28, enemy.hp, t("Stone Guard"), "#e8aa68");
    if (messageTime > 0) {
      ctx.font = "16px system-ui"; ctx.textAlign = "center"; ctx.fillStyle = "#f4e5b9"; ctx.fillText(t(message), 560, 48); ctx.textAlign = "left";
    }
    if (paused) { ctx.fillStyle = "#10191daa"; ctx.fillRect(0, 0, 1120, 490); ctx.fillStyle = "white"; ctx.font = "28px system-ui"; ctx.textAlign = "center"; ctx.fillText(t("Paused"), 560, 245); ctx.textAlign = "left"; }
    $("status").textContent = paused ? t("Paused") : messageTime > 0 ? t(message) : t("Combat in progress");
    document.querySelectorAll(".cool").forEach((el, i) => el.style.width = (cooldowns[i] / skillData[i][2] * 100) + "%");
  }
  function loop(stamp) {
    const dt = Math.min(.035, (stamp - (last || stamp)) / 1000); last = stamp;
    if (!paused && !gallery) update(dt);
    if (!gallery) draw();
    requestAnimationFrame(loop);
  }
  function renderSkills() {
    $("skills").replaceChildren();
    const icon = images.skill_icons_core_sheet;
    skillData.forEach(([label], i) => {
      const button = document.createElement("button");
      button.className = "skill";
      const art = document.createElement("canvas"); art.width = art.height = 64;
      const c = art.getContext("2d");
      if (icon && icon.naturalWidth) {
        const iconIndex = [1, 4, 5, 2, 3][i];
        const [x,y,w,h] = assets.skill_icons_core_sheet.frames[iconIndex];
        const scale = Math.min(60/w, 60/h);
        c.drawImage(icon, x,y,w,h,(64-w*scale)/2,(64-h*scale)/2,w*scale,h*scale);
      }
      const title = document.createElement("strong"); title.textContent = t(label);
      const key = document.createElement("small"); key.textContent = skillKeys[i].toUpperCase() + " · " + t("Skill") + " " + (i+1);
      const cool = document.createElement("div"); cool.className = "cool";
      button.append(art,title,key,cool);
      button.addEventListener("click", () => { skill(i); button.blur(); });
      $("skills").append(button);
    });
  }
  let selected = "";
  function inspect(name) {
    selected = name;
    const a = assets[name];
    $("assetTitle").removeAttribute("data-i18n");
    $("assetTitle").textContent = name;
    document.querySelectorAll("#assetList button").forEach(b => b.classList.toggle("active", b.dataset.name === name));
    const preview = $("preview");
    preview.replaceChildren();
    const wrap = document.createElement("div"); wrap.className = "imageWrap";
    const img = document.createElement("img"); img.src = a.url; img.alt = name;
    const overlay = document.createElement("div"); overlay.className = "gridOverlay";
    for (let y=0;y<a.grid[1];y++) for (let x=0;x<a.grid[0];x++) {
      const cell = document.createElement("i");
      Object.assign(cell.style,{left:(x*100/a.grid[0])+"%",top:(y*100/a.grid[1])+"%",width:(100/a.grid[0])+"%",height:(100/a.grid[1])+"%"});
      overlay.append(cell);
    }
    wrap.append(img,overlay); preview.append(wrap); updatePreview();
    updateAssetInfo();
  }
  function updateAssetInfo() {
    if (!selected) return;
    const a = assets[selected];
    $("assetInfo").textContent = a.size.join(" × ") + " px · " + a.grid.join(" × ") + " " + t("crop layout") + " · " + t("Crop guides use an equal grid. Check for neighboring artwork.");
  }
  function updatePreview() {
    $("preview").className = "preview " + $("background").value;
    const overlay = $("preview").querySelector(".gridOverlay");
    if (overlay) overlay.hidden = !$("grid").checked || (selected && assets[selected].grid[0] === 1);
  }
  Object.keys(assets).forEach(name => {
    const button = document.createElement("button"); button.textContent = name; button.dataset.name = name;
    button.addEventListener("click", () => inspect(name)); $("assetList").append(button);
  });
  function tab(showGallery) {
    gallery = showGallery; keys.clear();
    $("playPanel").hidden = gallery; $("galleryPanel").hidden = !gallery;
    $("playTab").classList.toggle("active", !gallery); $("galleryTab").classList.toggle("active", gallery);
    if (gallery && !selected) inspect(Object.keys(assets)[0]);
  }
  $("playTab").onclick = () => tab(false);
  $("galleryTab").onclick = () => tab(true);
  $("background").onchange = updatePreview; $("grid").onchange = updatePreview;
  function updatePause() { $("pause").textContent = t(paused ? "Resume" : "Pause"); }
  $("pause").onclick = () => { paused = !paused; keys.clear(); updatePause(); $("pause").blur(); };
  $("reset").onclick = () => { paused = false; updatePause(); reset(); $("reset").blur(); };
  $("language").onclick = () => {
    language = language === "en" ? "zh" : "en";
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    document.title = language === "zh" ? "五行录 · 技能素材测试" : "Five Elements Chronicles · Sprite Lab";
    $("language").textContent = language === "zh" ? "English" : "中文";
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    $("tabs").setAttribute("aria-label", t("Playtest modes"));
    canvas.setAttribute("aria-label", t("Side-scrolling combat scene"));
    updatePause(); updateAssetInfo();
    if (skillsReady) renderSkills();
    $("language").blur();
  };
  reset();
  let failed = [];
  Promise.all(Object.entries(assets).map(([name,a]) => new Promise(resolve => {
    const im = new Image(); images[name] = im;
    im.onload = resolve; im.onerror = () => { failed.push(name); resolve(); }; im.src = a.url;
  }))).then(() => {
    $("loading").hidden = true;
    if (failed.length) announce("Some assets failed to load: " + failed.join(", "));
    skillsReady = true; renderSkills(); requestAnimationFrame(loop);
  });
})();
