class Component extends DCLogic {
  constructor(p) { super(p); this.state = { open: false, book: 'bij', i: 0, g: -1 }; this.tx = null; }
  componentDidMount() {
    this.onKey = (e) => {
      const st = this.state;
      if (e.key === 'Escape') { if (st.open) this.setState({ open: false }); else if (st.g >= 0) this.closeG(); }
      else if (st.open && this.flipGo && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) this.flipGo(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', this.onKey);
  }
  componentWillUnmount() { window.removeEventListener('keydown', this.onKey); document.body.style.overflow = ''; }
  openG(g) {
    if (this.state.g < 0) this.back = document.activeElement;
    document.body.style.overflow = 'hidden';
    this.setState({ g }, () => { if (this.ov) this.ov.scrollTop = 0; if (this.xb) this.xb.focus({ preventScroll: true }); });
  }
  closeG() {
    document.body.style.overflow = '';
    this.setState({ g: -1 }, () => { if (this.back && this.back.focus) this.back.focus({ preventScroll: true }); });
  }
  renderVals() {
    const G = [{"k": "bij", "n": "City of Bijeljina", "t": "Tourist brochure · 30 pages · Bilingual", "d": "A bilingual guide to the city for visitors: region and city maps, landmarks, nature, spas and events, held together by a warm orange system and the city's own photography.", "g": [["print-design/city-of-bijeljina-tourist-brochure-30-pages.webp", "f"], ["print-design/city-of-bijeljina-02.webp", "h"], ["print-design/city-of-bijeljina-03.webp", "h"], ["print-design/city-of-bijeljina-04.webp", "f"], ["print-design/city-of-bijeljina-05.webp", "h"], ["print-design/city-of-bijeljina-06.webp", "h"], ["print-design/city-of-bijeljina-07.webp", "f"], ["print-design/city-of-bijeljina-08.webp", "h"], ["print-design/city-of-bijeljina-09.webp", "h"]], "b": "bij"}, {"k": "buna", "n": "Buna", "t": "Coffee brochure · Square format", "d": "A square brochure for a coffee roaster, presenting its blends and origins in the brand's olive and cream.", "g": [["print-design/buna-coffee-brochure-square-format.webp", "f"], ["print-design/buna-02.webp", "h"], ["print-design/buna-03.webp", "h"], ["print-design/buna-04.webp", "f"], ["print-design/buna-05.webp", "h"], ["print-design/buna-06.webp", "h"]], "b": "buna"}, {"k": "goarrow", "n": "Go Arrow", "t": "Healthcare recruitment brochure · 6 pages · A4", "d": "A brochure for a healthcare staffing agency, built on the brand's map-pin shape: the pin becomes a magnifying glass on the cover, searching for the right people.", "g": [["print-design/go-arrow-healthcare-recruitment-brochure-6-pages.webp", "f"], ["print-design/go-arrow-02.webp", "h"], ["print-design/go-arrow-03.webp", "h"], ["print-design/go-arrow-04.webp", "f"], ["print-design/go-arrow-05.webp", "h"], ["print-design/go-arrow-06.webp", "h"], ["print-design/go-arrow-07.webp", "f"]], "b": ""}, {"k": "rec", "n": "REC Careers Connect", "t": "HR brochure · 8 pages · Landscape", "d": "A landscape brochure for a recruitment platform's HR partners, designed as one campaign with the roll-up and the exhibition stand.", "g": [["print-design/rec-careers-connect-hr-brochure-8-pages.webp", "f"], ["print-design/rec-careers-connect-02.webp", "h"], ["print-design/rec-careers-connect-03.webp", "h"], ["print-design/rec-careers-connect-04.webp", "f"], ["print-design/rec-careers-connect-05.webp", "h"], ["print-design/rec-careers-connect-06.webp", "h"], ["print-design/rec-careers-connect-07.webp", "f"]], "b": "rec"}, {"k": "ciudad", "n": "Ciudad Mística de Dios", "t": "Prayer booklet · 28 pages · Square format", "d": "A square prayer booklet in Spanish. Deep blue and gold run from the cover monogram to every page, and three classical paintings each get a full page in an ornamental frame.", "g": [["print-design/ciudad-mistica-de-dios-prayer-booklet-28-pages.webp", "f", 1], ["print-design/ciudad-mistica-de-dios-02.webp", "f", 1], ["print-design/ciudad-mistica-de-dios-03.webp", "h", 1], ["print-design/ciudad-mistica-de-dios-04.webp", "h", 1]]}, {"k": "babalu", "n": "Babalu", "t": "Restaurant menu · 16 pages · A4", "d": "A dark, elegant menu where the food does the talking: full-page photography, plenty of space and a cover with the dishes showing through the letters.", "g": [["menu-design/babalu-restaurant-menu-16-pages-a4.webp", "f"], ["menu-design/babalu-02.webp", "h"], ["menu-design/babalu-03.webp", "h"], ["menu-design/babalu-04.webp", "f"], ["menu-design/babalu-05.webp", "h"], ["menu-design/babalu-06.webp", "h"], ["menu-design/babalu-07.webp", "f"]]}, {"k": "druga", "n": "Druga Priča", "t": "Tavern menu and drinks list · 16 pages", "d": "A tall, narrow menu for a tavern, in Cyrillic: a black and gold cover, light food pages and dark drinks pages with drawn ingredients.", "g": [["menu-design/druga-prica-tavern-menu-and-drinks-list.webp", "f"], ["menu-design/druga-prica-02.webp", "h"], ["menu-design/druga-prica-03.webp", "h"], ["menu-design/druga-prica-04.webp", "f"], ["menu-design/druga-prica-05.webp", "h"], ["menu-design/druga-prica-06.webp", "h"], ["menu-design/druga-prica-07.webp", "f"], ["menu-design/druga-prica-08.webp", "f"]], "b": ""}];
    const gi = this.state.g, cur = G[gi < 0 ? 0 : gi], nx = G[((gi < 0 ? 0 : gi) + 1) % G.length];
    const goG = {}; G.forEach((x, n) => { goG['go_' + x.k] = () => this.openG(n); });
    const B = {
      bij: { t: 'City of Bijeljina', ids: ["print-design/city-of-bijeljina-brochure/00.webp", "print-design/city-of-bijeljina-brochure/01.webp", "print-design/city-of-bijeljina-brochure/02.webp", "print-design/city-of-bijeljina-brochure/03.webp", "print-design/city-of-bijeljina-brochure/04.webp", "print-design/city-of-bijeljina-brochure/05.webp", "print-design/city-of-bijeljina-brochure/06.webp", "print-design/city-of-bijeljina-brochure/07.webp", "print-design/city-of-bijeljina-brochure/08.webp", "print-design/city-of-bijeljina-brochure/09.webp", "print-design/city-of-bijeljina-brochure/10.webp", "print-design/city-of-bijeljina-brochure/11.webp", "print-design/city-of-bijeljina-brochure/12.webp", "print-design/city-of-bijeljina-brochure/13.webp", "print-design/city-of-bijeljina-brochure/14.webp", "print-design/city-of-bijeljina-brochure/15.webp", "print-design/city-of-bijeljina-brochure/16.webp", "print-design/city-of-bijeljina-brochure/17.webp", "print-design/city-of-bijeljina-brochure/18.webp", "print-design/city-of-bijeljina-brochure/19.webp", "print-design/city-of-bijeljina-brochure/20.webp", "print-design/city-of-bijeljina-brochure/21.webp", "print-design/city-of-bijeljina-brochure/22.webp", "print-design/city-of-bijeljina-brochure/23.webp", "print-design/city-of-bijeljina-brochure/24.webp", "print-design/city-of-bijeljina-brochure/25.webp", "print-design/city-of-bijeljina-brochure/26.webp", "print-design/city-of-bijeljina-brochure/27.webp", "print-design/city-of-bijeljina-brochure/28.webp", "print-design/city-of-bijeljina-brochure/29.webp"] },
      buna: { t: 'Buna', ids: ["print-design/buna-brochure/00.webp", "print-design/buna-brochure/01.webp", "print-design/buna-brochure/02.webp", "print-design/buna-brochure/03.webp", "print-design/buna-brochure/04.webp", "print-design/buna-brochure/05.webp", "print-design/buna-brochure/06.webp", "print-design/buna-brochure/07.webp", "print-design/buna-brochure/08.webp", "print-design/buna-brochure/09.webp", "print-design/buna-brochure/10.webp"] },
      rec: { t: 'REC Careers Connect', ids: ["print-design/rec-careers-connect-brochure/00.webp", "print-design/rec-careers-connect-brochure/01.webp", "print-design/rec-careers-connect-brochure/02.webp", "print-design/rec-careers-connect-brochure/03.webp", "print-design/rec-careers-connect-brochure/04.webp"] }
    };
    const b = B[this.state.book], P = b.ids.map((x) => '/img/' + x);
    if (this.state.open) [1, -1, 2].forEach((k) => { const u = P[this.state.i + k]; if (u) new Image().src = u; });
    const n = P.length, i = Math.min(this.state.i, n - 1);
    const go = (d) => this.setState({ i: Math.max(0, Math.min(n - 1, this.state.i + d)) });
    const label = i === 0 ? 'Front cover' : (i === n - 1 ? 'Back cover' : 'Spread ' + i + ' of ' + (n - 2));
    const open = (k) => () => this.setState({ open: true, book: k, i: 0 });
    this.flipGo = go;
    return {
      ...goG, gOpen: gi >= 0, gName: cur.n, gType: cur.t, gDesc: cur.d, gCount: (gi < 0 ? 1 : gi + 1) + ' / ' + G.length,
      gHasBook: !!cur.b, gIsBuna: cur.k === 'buna', gBrowse: cur.b ? open(cur.b) : () => {},
      gPics: cur.g.map((x, n) => ({ src: '/img/' + x[0], c: (x[1] === 'f' ? 'pg-f' : 'pg-h') + (x[2] ? ' pg-w' : ''), alt: cur.n + ', photo ' + (n + 1) })),
      gNext: () => this.openG(((gi < 0 ? 0 : gi) + 1) % G.length), gNextName: nx.n, gClose: () => this.closeG(),
      setOv: (e) => { this.ov = e; }, setX: (e) => { this.xb = e; },
      flipOpen: this.state.open, flipSrc: P[i], flipLabel: label, flipTitle: b.t,
      flipAlt: label + ' of the ' + b.t + ' brochure',
      atStart: i === 0, atEnd: i === n - 1,
      closeFlip: () => this.setState({ open: false }),
      prev: () => go(-1), next: () => go(1),
      touchStart: (e) => { this.tx = e.touches && e.touches[0] ? e.touches[0].clientX : null; },
      touchEnd: (e) => { if (this.tx == null || !e.changedTouches) return; const dx = e.changedTouches[0].clientX - this.tx; this.tx = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }
    };
  }
}
dcMount(Component);
