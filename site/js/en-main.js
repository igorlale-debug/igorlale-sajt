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
      "q": "He basically got the design perfect on the first draft and was very attentive to getting it done on time. He's the best graphic designer I've used on Upwork.",
      "job": "Brochure design"
      },
      {
      "q": "Igor has successfully finished 6+ design projects for us (so far). I can't recommend him highly enough. His design skills and initiative are second to none.",
      "job": "Logo design"
      },
      {
      "q": "Igor caught the vision for my company very quickly and translated it into a beautiful logo design. He stayed in constant communication and was extremely responsive.",
      "job": "Logo for a food company"
      },
      {
      "q": "Brief in the afternoon and wake to 1st draft in the morning. Great vision and skills. Impressive work again!",
      "job": "Radio station brochure"
      },
      {
      "q": "He took time to really understand what we wanted. It was so easy working with him. By the way, his designs are insane.",
      "job": "Brand design"
      },
      {
      "q": "Igor is great to work with. He has been doing design work for me for a very long time. My go-to designer. Always great work and great communication.",
      "job": "Banner ad design"
      },
      {
      "q": "Igor is an excellent collaborator. He is extremely creative with a great visual and technical sensibility and was very pro-active and patient.",
      "job": "Energy drink logo and can"
      },
      {
      "q": "He followed directions well and offered creative input when appropriate for the betterment of the project. Will work with him again.",
      "job": "Product catalog"
      },
      {
      "q": "I gave Igor few information of what it should represent and he completely by himself came up with a brilliant design, only needed few touch-ups.",
      "job": "Logo design"
      },
      {
      "q": "Igor exceeded my expectations, went above and beyond what he promised, and did it all a day early. Will rehire in a heart-beat.",
      "job": "Logo, business cards and brand book"
      },
      {
      "q": "We provided a template and he was able to apply a modern, sleek design that would accurately represent our brand and message.",
      "job": "Animated slide show"
      },
      {
      "q": "Igor never disappoints. Pleasure to work with again and again!",
      "job": "Product labels"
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
