class Component extends DCLogic {
  renderVals() {
    const ids = [
      ['logos/parciti-golf-grey.svg','logos/parciti-golf-dark.svg','ParCiti Golf','logos/parciti-golf-colour.svg'],
      ['logos/octopus-gaming-grey.svg','logos/octopus-gaming-dark.svg','Octopus Gaming','logos/octopus-gaming-colour.svg'],
      ['logos/tubra-grey.svg','logos/tubra-dark.svg','Tubra','logos/tubra-colour.svg'],
      ['logos/hotel-buk-grey.svg','logos/hotel-buk-dark.svg','Hotel Buk','logos/hotel-buk-colour.svg'],
      ['logos/streamline-travel-grey.svg','logos/streamline-travel-dark.svg','Streamline Travel','logos/streamline-travel-colour.svg'],
      ['logos/pro-rent-grey.svg','logos/pro-rent-dark.svg','Pro Rent','logos/pro-rent-colour.svg'],
      ['logos/go-arrow-grey.svg','logos/go-arrow-dark.svg','Go Arrow','logos/go-arrow-colour.svg'],
      ['logos/rosic-apoteka-grey.svg','logos/rosic-apoteka-dark.svg','Rosić Apoteka','logos/rosic-apoteka-colour.svg'],
      ['logos/sposae-grey.svg','logos/sposae-dark.svg','Sposae','logos/sposae-colour.svg'],
      ['logos/bege-grey.svg','logos/bege-dark.svg','BEGE','logos/bege-colour.svg'],
      ['logos/sanoherb-grey.svg','logos/sanoherb-dark.svg','Sanoherb','logos/sanoherb-colour.svg'],
      ['logos/bydata-grey.svg','logos/bydata-dark.svg','byData','logos/bydata-colour.svg'],
      ['logos/mediora-grey.svg','logos/mediora-dark.svg','Mediora','logos/mediora-colour.svg'],
      ['logos/most-grey.svg','logos/most-dark.svg','Most','logos/most-colour.svg'],
      ['logos/avps-grey.svg','logos/avps-dark.svg','AVPS','logos/avps-colour.svg']
    ];
    const logos = ids.map(([id, cid, name, k]) => ({ src: '/img/' + id, c: '/img/' + cid, k: '/img/' + k, name }));
    const reviews = [
      {
      "q": "Dizajn je pogodio praktično iz prve i baš je pazio da sve bude gotovo na vrijeme. Od svih dizajnera sa Upworka, on mi je najbolji.",
      "job": "Dizajn brošure"
      },
      {
      "q": "Igor nam je do sada uspješno završio više od 6 projekata. Ne mogu ga dovoljno nahvaliti. I po znanju i po inicijativi mu nema ravnog.",
      "job": "Dizajn logotipa"
      },
      {
      "q": "Igor je vrlo brzo shvatio šta želim za svoju firmu i to pretvorio u prelijep logo. Stalno je bio na vezi i odgovarao je izuzetno brzo.",
      "job": "Logo za prehrambenu firmu"
      },
      {
      "q": "Poslijepodne pošaljem zadatak, a ujutro me čeka prva verzija. Odlične ideje i znanje. Opet sjajan posao!",
      "job": "Brošura za radio-stanicu"
      },
      {
      "q": "Potrudio se da stvarno shvati šta želimo. Sa njim je bilo baš lako raditi. I da, dizajn mu je ludilo.",
      "job": "Dizajn brenda"
      },
      {
      "q": "Sa Igorom je super raditi. Već jako dugo radi dizajn za mene i uvijek se prvo njemu javim. Uvijek odličan posao i odlična komunikacija.",
      "job": "Dizajn reklamnih banera"
      },
      {
      "q": "Sa Igorom se odlično sarađuje. Izuzetno je kreativan, ima odličan osjećaj i za vizuelno i za tehničko, strpljiv je i sam predlaže rješenja.",
      "job": "Logo i limenka energetskog pića"
      },
      {
      "q": "Dobro je pratio uputstva i predlagao svoje ideje kad je to projektu koristilo. Opet ću raditi sa njim.",
      "job": "Katalog proizvoda"
      },
      {
      "q": "Igor je od mene dobio malo informacija o tome šta dizajn treba da predstavlja, a sam je smislio sjajno rješenje. Trebalo je samo par sitnih dorada.",
      "job": "Dizajn logotipa"
      },
      {
      "q": "Igor je nadmašio moja očekivanja, uradio mnogo više nego što je obećao, i to dan ranije. Angažujem ga opet bez razmišljanja.",
      "job": "Logo, vizitke i knjiga standarda"
      },
      {
      "q": "Dali smo mu šablon, a on je napravio moderan i čist dizajn koji tačno predstavlja naš brend i poruku.",
      "job": "Animirana prezentacija"
      },
      {
      "q": "Igor nikad ne razočara. Uvijek je zadovoljstvo raditi sa njim!",
      "job": "Etikete za proizvode"
      }
      ];
    const go = (d) => { const t = this.track; if (t) t.scrollBy({ left: d * t.clientWidth, behavior: 'smooth' }); };
    const marks = ['logos/hero/mark-01.svg','logos/hero/mark-02.svg','logos/hero/mark-03.svg','logos/hero/mark-04.svg','logos/hero/mark-05.svg','logos/hero/mark-06.svg','logos/hero/mark-07.svg','logos/hero/mark-08.svg','logos/hero/mark-09.svg','logos/hero/mark-10.svg','logos/hero/mark-11.svg','logos/hero/mark-12.svg','logos/hero/mark-13.svg','logos/hero/mark-14.svg','logos/hero/mark-15.svg','logos/hero/mark-16.svg'].map((id) => ({ src: '/img/' + id }));
    const setBa = (el) => {
      if (!el || el.dataset.ba) return;
      el.dataset.ba = '1';
      const buttons = el.parentElement.querySelectorAll('.il-seg button');
      // 0 = light, 1 = dark, 2 = colour
      let mode = 0;
      const set = (m) => {
        mode = Math.max(0, Math.min(2, m));
        el.classList.toggle('is-dk', mode > 0);
        el.classList.toggle('is-cl', mode === 2);
        buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === mode)));
      };
      buttons.forEach((b, i) => b.addEventListener('click', () => set(i)));
      let x = null;
      el.addEventListener('pointerdown', (e) => { x = e.clientX; });
      el.addEventListener('pointermove', (e) => {
        if (x === null || Math.abs(e.clientX - x) < 30) return;
        set(mode + (e.clientX < x ? 1 : -1));
        x = null;
      });
      el.addEventListener('pointerup', () => { x = null; });
      el.addEventListener('pointercancel', () => { x = null; });
    };
    // Hero logo strip: keeps moving by itself, a finger can push it either way
    const setMq = (el) => {
      if (!el || el.dataset.mq) return;
      el.dataset.mq = '1';
      let x = null, last = 0, v = 0, raf = 0;
      const anim = () => el.getAnimations && el.getAnimations()[0];
      const shift = (a, px) => {
        const d = a.effect.getComputedTiming().duration;
        const half = el.getBoundingClientRect().width / 2;
        a.currentTime = ((((a.currentTime || 0) - (px / half) * d) % d) + d) % d;
      };
      el.addEventListener('pointerdown', (e) => {
        const a = anim();
        if (!a) return;
        cancelAnimationFrame(raf);
        x = e.clientX; last = e.timeStamp; v = 0;
        a.pause();
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
      });
      el.addEventListener('pointermove', (e) => {
        const a = anim();
        if (x === null || !a) return;
        const dx = e.clientX - x;
        shift(a, dx);
        v = dx / Math.max(1, e.timeStamp - last);
        x = e.clientX; last = e.timeStamp;
      });
      const end = (e) => {
        if (x === null) return;
        x = null;
        const a = anim();
        if (!a) return;
        a.play();
        if (e.timeStamp - last > 80) return;
        let t = performance.now();
        const glide = (now) => {
          const dt = Math.min(40, Math.max(0, now - t));
          t = now;
          shift(a, v * dt);
          v *= Math.pow(0.996, dt);
          if (Math.abs(v) > 0.02) raf = requestAnimationFrame(glide);
        };
        raf = requestAnimationFrame(glide);
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    };
    return { setMq, setBa, logos, marquee: marks.concat(marks), reviews, setTrack: (el) => { this.track = el; }, prev: () => go(-1), next: () => go(1) };
  }
}
dcMount(Component);
