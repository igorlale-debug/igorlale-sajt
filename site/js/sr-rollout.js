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
    const G = [{"k": "bij", "n": "Grad Bijeljina", "t": "Turistička brošura · 30 strana · Dvojezična", "d": "Dvojezični vodič kroz grad za turiste: karte, znamenitosti, priroda, banje i događaji. Sve povezuju topla narandžasta boja i fotografije samog grada.", "g": [["print-design/city-of-bijeljina-tourist-brochure-30-pages.webp", "f"], ["print-design/city-of-bijeljina-02.webp", "h"], ["print-design/city-of-bijeljina-03.webp", "h"], ["print-design/city-of-bijeljina-04.webp", "f"], ["print-design/city-of-bijeljina-05.webp", "h"], ["print-design/city-of-bijeljina-06.webp", "h"], ["print-design/city-of-bijeljina-07.webp", "f"], ["print-design/city-of-bijeljina-08.webp", "h"], ["print-design/city-of-bijeljina-09.webp", "h"]], "b": "bij"}, {"k": "buna", "n": "Buna", "t": "Brošura za kafu · Kvadratni format", "d": "Kvadratna brošura za pržionicu kafe. Predstavlja njihove mješavine i zemlje iz kojih kafa dolazi, u maslinastoj i krem boji brenda.", "g": [["print-design/buna-coffee-brochure-square-format.webp", "f"], ["print-design/buna-02.webp", "h"], ["print-design/buna-03.webp", "h"], ["print-design/buna-04.webp", "f"], ["print-design/buna-05.webp", "h"], ["print-design/buna-06.webp", "h"]], "b": "buna"}, {"k": "goarrow", "n": "Go Arrow", "t": "Brošura agencije za zapošljavanje u zdravstvu · 6 strana · A4", "d": "Brošura za agenciju koja zapošljava zdravstvene radnike. Znak brenda, pin sa mape, na naslovnoj strani je postao lupa koja traži prave ljude.", "g": [["print-design/go-arrow-healthcare-recruitment-brochure-6-pages.webp", "f"], ["print-design/go-arrow-02.webp", "h"], ["print-design/go-arrow-03.webp", "h"], ["print-design/go-arrow-04.webp", "f"], ["print-design/go-arrow-05.webp", "h"], ["print-design/go-arrow-06.webp", "h"], ["print-design/go-arrow-07.webp", "f"]], "b": ""}, {"k": "rec", "n": "REC Careers Connect", "t": "HR brošura · 8 strana · Položeni format", "d": "Položena brošura za HR partnere platforme za zapošljavanje. Rađena je u istom stilu kao roll-up i sajamski štand.", "g": [["print-design/rec-careers-connect-hr-brochure-8-pages.webp", "f"], ["print-design/rec-careers-connect-02.webp", "h"], ["print-design/rec-careers-connect-03.webp", "h"], ["print-design/rec-careers-connect-04.webp", "f"], ["print-design/rec-careers-connect-05.webp", "h"], ["print-design/rec-careers-connect-06.webp", "h"], ["print-design/rec-careers-connect-07.webp", "f"]], "b": "rec"}, {"k": "ciudad", "n": "Ciudad Mística de Dios", "t": "Molitvenik · 28 strana · Kvadratni format", "d": "Kvadratni molitvenik na španskom. Tamnoplava i zlatna idu od monograma na korici do svake strane, a tri klasične slike imaju cijelu stranu u ukrasnom okviru.", "g": [["print-design/ciudad-mistica-de-dios-prayer-booklet-28-pages.webp", "f", 1], ["print-design/ciudad-mistica-de-dios-02.webp", "f", 1], ["print-design/ciudad-mistica-de-dios-03.webp", "h", 1], ["print-design/ciudad-mistica-de-dios-04.webp", "h", 1]]}, {"k": "babalu", "n": "Babalu", "t": "Meni restorana · 16 strana · A4", "d": "Taman i elegantan meni u kojem je hrana u prvom planu: fotografije preko cijele strane, dosta praznog prostora i korice na kojima se jela vide kroz slova.", "g": [["menu-design/babalu-restaurant-menu-16-pages-a4.webp", "f"], ["menu-design/babalu-02.webp", "h"], ["menu-design/babalu-03.webp", "h"], ["menu-design/babalu-04.webp", "f"], ["menu-design/babalu-05.webp", "h"], ["menu-design/babalu-06.webp", "h"], ["menu-design/babalu-07.webp", "f"]]}, {"k": "druga", "n": "Druga Priča", "t": "Kafanski meni i karta pića · 16 strana", "d": "Visok i uzak meni za kafanu, na ćirilici. Korice su crno-zlatne, strane sa hranom svijetle, a sa pićem tamne, uz crteže sastojaka.", "g": [["menu-design/druga-prica-tavern-menu-and-drinks-list.webp", "f"], ["menu-design/druga-prica-02.webp", "h"], ["menu-design/druga-prica-03.webp", "h"], ["menu-design/druga-prica-04.webp", "f"], ["menu-design/druga-prica-05.webp", "h"], ["menu-design/druga-prica-06.webp", "h"], ["menu-design/druga-prica-07.webp", "f"], ["menu-design/druga-prica-08.webp", "f"]], "b": ""}];
    const gi = this.state.g, cur = G[gi < 0 ? 0 : gi], nx = G[((gi < 0 ? 0 : gi) + 1) % G.length];
    const goG = {}; G.forEach((x, n) => { goG['go_' + x.k] = () => this.openG(n); });
    const B = {
      bij: { t: 'Grad Bijeljina', ids: ["print-design/city-of-bijeljina-brochure/00.webp", "print-design/city-of-bijeljina-brochure/01.webp", "print-design/city-of-bijeljina-brochure/02.webp", "print-design/city-of-bijeljina-brochure/03.webp", "print-design/city-of-bijeljina-brochure/04.webp", "print-design/city-of-bijeljina-brochure/05.webp", "print-design/city-of-bijeljina-brochure/06.webp", "print-design/city-of-bijeljina-brochure/07.webp", "print-design/city-of-bijeljina-brochure/08.webp", "print-design/city-of-bijeljina-brochure/09.webp", "print-design/city-of-bijeljina-brochure/10.webp", "print-design/city-of-bijeljina-brochure/11.webp", "print-design/city-of-bijeljina-brochure/12.webp", "print-design/city-of-bijeljina-brochure/13.webp", "print-design/city-of-bijeljina-brochure/14.webp", "print-design/city-of-bijeljina-brochure/15.webp", "print-design/city-of-bijeljina-brochure/16.webp", "print-design/city-of-bijeljina-brochure/17.webp", "print-design/city-of-bijeljina-brochure/18.webp", "print-design/city-of-bijeljina-brochure/19.webp", "print-design/city-of-bijeljina-brochure/20.webp", "print-design/city-of-bijeljina-brochure/21.webp", "print-design/city-of-bijeljina-brochure/22.webp", "print-design/city-of-bijeljina-brochure/23.webp", "print-design/city-of-bijeljina-brochure/24.webp", "print-design/city-of-bijeljina-brochure/25.webp", "print-design/city-of-bijeljina-brochure/26.webp", "print-design/city-of-bijeljina-brochure/27.webp", "print-design/city-of-bijeljina-brochure/28.webp", "print-design/city-of-bijeljina-brochure/29.webp"] },
      buna: { t: 'Buna', ids: ["print-design/buna-brochure/00.webp", "print-design/buna-brochure/01.webp", "print-design/buna-brochure/02.webp", "print-design/buna-brochure/03.webp", "print-design/buna-brochure/04.webp", "print-design/buna-brochure/05.webp", "print-design/buna-brochure/06.webp", "print-design/buna-brochure/07.webp", "print-design/buna-brochure/08.webp", "print-design/buna-brochure/09.webp", "print-design/buna-brochure/10.webp"] },
      rec: { t: 'REC Careers Connect', ids: ["print-design/rec-careers-connect-brochure/00.webp", "print-design/rec-careers-connect-brochure/01.webp", "print-design/rec-careers-connect-brochure/02.webp", "print-design/rec-careers-connect-brochure/03.webp", "print-design/rec-careers-connect-brochure/04.webp"] }
    };
    const b = B[this.state.book], P = b.ids.map((x) => '/img/' + x);
    if (this.state.open) [1, -1, 2].forEach((k) => { const u = P[this.state.i + k]; if (u) new Image().src = u; });
    const n = P.length, i = Math.min(this.state.i, n - 1);
    const go = (d) => this.setState({ i: Math.max(0, Math.min(n - 1, this.state.i + d)) });
    const label = i === 0 ? 'Prednja korica' : (i === n - 1 ? 'Zadnja korica' : 'Duplerica ' + i + ' od ' + (n - 2));
    const open = (k) => () => this.setState({ open: true, book: k, i: 0 });
    this.flipGo = go;
    return {
      ...goG, gOpen: gi >= 0, gName: cur.n, gType: cur.t, gDesc: cur.d, gCount: (gi < 0 ? 1 : gi + 1) + ' / ' + G.length,
      gHasBook: !!cur.b, gIsBuna: cur.k === 'buna', gBrowse: cur.b ? open(cur.b) : () => {},
      gPics: cur.g.map((x, n) => ({ src: '/img/' + x[0], c: (x[1] === 'f' ? 'pg-f' : 'pg-h') + (x[2] ? ' pg-w' : ''), alt: cur.n + ', fotografija ' + (n + 1) })),
      gNext: () => this.openG(((gi < 0 ? 0 : gi) + 1) % G.length), gNextName: nx.n, gClose: () => this.closeG(),
      setOv: (e) => { this.ov = e; }, setX: (e) => { this.xb = e; },
      flipOpen: this.state.open, flipSrc: P[i], flipLabel: label, flipTitle: b.t,
      flipAlt: label + ', brošura ' + b.t,
      atStart: i === 0, atEnd: i === n - 1,
      closeFlip: () => this.setState({ open: false }),
      prev: () => go(-1), next: () => go(1),
      touchStart: (e) => { this.tx = e.touches && e.touches[0] ? e.touches[0].clientX : null; },
      touchEnd: (e) => { if (this.tx == null || !e.changedTouches) return; const dx = e.changedTouches[0].clientX - this.tx; this.tx = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }
    };
  }
}
dcMount(Component);
