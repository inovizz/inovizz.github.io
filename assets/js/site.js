(function () {
  'use strict';

  /* ---------- Nav: background on scroll + active section ---------- */
  var nav = document.querySelector('[data-nav]');
  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 24); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if ('IntersectionObserver' in window) {
    var links = {};
    document.querySelectorAll('.nav nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = links[e.target.id];
        if (a) a.classList.toggle('is-active', e.isIntersecting);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- 3D knowledge graph (canvas, no dependencies) ---------- */
  var canvas = document.getElementById('graph');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var N = [
    // products
    { id: 'kfab', label: 'KFAB', kind: 'product', r: 13, title: 'Knowledge Fabric (KFAB)', desc: 'Enterprise knowledge and context platform for AI agents. Led it from accelerator to production product in customer environments.' },
    { id: 'art', label: 'ART', kind: 'product', r: 10, title: 'AI Reverse Engineering Tool', desc: 'Turns legacy codebases (COBOL, VB6, Java, Python) into requirements, specs and dependency maps.' },
    { id: 'raven', label: 'RAVEN', kind: 'product', r: 10, title: 'RAVEN', desc: 'AI security platform: 10+ scanners, LLM red-teaming and governed, agent-driven remediation.' },
    { id: 'noc', label: 'Dark NOC', kind: 'product', r: 10, title: 'Dark NOC & AIOps', desc: 'Agents for incident investigation, root-cause analysis and remediation. Presented at DTW Ignite 2025.' },
    { id: 'lmaa', label: 'LMAA', kind: 'product', r: 10, title: 'LMAA', desc: 'Enterprise GenAI architecture: retrieval, agentic workflows and orchestration, deployed on OpenShift.' },
    // techniques
    { id: 'kg', label: 'Knowledge graphs', kind: 'tech', r: 8, title: 'Knowledge graphs & ontologies', desc: 'Ontology-driven knowledge representation, GraphRAG and code property graphs.' },
    { id: 'agents', label: 'Agentic AI', kind: 'tech', r: 8, title: 'Agentic & multi-agent systems', desc: 'LangGraph, Deep Agents, orchestration and human-in-the-loop control.' },
    { id: 'rag', label: 'RAG', kind: 'tech', r: 7, title: 'Enterprise RAG', desc: 'Hybrid retrieval and agentic RAG over documents, code and operational data.' },
    { id: 'mcp', label: 'MCP', kind: 'tech', r: 6, title: 'Model Context Protocol', desc: 'MCP-based integrations that expose enterprise knowledge to agents.' },
    { id: 'code', label: 'Code analysis', kind: 'tech', r: 6, title: 'Code intelligence', desc: 'Static analysis plus LLM reasoning to understand large legacy systems.' },
    { id: 'sec', label: 'AppSec', kind: 'tech', r: 6, title: 'AI for application security', desc: 'Vulnerability analysis, red-teaming and AI-assisted fixes.' },
    { id: 'guard', label: 'Guardrails & HITL', kind: 'tech', r: 6, title: 'Governed AI', desc: 'Guardrails, evaluation, observability and human approval gates.' },
    { id: 'aiops', label: 'AIOps', kind: 'tech', r: 6, title: 'AIOps', desc: 'Knowledge-grounded operations across monitoring and ITSM systems.' },
    { id: 'py', label: 'Python', kind: 'tech', r: 8, title: 'Python', desc: '17 years of Python: FastAPI, Django, Flask, microservices and data pipelines.' },
    { id: 'neo', label: 'Neo4j', kind: 'tech', r: 5, title: 'Neo4j', desc: 'Graph storage behind knowledge and GraphRAG workloads.' },
    { id: 'k8s', label: 'Kubernetes', kind: 'tech', r: 5, title: 'Cloud-native delivery', desc: 'Kubernetes, OpenShift, Terraform and CI/CD across AWS, Azure and GCP.' },
    // people
    { id: 'practice', label: 'Python practice · 550', kind: 'people', r: 9, title: 'India Python practice', desc: 'Scaled from about 25 to 550 engineers as practice head since 2021.' },
    { id: 'genai', label: 'GenAI engineers · 250', kind: 'people', r: 7, title: 'GenAI capability', desc: 'Helped develop about 150 GenAI engineers; the wider skilled bench is about 250.' },
    { id: 'pycon', label: 'PyCon India', kind: 'people', r: 7, title: 'PyCon India', desc: 'Conference Chair 2023, co-organiser 2021 and 2018.' },
    { id: 'hydpy', label: 'HydPy', kind: 'people', r: 5, title: 'Hyderabad Python User Group', desc: 'Core member since 2016; Chair of PyConf Hyderabad 2022.' }
  ];
  var E = [
    ['kfab', 'kg'], ['kfab', 'rag'], ['kfab', 'mcp'], ['kfab', 'agents'], ['kfab', 'neo'], ['kfab', 'py'],
    ['art', 'code'], ['art', 'rag'], ['art', 'kg'],
    ['raven', 'sec'], ['raven', 'agents'], ['raven', 'kg'], ['raven', 'guard'],
    ['noc', 'aiops'], ['noc', 'agents'], ['noc', 'guard'],
    ['lmaa', 'agents'], ['lmaa', 'rag'], ['lmaa', 'neo'], ['lmaa', 'k8s'], ['lmaa', 'py'],
    ['practice', 'py'], ['practice', 'genai'], ['genai', 'agents'], ['genai', 'rag'],
    ['pycon', 'py'], ['pycon', 'hydpy'], ['hydpy', 'py'], ['code', 'py']
  ];

  var COLORS = {
    product: [117, 147, 255],
    tech: [20, 204, 204],
    people: [34, 197, 94],
    line: [59, 72, 93]
  };
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')'; }

  var byId = {};
  N.forEach(function (n) { byId[n.id] = n; n.adj = {}; n.adj[n.id] = true; });
  E.forEach(function (e) { byId[e[0]].adj[e[1]] = true; byId[e[1]].adj[e[0]] = true; });
  var edges = E.map(function (e) { return { a: byId[e[0]], b: byId[e[1]] }; });

  /* --- 3D force layout, seeded so it is identical on every visit --- */
  var seed = 11;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  (function layout3d() {
    N.forEach(function (n) {
      var u = rand() * 2 - 1, th = rand() * Math.PI * 2, rr = Math.sqrt(1 - u * u);
      var R = n.kind === 'product' ? 0.45 : 1;
      n.x = rr * Math.cos(th) * R; n.y = u * R; n.z = rr * Math.sin(th) * R;
      n.vx = n.vy = n.vz = 0;
    });
    var K = 0.62;
    for (var it = 0; it < 600; it++) {
      var t = 1 - it / 600;
      for (var i = 0; i < N.length; i++) for (var j = i + 1; j < N.length; j++) {
        var a = N[i], b = N[j];
        var dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
        var d2 = dx * dx + dy * dy + dz * dz + 1e-4, d = Math.sqrt(d2), f = (K * K) / d2 * 0.08;
        a.vx += dx / d * f; a.vy += dy / d * f; a.vz += dz / d * f;
        b.vx -= dx / d * f; b.vy -= dy / d * f; b.vz -= dz / d * f;
      }
      edges.forEach(function (e) {
        var a = e.a, b = e.b, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
        var d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-4, f = (d - K) * 0.08;
        a.vx += dx / d * f; a.vy += dy / d * f; a.vz += dz / d * f;
        b.vx -= dx / d * f; b.vy -= dy / d * f; b.vz -= dz / d * f;
      });
      N.forEach(function (n) {
        n.vx -= n.x * 0.02; n.vy -= n.y * 0.02; n.vz -= n.z * 0.02;
        n.x += n.vx * t; n.y += n.vy * t; n.z += n.vz * t;
        n.vx *= 0.6; n.vy *= 0.6; n.vz *= 0.6;
      });
    }
    // centre and normalise into a unit sphere
    var cx = 0, cy = 0, cz = 0;
    N.forEach(function (n) { cx += n.x; cy += n.y; cz += n.z; });
    cx /= N.length; cy /= N.length; cz /= N.length;
    var maxR = 0;
    N.forEach(function (n) { n.x -= cx; n.y -= cy; n.z -= cz; maxR = Math.max(maxR, Math.hypot(n.x, n.y, n.z)); });
    // keep the force layout's directions, but place nodes on shells: products inside, the rest on the globe
    N.forEach(function (n) {
      var len = Math.hypot(n.x, n.y, n.z) || 1;
      var shell = n.kind === 'product' ? 0.5 + 0.25 * (len / maxR) : 0.86 + 0.14 * (len / maxR);
      n.x = n.x / len * shell; n.y = n.y / len * shell; n.z = n.z / len * shell;
    });
    // relax so no two nodes sit on top of each other
    for (var r = 0; r < 80; r++) {
      for (var i = 0; i < N.length; i++) for (var j = i + 1; j < N.length; j++) {
        var a = N[i], b = N[j], dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z, d = Math.hypot(dx, dy, dz) + 1e-4;
        if (d < 0.42) { var f = (0.42 - d) * 0.25; a.x += dx / d * f; a.y += dy / d * f; a.z += dz / d * f; b.x -= dx / d * f; b.y -= dy / d * f; b.z -= dz / d * f; }
      }
    }
  })();

  /* --- Ambient star dust gives the scene depth --- */
  var dust = [];
  for (var s = 0; s < 140; s++) {
    var u = rand() * 2 - 1, th = rand() * Math.PI * 2, rr = Math.sqrt(1 - u * u), R = 1.25 + rand() * 0.9;
    dust.push({ x: rr * Math.cos(th) * R, y: u * R, z: rr * Math.sin(th) * R, s: 0.4 + rand() * 1.1 });
  }

  /* --- Signal pulses that travel along edges --- */
  var pulses = [];
  function spawnPulse() {
    var e = edges[Math.floor(Math.random() * edges.length)];
    var fwd = Math.random() < 0.5;
    pulses.push({ e: e, from: fwd ? e.a : e.b, to: fwd ? e.b : e.a, t: 0, speed: 0.35 + Math.random() * 0.35 });
  }

  /* --- Camera state --- */
  var rotY = -0.6, rotX = 0.32, velY = reduceMotion ? 0 : 0.0016, velX = 0;
  var autoSpin = reduceMotion ? 0 : 0.0016;
  var targetY = null, targetX = null;
  var W = 0, H = 0, DPR = 1, scale = 1, CAM = 3.1;
  var hover = null, locked = null, dragging = false, lastPX = 0, lastPY = 0, dragDist = 0;
  var projected = [];

  function resize() {
    var box = canvas.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = box.width; H = box.height;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    scale = Math.min(W * 0.92, H * 1.05);
  }

  function project(p) {
    var cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
    var x = p.x * cy + p.z * sy;
    var z = -p.x * sy + p.z * cy;
    var y = p.y * cx - z * sx;
    z = p.y * sx + z * cx;
    var k = CAM / (CAM - z);           // perspective
    return { x: W / 2 + x * k * scale * 0.4, y: H / 2 + y * k * scale * 0.4, z: z, k: k };
  }

  function ring(axis, tilt, alpha) {
    ctx.beginPath();
    for (var i = 0; i <= 96; i++) {
      var a = (i / 96) * Math.PI * 2, p;
      var r = 1.08;
      if (axis === 'y') p = { x: Math.cos(a) * r, y: Math.sin(tilt) * Math.sin(a) * r, z: Math.cos(tilt) * Math.sin(a) * r };
      else p = { x: Math.cos(tilt) * Math.cos(a) * r, y: Math.sin(a) * r, z: Math.sin(tilt) * Math.cos(a) * r };
      var q = project(p);
      if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
    }
    ctx.strokeStyle = rgba(COLORS.tech, alpha);
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function depthAlpha(z) { return 0.25 + 0.75 * (z + 1) / 2; }   // z in [-1, 1]

  function active() { return locked || hover; }

  function draw(dt) {
    ctx.clearRect(0, 0, W, H);
    var focusId = active();
    var narrow = W < 560;

    // star dust
    dust.forEach(function (d) {
      var q = project(d);
      var a = Math.max(0, Math.min(1, (q.z + 2) / 4)) * 0.5;
      ctx.fillStyle = rgba(COLORS.tech, a * (focusId ? 0.5 : 1));
      ctx.beginPath(); ctx.arc(q.x, q.y, d.s * q.k * 0.8, 0, Math.PI * 2); ctx.fill();
    });

    // orbit rings
    ring('y', 0.2, 0.12);
    ring('x', 1.15, 0.08);
    ring('y', -1.0, 0.07);

    // project nodes
    projected = N.map(function (n) { var q = project(n); q.n = n; return q; });
    var P = {};
    projected.forEach(function (q) { P[q.n.id] = q; });

    // edges, back to front
    var es = edges.map(function (e) { return { e: e, z: (P[e.a.id].z + P[e.b.id].z) / 2 }; }).sort(function (a, b) { return a.z - b.z; });
    es.forEach(function (o) {
      var a = P[o.e.a.id], b = P[o.e.b.id];
      var on = focusId && (o.e.a.id === focusId || o.e.b.id === focusId);
      var base = depthAlpha(o.z);
      var alpha = focusId ? (on ? 0.95 : base * 0.12) : base * 0.75;
      if (on) {
        var g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        g.addColorStop(0, rgba(COLORS[o.e.a.kind], alpha));
        g.addColorStop(1, rgba(COLORS[o.e.b.kind], alpha));
        ctx.strokeStyle = g; ctx.lineWidth = 1.8;
      } else {
        ctx.strokeStyle = rgba(COLORS.line, alpha); ctx.lineWidth = 1;
      }
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });

    // pulses
    if (!reduceMotion) {
      if (pulses.length < (narrow ? 6 : 10) && Math.random() < 0.06) spawnPulse();
      pulses = pulses.filter(function (p) {
        p.t += p.speed * dt;
        if (p.t >= 1) return false;
        var a = P[p.from.id], b = P[p.to.id];
        var on = focusId && (p.from.id === focusId || p.to.id === focusId);
        if (focusId && !on) return true;
        var x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t, z = a.z + (b.z - a.z) * p.t;
        var k = CAM / (CAM - z), c = COLORS[p.to.kind === 'people' ? 'tech' : p.to.kind];
        var fade = Math.sin(p.t * Math.PI);
        var g = ctx.createRadialGradient(x, y, 0, x, y, 7 * k);
        g.addColorStop(0, rgba(c, 0.9 * fade * depthAlpha(z)));
        g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 7 * k, 0, Math.PI * 2); ctx.fill();
        return true;
      });
    }

    // nodes, back to front
    projected.slice().sort(function (a, b) { return a.z - b.z; }).forEach(function (q) {
      var n = q.n, c = COLORS[n.kind];
      var on = focusId ? !!byId[focusId].adj[n.id] : true;
      var isFocus = n.id === focusId;
      var da = depthAlpha(q.z);
      var alpha = on ? da : da * 0.18;
      var r = n.r * q.k * (narrow ? 0.8 : 1) * (isFocus ? 1.25 : 1);
      q.r = r;

      // glow
      if (n.kind !== 'tech' || isFocus) {
        var gr = r * (n.kind === 'product' ? 3.2 : 2.4);
        var g = ctx.createRadialGradient(q.x, q.y, r * 0.4, q.x, q.y, gr);
        g.addColorStop(0, rgba(c, 0.38 * alpha));
        g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, gr, 0, Math.PI * 2); ctx.fill();
      }

      if (n.kind === 'tech') {
        ctx.fillStyle = 'rgba(11,13,24,' + Math.min(1, alpha + 0.2).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = rgba(c, alpha); ctx.lineWidth = 2 * Math.max(0.7, q.k * 0.8);
        ctx.stroke();
      } else {
        // shaded sphere: highlight offset to the upper-left
        var sg = ctx.createRadialGradient(q.x - r * 0.35, q.y - r * 0.4, r * 0.1, q.x, q.y, r);
        sg.addColorStop(0, rgba([255, 255, 255], alpha));
        sg.addColorStop(0.35, rgba(c, alpha));
        sg.addColorStop(1, rgba([Math.round(c[0] * 0.55), Math.round(c[1] * 0.55), Math.round(c[2] * 0.6)], alpha));
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill();
      }

      if (isFocus) {
        ctx.strokeStyle = rgba(c, 0.6); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(q.x, q.y, r + 7, 0, Math.PI * 2); ctx.stroke();
      }

      // labels: products always; others when near the front or connected to focus
      var showLabel = n.kind === 'product' || (focusId ? on : q.z > (narrow ? 0.15 : -0.25));
      if (showLabel) {
        var la = focusId ? (on ? 1 : 0) : Math.max(0, Math.min(1, (q.z + 0.6) * 1.1));
        if (n.kind === 'product') la = Math.max(la, focusId ? (on ? 1 : 0.25) : 0.55);
        if (la > 0.02) {
          var fs = n.kind === 'product' ? Math.round(13.5 * Math.min(1.15, q.k)) : Math.round(11.5 * Math.min(1.1, q.k));
          ctx.font = (n.kind === 'product' ? '700 ' : '600 ') + fs + 'px ' + (n.kind === 'product' ? '"Source Sans 3", sans-serif' : '"Source Sans 3", sans-serif');
          ctx.textAlign = 'center'; ctx.textBaseline = 'top';
          var tx = q.x, ty = q.y + r + 6;
          var tw = ctx.measureText(n.label).width;
          tx = Math.max(tw / 2 + 6, Math.min(W - tw / 2 - 6, tx));
          ctx.lineWidth = 4; ctx.lineJoin = 'round';
          ctx.strokeStyle = 'rgba(11,13,24,' + (0.85 * la).toFixed(3) + ')';
          ctx.strokeText(n.label, tx, ty);
          ctx.fillStyle = n.kind === 'product' ? 'rgba(250,250,252,' + la.toFixed(3) + ')' : (isFocus || (focusId && on) ? 'rgba(250,250,252,' + la.toFixed(3) + ')' : 'rgba(172,179,191,' + la.toFixed(3) + ')');
          ctx.fillText(n.label, tx, ty);
        }
      }
    });
  }

  /* --- Interaction --- */
  var panel = {
    kind: document.getElementById('graph-kind'),
    title: document.getElementById('graph-title'),
    desc: document.getElementById('graph-desc')
  };
  var initial = { kind: panel.kind.textContent, title: panel.title.textContent, desc: panel.desc.textContent };
  var kindLabel = { product: 'Product', tech: 'Technique', people: 'Team & community' };

  function showPanel(id) {
    var n = id ? byId[id] : null;
    panel.kind.textContent = n ? kindLabel[n.kind] : initial.kind;
    panel.kind.className = 'graph-kind' + (n ? ' is-' + n.kind : '');
    panel.title.textContent = n ? n.title : initial.title;
    panel.desc.textContent = n ? n.desc : initial.desc;
  }

  function bringToFront(n) {
    // rotation that puts the node on the camera-facing side
    var ty = Math.atan2(-n.x, n.z);
    var d = ty - rotY;
    d = Math.atan2(Math.sin(d), Math.cos(d));      // shortest way round
    targetY = rotY + d;
    targetX = Math.max(-1.1, Math.min(1.1, Math.atan2(n.y, Math.hypot(n.x, n.z))));
  }

  function select(id) {
    locked = id;
    showPanel(id);
    if (id) bringToFront(byId[id]);
    canvas.style.cursor = id ? 'pointer' : 'grab';
  }

  function pick(px, py) {
    var best = null, bestD = Infinity;
    projected.forEach(function (q) {
      var d = Math.hypot(q.x - px, q.y - py), hit = Math.max(q.r + 8, 16);
      if (d < hit && (d < bestD || (best && q.z > best.z && d < hit))) { best = q; bestD = d; }
    });
    return best ? best.n.id : null;
  }

  function local(ev) { var b = canvas.getBoundingClientRect(); return { x: ev.clientX - b.left, y: ev.clientY - b.top }; }

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', function (ev) {
    dragging = true; dragDist = 0; lastPX = ev.clientX; lastPY = ev.clientY;
    targetY = targetX = null;
    if (ev.pointerType === 'mouse') canvas.setPointerCapture(ev.pointerId);
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (dragging) {
      var dx = ev.clientX - lastPX, dy = ev.clientY - lastPY;
      dragDist += Math.abs(dx) + Math.abs(dy);
      velY = dx * 0.006; velX = dy * 0.004;
      rotY += velY; rotX = Math.max(-1.1, Math.min(1.1, rotX + velX));
      lastPX = ev.clientX; lastPY = ev.clientY;
      return;
    }
    var p = local(ev), id = pick(p.x, p.y);
    if (id !== hover) { hover = id; if (!locked) showPanel(id); }
    canvas.style.cursor = id ? 'pointer' : 'grab';
  });
  function endDrag(ev) {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = 'grab';
    if (dragDist < 6) {
      var p = local(ev), id = pick(p.x, p.y);
      select(id && id !== locked ? id : null);
    }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', function () { dragging = false; });
  canvas.addEventListener('pointerleave', function () { if (!dragging) { hover = null; if (!locked) showPanel(null); } });

  // keyboard access: an off-screen button per node
  var keys = document.getElementById('graph-keys');
  if (keys) {
    N.forEach(function (n) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = n.title;
      b.addEventListener('focus', function () { select(n.id); });
      b.addEventListener('click', function () { select(n.id); });
      keys.appendChild(b);
    });
    keys.addEventListener('focusout', function (e) { if (!keys.contains(e.relatedTarget)) select(null); });
  }

  /* --- Loop: runs only while the graph is on screen --- */
  var visible = true, raf = null, last = 0, intro = reduceMotion ? 1 : 0;
  function frame(ts) {
    raf = null;
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
    last = ts;
    if (intro < 1) intro = Math.min(1, intro + dt * 0.7);
    if (!dragging) {
      if (targetY !== null) {
        rotY += (targetY - rotY) * 0.08; rotX += (targetX - rotX) * 0.08;
        if (Math.abs(targetY - rotY) < 0.002 && Math.abs(targetX - rotX) < 0.002) targetY = targetX = null;
      } else {
        var spin = locked ? 0 : autoSpin;
        velY += (spin - velY) * 0.03; velX *= 0.94;
        rotY += velY; rotX = Math.max(-1.1, Math.min(1.1, rotX + velX));
      }
    }
    // intro: the graph unfolds from a point
    var e = 1 - Math.pow(1 - intro, 3);
    var saved = scale; scale = saved * (0.55 + 0.45 * e);
    ctx.globalAlpha = e;
    draw(dt);
    ctx.globalAlpha = 1;
    scale = saved;
    if (visible && !document.hidden && !reduceMotion) raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }

  resize();
  if (reduceMotion) {
    frame(0);
    // still redraw on interaction
    ['pointermove', 'pointerup'].forEach(function (t) { canvas.addEventListener(t, function () { requestAnimationFrame(function () { draw(0); }); }); });
    if (keys) keys.addEventListener('focusin', function () { setTimeout(function () { rotY = targetY !== null ? targetY : rotY; rotX = targetX !== null ? targetX : rotX; targetY = targetX = null; draw(0); }, 0); });
  } else {
    start();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !reduceMotion) start(); }).observe(canvas);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !reduceMotion) start(); });
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { resize(); if (reduceMotion) draw(0); }, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (reduceMotion) draw(0); });
})();
