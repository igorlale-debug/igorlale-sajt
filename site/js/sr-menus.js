class Component extends DCLogic {
  constructor(p) { super(p); this.state = { g: -1 }; }
  componentDidMount() {
    this.onKey = (e) => { if (e.key === 'Escape' && this.state.g >= 0) this.closeG(); };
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
    const G = [{"k": "babalu", "n": "Babalu", "t": "Meni restorana · 16 strana · A4", "d": "Taman i elegantan meni u kojem je hrana u prvom planu: fotografije preko cijele strane, dosta praznog prostora i korice na kojima se jela vide kroz slova.", "g": [["menu-design/babalu-restaurant-menu-16-pages-a4.webp", "f"], ["menu-design/babalu-02.webp", "h"], ["menu-design/babalu-03.webp", "h"], ["menu-design/babalu-04.webp", "f"], ["menu-design/babalu-05.webp", "h"], ["menu-design/babalu-06.webp", "h"], ["menu-design/babalu-07.webp", "f"]]}, {"k": "bromacvetam", "n": "Bromacvetam", "t": "Ilustrovani meni · 24 strane · Dvojezičan", "d": "Svaka grupa jela ima svoju boju, a crteži hrane su na svakoj duplerici. Gost odmah nađe picu, pastu ili desert, na srpskom i engleskom.", "g": [["menu-design/bromacvetam-illustrated-menu-24-pages-bilingual.webp", "f"], ["menu-design/bromacvetam-02.webp", "h"], ["menu-design/bromacvetam-03.webp", "h"], ["menu-design/bromacvetam-04.webp", "f"], ["menu-design/bromacvetam-05.webp", "h"], ["menu-design/bromacvetam-06.webp", "h"], ["menu-design/bromacvetam-07.webp", "h"], ["menu-design/bromacvetam-08.webp", "h"]]}, {"k": "druga", "n": "Druga Priča", "t": "Kafanski meni i karta pića · 16 strana", "d": "Visok i uzak meni za kafanu, na ćirilici. Korice su crno-zlatne, strane sa hranom svijetle, a sa pićem tamne, uz crteže sastojaka.", "g": [["menu-design/druga-prica-tavern-menu-and-drinks-list.webp", "f"], ["menu-design/druga-prica-02.webp", "h"], ["menu-design/druga-prica-03.webp", "h"], ["menu-design/druga-prica-04.webp", "f"], ["menu-design/druga-prica-05.webp", "h"], ["menu-design/druga-prica-06.webp", "h"], ["menu-design/druga-prica-07.webp", "f"], ["menu-design/druga-prica-08.webp", "f"]]}, {"k": "house", "n": "House of Taste", "t": "Meni kafića · 16 strana · A5 položeni", "d": "Položen meni za sendviče, salate, palačinke i cijeđene sokove. Na svakoj duplerici je jedna velika fotografija, a pored nje kratka i čitljiva ponuda.", "g": [["menu-design/house-of-taste-cafe-menu-16-pages.webp", "f"], ["menu-design/house-of-taste-02.webp", "h"], ["menu-design/house-of-taste-03.webp", "h"], ["menu-design/house-of-taste-04.webp", "f"], ["menu-design/house-of-taste-05.webp", "h"], ["menu-design/house-of-taste-06.webp", "h"], ["menu-design/house-of-taste-07.webp", "f"]]}, {"k": "parciti", "n": "ParCiti Golf", "t": "Meni hrane i pića · US Letter, dvostrani", "d": "Jedan list, dvije strane: naprijed hrana, pozadi piće. Sve što golferu treba da naruči između dvije rupe.", "g": [["menu-design/parciti-golf-food-and-drink-menu-us.webp", "f"], ["menu-design/parciti-golf-02.webp", "h"], ["menu-design/parciti-golf-03.webp", "h"], ["menu-design/parciti-golf-04.webp", "f"], ["menu-design/parciti-golf-05.webp", "h"], ["menu-design/parciti-golf-06.webp", "h"], ["menu-design/parciti-golf-07.webp", "f"]]}, {"k": "xxl", "n": "XxXL Grill Restaurant", "t": "Meni grill restorana · A3, dvostrani · Karta burgera", "d": "Komplet za restoran u Beču: veliki dvostrani A3 meni i karta burgera u istom stilu, sa crtežima i jasno istaknutim cijenama.", "g": [["menu-design/xxxl-grill-restaurant-grill-restaurant-menu-a3.webp", "f"], ["menu-design/xxxl-grill-restaurant-02.webp", "h"], ["menu-design/xxxl-grill-restaurant-03.webp", "h"], ["menu-design/xxxl-grill-restaurant-04.webp", "f"], ["menu-design/xxxl-grill-restaurant-05.webp", "h"], ["menu-design/xxxl-grill-restaurant-06.webp", "h"], ["menu-design/xxxl-grill-restaurant-07.webp", "f"], ["menu-design/xxxl-grill-restaurant-08.webp", "h"], ["menu-design/xxxl-grill-restaurant-09.webp", "h"]]}];
    const gi = this.state.g, at = gi < 0 ? 0 : gi, cur = G[at], nx = G[(at + 1) % G.length];
    const goG = {}; G.forEach((x, n) => { goG['go_' + x.k] = () => this.openG(n); });
    return {
      ...goG, gOpen: gi >= 0, gName: cur.n, gType: cur.t, gDesc: cur.d, gCount: (at + 1) + ' / ' + G.length,
      gPics: cur.g.map((x, n) => ({ src: '/img/' + x[0], c: x[1] === 'f' ? 'pg-f' : 'pg-h', alt: cur.n + ', fotografija ' + (n + 1) })),
      gNext: () => this.openG((at + 1) % G.length), gNextName: nx.n, gClose: () => this.closeG(),
      setOv: (e) => { this.ov = e; }, setX: (e) => { this.xb = e; }
    };
  }
}
dcMount(Component);
