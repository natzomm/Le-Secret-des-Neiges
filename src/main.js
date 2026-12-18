import { revised } from "./investigations.js";
import {
  investigationAction,
  writeEntry,
  entryKey,
} from "./investigation-actions.js";
import { AudioGarden } from "./audio.js";
import { settings, persist, previous, newGame } from "./state.js";
import {
  cfg,
  npcs,
  faces,
  lines,
  places,
  decor,
  kitchen,
  freshBoards,
  puzzles,
} from "./data.js";
import { canPlay, solution, slide, rocks, turn, toggle } from "./logic.js";
import {
  width as W,
  height as H,
  doors,
  destinations,
  village,
  interior,
  walkable,
  route,
} from "./scenes.js";
import { render, landscape, preload, marker } from "./render.js";
import { board } from "./puzzles.js";
import { display, hud, context, showCode, $ } from "./ui.js";
const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
const now = () => performance.now() / 1000;
const keys = [
  ["ArrowUp", "z", "w"],
  ["ArrowRight", "d"],
  ["ArrowDown", "s"],
  ["ArrowLeft", "q", "a"],
];
const short = { i: "inventory", m: "map", c: "journal" };
const target = (s, o) => Math.hypot(s.x - o.ax, s.y - o.ay);
class Game {
  constructor() {
    this.canvas = $("#scene");
    this.ctx = this.canvas.getContext("2d", { alpha: false });
    this.sound = new AudioGarden(settings);
    this.stack = [];
    this.keys = new Set();
    this.last = now();
    this.camera = {};
    this.transition = 0;
    this.touch = 0;
    this.cheer = 0;
    this.mode = "menu";
    this.objects = village;
    this.steps = [];
    this.stride = 0;
    this.land = landscape(village);
    this.resize();
    this.listen();
    this.draw();
    this.frame();
  }
  get count() {
    return this.save.done.filter((i) => i % 2).length;
  }
  quest() {
    const p = this.save;
    let j = (p.scene || this.area()) * 2;
    if (p.done.includes(j)) j++;
    return j < 14 && !p.done.includes(j)
      ? j
      : (Array.from({ length: 15 }, (_, i) => i).find(
          (i) => !p.done.includes(i),
        ) ?? 14);
  }
  area() {
    let min = Infinity,
      id = 0;
    for (let i = 0; i < 7; i++) {
      const [x, y] = doors[i],
        d = Math.hypot(x - this.save.x, y - this.save.y);
      if (d < min) {
        min = d;
        id = i;
      }
    }
    return id;
  }
  store() {
    if (this.save?.preview) return;
    if (!persist(this.save) && !this.warned) {
      this.toast("Sauvegarde indisponible dans ce navigateur.");
      this.warned = true;
    }
  }
  toast(message) {
    const el = $("#toast");
    el.innerText = message;
    el.classList.add("show");
    clearTimeout(this.timer);
    this.timer = setTimeout(() => el.classList.remove("show"), 3100);
  }
  draw(onlyBoard = false) {
    this.entryIndex = 0;
    this.sel = null;
    this.drag = null;
    this.ball = null;
    this.food = null;
    if (onlyBoard && this.mode === "puzzle")
      $("#board").innerHTML = board(this.arg, this.save);
    else display(this);
  }
  show(mode, arg, push = true) {
    if (push) this.stack.push([this.mode, this.arg]);
    this.mode = mode;
    this.arg = arg;
    this.keys.clear();
    if (mode !== "game") $("#toast").classList.remove("show");
    this.draw();
  }
  close() {
    if (this.mode === "success") {
      this.cheer = now() + 1.1;
      if (this.arg % 2) {
        const el = document.createElement("img");
        el.src = "assets/etoile.svg";
        el.className = "flystar";
        el.alt = "";
        $("#stage").append(el);
        el.addEventListener("animationend", () => el.remove());
      }
    }
    const [m, a] = this.stack.pop() || [this.save ? "game" : "menu"];
    this.show(m, a, false);
  }
  root(mode) {
    this.stack = [];
    this.show(mode, null, false);
  }
  start(p, intro) {
    this.save = p;
    this.setup();
    this.root("game");
    this.store();
    if (intro) this.show("intro");
    else if (p.end) this.show("ending");
  }
  setup() {
    this.objects = this.save.scene ? interior(this.save.scene) : village;
    this.sound.indoors = !!this.save.scene;
    this.focus = this.hover = this.auto = null;
    this.path = [];
    this.face = "front";
    this.moving = false;
    this.steps = [];
    this.cam(0, true);
    hud(this);
  }
  resize() {
    this.w = innerWidth;
    this.h = innerHeight;
    this.dpr = Math.min(devicePixelRatio, 1.5);
    this.scale = Math.min(this.w / 1440, this.h / 810);
    this.canvas.width = this.w * this.dpr;
    this.canvas.height = this.h * this.dpr;
    $("#stage").style.setProperty("--s", this.scale);
    if (this.save) this.cam(0, true);
  }
  cam(dt, snap = false) {
    const p = this.save,
      c = this.camera;
    const z = p.scene
      ? this.scale
      : Math.max(
          this.w / W,
          this.h / H,
          Math.max(this.w / 1440, this.h / 810) * p.zoom,
        );
    const a = snap ? 1 : 1 - Math.exp(-dt * 7);
    c.z = snap ? z : c.z + (z - c.z) * a;
    const x = p.scene ? 720 : p.x,
      y = p.scene ? 405 : p.y - 131;
    c.x = snap ? x : c.x + (x - c.x) * a;
    c.y = snap ? y : c.y + (y - c.y) * a;
    c.dx = clamp(
      this.w / 2 - c.x * c.z,
      p.scene ? 0 : this.w - W * c.z,
      p.scene ? this.w : 0,
    );
    c.dy = clamp(
      this.h / 2 - c.y * c.z,
      p.scene ? 0 : this.h - H * c.z,
      p.scene ? this.h : 0,
    );
  }
  marked(o) {
    const p = this.save;
    if (this.opening || (p.end && p.scene === 7)) return false;
    if (o.id.startsWith("find")) return !p.found.includes(+o.id.at(-1));
    if (o.id.startsWith("note")) return !p.notes.includes(+o.id.at(-1));
    if (o.id.startsWith("p")) return !p.done.includes(+o.id.slice(1));
    return o.id !== "stall" || o === this.hover;
  }
  walk(x, y, o) {
    if (this.busy) return;
    this.path = route(this.save.scene, this.objects, this.save, { x, y });
    this.auto = o;
  }
  goto(i) {
    const o = this.objects.find((o) => o.id === destinations[i]);
    this.walk(o.ax, o.ay, o);
  }
  enter(i, go) {
    if (this.busy) return;
    this.busy = true;
    this.keys.clear();
    this.sound.play("door");
    const p = this.save,
      old = p.scene;
    this.door = "door" + i;
    this.transition = now() + 0.82;
    setTimeout(() => {
      p.scene = i;
      const [x, y] = i ? [720, 674] : [doors[old][0] - 66, doors[old][1] + 50];
      p.x = x;
      p.y = y;
      this.setup();
      this.store();
      this.door = null;
      this.toast(i ? places[i] : places[0]);
    }, 460);
    setTimeout(() => {
      this.busy = false;
      if (go != null) this.goto(go);
    }, 840);
  }
  enterCode(key) {
    if (key === "check") {
      if (this.arg.length < 4)
        return showCode(this.arg.length, "Entre les quatre chiffres.");
      if (this.arg !== "6767") {
        this.arg = "";
        return showCode(0, "Code incorrect. Réessaie.");
      }
      const gift = interior(7).find((o) => o.id === "gift");
      this.start({
        ...newGame(previous()?.hero ?? 0),
        preview: true,
        scene: 7,
        x: gift.ax,
        y: gift.ay,
        done: puzzles.map((_, i) => i),
      });
      context(this);
      return this.reveal();
    }
    if (key === "erase") this.arg = this.arg.slice(0, -1);
    else if (/^\d$/.test(key) && this.arg.length < 4) this.arg += key;
    showCode(this.arg.length);
  }
  reveal() {
    if (this.busy) return;
    this.busy = true;
    this.opening = now();
    this.keys.clear();
    this.face = "side";
    this.left = false;
    this.sound.play("gift");
    setTimeout(() => {
      this.opening = 0;
      this.busy = false;
      this.save.end = true;
      this.store();
      this.show("ending");
    }, 2780);
  }
  talk(name, line, pic, cta = "Continuer") {
    this.show("dialog", { name, line, pic, cta });
  }
  interact(o) {
    if (!o || this.busy || this.mode !== "game") return;
    this.path = [];
    this.auto = null;
    this.touch = now() + 0.32;
    const p = this.save,
      id = o.id,
      n = +id.replace(/\D/g, "");
    this.sound.play("tap");
    if (id === "exit") return this.enter(0);
    if (id === "gift") return this.reveal();
    if (id === "map") return this.show("map");
    if (id === "stall")
      return this.talk(
        "Le marchand de cacao",
        "Chocolat chaud offert à toute personne qui ramène la neige dans ses bottes. Oui, même toi.",
        "o9",
      );
    if (id === "fox" || id === "deer")
      return this.talk(
        o.label,
        id === "fox"
          ? "Le vert me donne un teint d’épinard. Ce n’est pas ma lanterne."
          : "Louve garde l’entrée de la clairière. Parle-lui, elle connaît tous les sentiers.",
        o.key,
      );
    if (id.startsWith("door")) {
      if (n !== 7 || p.done.includes(14)) return this.enter(n);
      if (this.count < 7)
        return this.talk(
          "Le chalet est fermé",
          "Il manque encore " +
            (7 - this.count) +
            " fragment" +
            (this.count === 6 ? "" : "s") +
            " à l’étoile. Les habitants du village ont peut-être vu où ils sont tombés.",
          "m4",
        );
      return this.openPuzzle(14);
    }
    if (id.startsWith("find")) {
      const fresh = !p.found.includes(n);
      if (fresh) {
        p.found.push(n);
        this.store();
        this.sound.play("item");
      }
      return this.talk(
        decor[n][0],
        (fresh
          ? "Une boule pour le sapin ! " + p.found.length + " / 4\n"
          : "") +
          "Un mot est accroché au ruban. « " +
          decor[n][2] +
          " »",
        o.key,
      );
    }
    if (id.startsWith("note")) {
      if (!p.notes.includes(n)) {
        p.notes.push(n);
        this.store();
      }
      return this.talk("Un mot de Basile", kitchen[n], "a9");
    }
    if (id.startsWith("npc")) {
      return this.talk(
        npcs[n],
        lines[n][
          p.done.includes(n * 2 + 1) ? 2 : p.done.includes(n * 2) ? 1 : 0
        ],
        o.key,
      );
    }
    if (id === "tree") return this.openPuzzle(p.done.includes(0) ? 1 : 0);
    if (id === "p12" && !p.metWolf) {
      p.metWolf = true;
      this.store();
      this.openPuzzle(12);
      return this.talk("Louve", lines[6][0], "a12", "Aider les gardiens");
    }
    this.openPuzzle(n);
  }
  openPuzzle(i) {
    const p = this.save;
    if (p.done.includes(i)) {
      const j = i >> 1;
      return this.talk(
        npcs[j],
        lines[j][p.done.includes(j * 2 + 1) ? 2 : 1],
        "a" + faces[j],
      );
    }
    if (!canPlay(p.done, i))
      return this.talk(npcs[i >> 1], lines[i >> 1][0], "a" + faces[i >> 1]);
    if (!p.seen.includes(i)) p.seen.push(i);
    this.store();
    this.show("puzzle", i);
  }
  finish() {
    const i = this.arg,
      p = this.save;
    if (
      p.done.includes(i) ||
      !canPlay(p.done, i) ||
      !solution(i, p.boards[i], cfg)
    )
      return false;
    p.done.push(i);
    this.store();
    this.close();
    hud(this);
    if (i === 5) {
      this.busy = true;
      this.screening = now();
      this.sound.play("item");
      setTimeout(() => {
        this.busy = false;
        this.screening = 0;
        this.cheer = now() + 1.3;
        this.sound.play("fragment");
        this.show("success", 5);
      }, 2900);
      return true;
    }
    this.cheer = now() + 1.3;

    this.sound.play(i % 2 ? "fragment" : "win");
    if (i === 14) {
      this.enter(7);
      return true;
    }
    this.show("success", i);
    return true;
  }
  move(a, b) {
    if (a === b || this.mode !== "puzzle") return;
    const curr = this.save.boards[this.arg];
    const arr = this.arg === 5 ? curr.seats : curr;
    [arr[a], arr[b]] = [arr[b], arr[a]];
    this.sound.play("item");
    this.store();
    if (this.arg === 4 && this.finish()) return;
    this.draw(true);
  }
  hang(ball, branch) {
    if (
      ball == null ||
      this.mode !== "puzzle" ||
      this.arg !== 0 ||
      !this.save.found.includes(ball)
    )
      return;
    const b = this.save.boards[0];
    if (b.includes(ball)) return;
    b[branch] = ball;
    this.store();
    this.sound.play("item");
    if (!this.finish()) this.draw(true);
  }
  puzzle(action, n) {
    const i = this.arg,
      p = this.save,
      boards = p.boards,
      b = boards[i];
    if (revised.includes(i)) {
      $("#toast").classList.remove("show");
      return investigationAction(this, action, n);
    }
    if (action === "verify") {
      if (!this.finish()) {
        this.sound.play("soft");
        this.toast(
          ["La serrure résiste encore.", "Un détail reste à ajuster."][
            i === 14 ? 0 : 1
          ],
        );
      }
      return;
    }
    if (action === "reset") boards[i] = freshBoards()[i];
    if (action === "date") boards[i] = n;
    if (action === "wire") b[n] = turn(b[n]);
    if (action === "light") boards[i] = toggle(b, n);
    if (action === "caesar") boards[i] = (b + n + 26) % 26;
    if (action === "up" || action === "down") {
      const digits = b;
      digits[n] = (digits[n] + (action === "up" ? 1 : 9)) % 10;
    }
    if (action === "slide") {
      const to = slide(b, n, rocks);
      if (to === b) return;
      this.busy = true;
      this.sound.play("ice");
      const node = $(".skate");
      node.style.left = (to % 9) * 43 + "px";
      node.style.top = Math.floor(to / 9) * 43 + "px";
      setTimeout(() => {
        this.busy = false;
        boards[i] = to;
        this.store();
        if (!this.finish()) this.draw(true);
      }, 260);
      return;
    }
    if ([8, 9].includes(i) && this.finish()) return;
    this.store();
    this.draw(true);
  }
  act(cmd) {
    if (!cmd || this.busy) return;
    this.sound.start();
    this.sound.play("tap");
    const [action, value] = cmd.split(":"),
      n = Number(value),
      p = this.save;
    switch (action) {
      case "new":
        return this.show(previous() ? "confirm" : "choose");
      case "replace":
        this.close();
        return this.show("choose");
      case "pick":
        return this.start(newGame(n), true);
      case "continue":
        return this.start(previous(), false);
      case "secret":
        if (this.mode === "credits") this.show("secret", "");
        return;
      case "code":
        if (this.mode === "secret") this.enterCode(value);
        return;
      case "home":
        this.store();
        this.save = null;
        this.sound.indoors = false;
        this.root("menu");
        return;
      case "close":
        return this.close();
      case "audio":
        settings.muted = !settings.muted;
        this.sound.update();
        this.store();
        this.draw();
        return;
      case "full":
        (document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
        ).catch(() => this.toast("Plein écran indisponible"));
        return;
      case "settings":
      case "credits":
      case "pause":
      case "map":
      case "help":
      case "journal":
      case "inventory":
        return this.show(action);
      case "inspect":
        return this.show(action, n);
      case "go":
        this.root("game");
        if (p.scene) return this.enter(0, n);
        return this.goto(n);
      case "hint":
        p.hints[n] ||= 1;
        this.store();
        return this.show("hint", n);
      case "more":
        p.hints[this.arg] = Math.min(3, p.hints[this.arg] + 1);
        this.store();
        return this.draw();
      case "replay":
        this.root("game");
        return this.reveal();
      default:
        if (this.mode === "puzzle") this.puzzle(action, n);
    }
  }
  hit(ev) {
    const { z, dx, dy } = this.camera,
      x = (ev.clientX - dx) / z,
      y = (ev.clientY - dy) / z;
    let choose,
      score = Infinity;
    for (const o of this.objects) {
      if (!o.id) continue;
      const [mx, my] = marker(o),
        dist = Math.hypot(x - mx, y - my);
      if (dist <= 25 && this.marked(o)) return { x, y, o };
      if (
        o.area
          ? Math.hypot(x - o.x, y - o.y) < o.area
          : Math.abs(x - o.x) < Math.max(31, o.h * (o.house ? 0.46 : 0.39)) &&
            y <= o.y + 7 &&
            y > o.y - o.h
      ) {
        const d = Math.hypot(x - o.x, y - o.y + o.h / 2);
        if (d < score) {
          score = d;
          choose = o;
        }
      }
    }
    return { x, y, o: choose };
  }
  listen() {
    addEventListener("resize", () => this.resize());
    addEventListener("pagehide", () => this.store());
    addEventListener("blur", () => {
      this.keys.clear();
      this.store();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.sound.ac?.suspend();
      else this.sound.ac?.resume();
    });
    addEventListener("keyup", (e) =>
      this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key),
    );
    addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey || this.busy) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === "Escape" && !e.repeat) {
        if (this.mode === "game") this.act("pause");
        else if (this.mode === "ending") this.act("home");
        else if (this.stack.length) this.close();
        return;
      }
      if (this.mode === "secret") {
        const digit = /^\d$/.test(k) ? k : /^Digit(\d)$/.exec(e.code)?.[1];
        const key = digit ?? { Backspace: "erase", Enter: "check" }[k];
        if (key && !(k === "Enter" && e.target.matches('[data-do="close"]'))) {
          e.preventDefault();
          if (!e.repeat) this.act("code:" + key);
        }
        return;
      }
      if (
        this.mode === "puzzle" &&
        revised.includes(this.arg) &&
        entryKey(this, e)
      )
        return;
      const d = keys.findIndex((a) => a.includes(k));
      if (this.mode === "game") {
        if (d !== -1) {
          e.preventDefault();
          this.sound.start();
          this.path = [];
          this.auto = null;
          this.keys.add(k);
          this.hover = null;
        } else if (!e.repeat && short[k]) this.act(short[k]);
        else if (k === "e" && !e.repeat) this.interact(this.focus);
      } else if (this.mode === "puzzle" && this.arg === 10 && d !== -1) {
        e.preventDefault();
        this.act("slide:" + d);
      } else if (
        (k === "Enter" || k === " ") &&
        ["dialog", "intro", "success"].includes(this.mode) &&
        !e.repeat
      ) {
        e.preventDefault();
        this.close();
      } else if (k === "c" && this.mode === "puzzle") this.act("journal");
      else if (short[k] === this.mode && !e.repeat) this.close();
    });
    this.canvas.addEventListener(
      "wheel",
      (e) => {
        if (this.mode === "game" && !this.save.scene) {
          e.preventDefault();
          this.save.zoom = clamp(
            this.save.zoom - Math.sign(e.deltaY) * 0.08,
            0.82,
            1.38,
          );
          this.store();
        }
      },
      { passive: false },
    );
    this.canvas.addEventListener("pointermove", (ev) => {
      if (this.mode !== "game") return;
      this.hover = this.hit(ev).o;
      this.canvas.style.cursor = this.hover ? "pointer" : "default";
    });
    this.canvas.addEventListener("click", (ev) => {
      if (this.mode !== "game") return;
      const { x, y, o } = this.hit(ev);
      this.sound.start();
      if (o) this.walk(o.ax, o.ay, o);
      else if (walkable(this.save.scene, this.objects, x, y)) this.walk(x, y);
    });
    document.addEventListener("focusin", (e) => {
      if (e.target.dataset.entry) {
        this.entryIndex = +e.target.dataset.index;
        e.target.select();
      }
    });
    document.addEventListener("input", (e) => {
      if (e.target.dataset.entry) return writeEntry(this, e.target);
      const v = e.target.dataset.volume;
      if (!v) return;
      settings[v] = e.target.value / 100;
      this.sound.update();
      this.store();
      e.target.nextElementSibling.value = e.target.value + " %";
    });
    const dragEl = (e) =>
      e.target.closest("[data-slot],[data-ball],[data-food]");
    document.addEventListener("dragstart", (e) => {
      const el = dragEl(e);
      if (!el) return;
      this.drag = el.dataset;
      e.dataTransfer.setData("text/plain", "objet");
      e.dataTransfer.effectAllowed = "move";
    });
    document.addEventListener("dragover", (e) => {
      if (this.drag) e.preventDefault();
    });
    document.addEventListener("drop", (e) => {
      e.preventDefault();
      const node = e.target.closest("[data-slot],[data-target],[data-pan]");
      if (!this.drag || !node) return;
      const { slot, ball, food } = this.drag;
      this.drag = null;
      if (
        food != null &&
        node.dataset.pan != null &&
        this.mode === "puzzle" &&
        this.arg === 6
      ) {
        this.food = +food;
        return this.act("pan:" + node.dataset.pan);
      }
      if (slot != null && node.dataset.slot != null)
        this.move(+slot, +node.dataset.slot);
      if (ball != null && node.dataset.target != null)
        this.hang(+ball, +node.dataset.target);
    });
    document.addEventListener("dragend", () => (this.drag = null));
    document.addEventListener("click", (e) => {
      const el = e.target.closest("button");
      if (!el || this.busy) return;
      const { do: cmd, slot, ball, target } = el.dataset;
      if (cmd) return this.act(cmd);
      if (slot != null) {
        if (this.sel != null && this.sel !== +slot)
          return this.move(this.sel, +slot);
        this.sel = this.sel == null ? +slot : null;
        el.classList.toggle("chosen", this.sel != null);
      }
      if (ball != null) {
        this.ball = +ball;
        document
          .querySelectorAll(".item")
          .forEach((item) => item.classList.toggle("chosen", item === el));
      }
      if (target != null) this.hang(this.ball, +target);
    });
  }
  update(dt, t) {
    const p = this.save;
    let dx = 0,
      dy = 0;
    const pressed = (idx) => keys[idx].some((k) => this.keys.has(k));
    dx = +pressed(1) - pressed(3);
    dy = +pressed(2) - pressed(0);
    let speed = (p.scene ? 312 : 286) * dt;
    if (this.path.length) {
      const goal = this.path[0];
      dx = goal.x - p.x;
      dy = goal.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (speed >= dist) {
        speed = dist;
        this.path.shift();
      }
    }
    const moving = !!(dx || dy);
    if (moving) {
      this.left = dx < 0;
      this.face = dx ? "side" : dy < 0 ? "up" : "front";
      const norm = speed / Math.hypot(dx, dy),
        x = p.x + dx * norm,
        y = p.y + dy * norm;
      const free = (x, y) => walkable(p.scene, this.objects, x, y);
      if (this.path.length || free(x, y)) {
        p.x = x;
        p.y = y;
      } else if (dx && free(x, p.y)) p.x = x;
      else if (dy && free(p.x, y)) p.y = y;
      this.stride += speed * 0.059;
      if (!this.stepTime || t - this.stepTime > 0.225) {
        this.sound.play("step");
        this.stepTime = t;
        this.steps.push([p.x + (this.steps.length % 2 ? 7 : -7), p.y, t]);
        this.steps = this.steps.filter((v) => t - v[2] < 4);
      }
      if (!this.laststore || t - this.laststore > 1) {
        this.store();
        this.laststore = t;
      }
    } else if (this.moving) this.store();
    this.moving = moving;
    if (!this.path.length && this.auto) {
      this.store();
      const o = this.auto;
      this.auto = null;
      if (target(p, o) < 85) this.interact(o);
      else this.toast("Approche-toi un peu plus.");
    }
    this.focus = null;
    let best = p.scene ? 126 : 89;
    for (const o of this.objects)
      if (o.id) {
        let d = target(p, o);
        if (!o.house && !o.area)
          d = Math.min(d, Math.hypot(p.x - o.x, p.y - o.y));
        if (d < best) {
          best = d;
          this.focus = o;
        }
      }
    context(this);
  }
  frame() {
    const t = now(),
      dt = Math.min(0.05, t - this.last);
    this.last = t;
    if (this.mode === "game" && !this.busy) this.update(dt, t);
    else this.moving = false;
    if (this.save) this.cam(dt);
    const rate =
      this.mode === "game" ||
      this.mode === "menu" ||
      this.cheer > t ||
      this.transition > t
        ? 0
        : 1 / 18;
    if (!this.painted || t - this.painted >= rate) {
      render(this, t);
      this.painted = t;
    }
    requestAnimationFrame(() => this.frame());
  }
}
document.title = cfg.titre;
Promise.all([preload(), document.fonts.ready])
  .then(() => new Game())
  .catch((e) => {
    console.error(e);
    $("#overlay").textContent =
      "Impossible de charger le village. Vérifie le dossier assets.";
  });
