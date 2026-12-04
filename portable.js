(() => {
  const root = new URL(".", document.currentScript.src)
  const pages = new Set(["404","chapitre-1---introduction-à-l'économie-et-au-management-des-organisations","chapitre-2---contours-de-l'entreprise","chapitre-3---organisation-de-l'entreprise","chapitre-4---environnement-de-l'entreprise","emos1","index","prise-de-notes/emo---chapitre-1","prise-de-notes/emo---intro","prise-de-notes/index","prise-de-notes/notes-cm-01-12-26","prise-de-notes/notes-cm-04-12-26","prise-de-notes/notes-cm-13-11-26","prise-de-notes/notes-cm-20-10-26","prise-de-notes/notes-cm-20-11-26","prise-de-notes/notes-cm-23-10-26","prise-de-notes/notes-cm-27-11-26","tags/brouillon","tags/cours","tags/emo","tags/index","tags/l1","tags/management"])
  // Racine réelle du site, quel que soit le sous-dossier. Posée avant les scripts de Quartz
  // à chaque navigation (ce script est le premier chargé, donc le premier écouteur).
  const setBase = () => { if (document.body) document.body.dataset.basepath = root.pathname.replace(/\/$/, "") }
  document.addEventListener("nav", setBase)
  document.addEventListener("DOMContentLoaded", setBase)
  const fix = (href) => {
    let u
    try { u = new URL(href, location.href) } catch { return }
    if (u.protocol !== root.protocol || u.host !== root.host || !u.pathname.startsWith(root.pathname)) return
    let s
    try { s = decodeURIComponent(u.pathname.slice(root.pathname.length)).normalize("NFC") } catch { return }
    if (s === "" || s.endsWith("/")) { if (pages.has(s + "index")) u.pathname += "index.html"; else return }
    else if (pages.has(s)) u.pathname += ".html"
    else if (pages.has(s + "/index")) u.pathname += "/index.html"
    else return
    return u
  }
  const local = location.protocol === "file:"
  // Double-clic (file://) : fetch est interdit, on lit la copie hors ligne (static/offline-*.js).
  const loads = {}
  const offline = (name) => loads[name] ??= new Promise((ok, ko) => {
    const el = document.createElement("script")
    el.src = new URL("static/offline-" + name + ".js", root).href
    el.dataset.persist = "true"
    el.onload = () => ok(window["__offline_" + name])
    el.onerror = ko
    document.head.appendChild(el)
  })
  const localFetch = async (href) => {
    const u = new URL(href, location.href)
    const rel = decodeURIComponent(u.pathname.slice(root.pathname.length)).normalize("NFC")
    const json = rel.endsWith(".json")
    const body = (await offline(json ? "index" : "pages"))[rel]
    if (body === undefined) throw new TypeError("Hors ligne : " + rel)
    return new Response(body, { headers: { "content-type": json ? "application/json" : "text/html" } })
  }
  if (local) Object.defineProperty(window, "spaNavigate", {
    get: () => (u) => location.assign((fix(u) ?? new URL(u, location.href)).href),
    set() {},
  })
  const nativeFetch = window.fetch
  window.fetch = (input, init) => {
    if (typeof input === "string" || input instanceof URL) {
      const u = fix(input)
      if (u) input = u.href
      if (local && new URL(input, location.href).href.startsWith(root.href)) return localFetch(input)
    }
    return nativeFetch.call(window, input, init)
  }
  const onLink = (e) => {
    const a = e.target instanceof Element && e.target.closest("a[href]")
    if (!a) return
    if (local) a.dataset.routerIgnore = ""
    if ((a.getAttribute("href") || "").startsWith("#")) return
    const u = fix(a.href)
    if (u) a.href = u.href
  }
  for (const ev of ["pointerover", "focusin", "pointerdown", "click", "auxclick"])
    window.addEventListener(ev, onLink, true)
})()
