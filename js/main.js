var KROK_POLICKA = 0.05;
var Z_DESKY = -0.8;
var VYSKA_POLICKA = 0.598;
var VYSKA_FIGURKY = 0.64;
var BARVY = {
  hrac: '#287ac1',
  hra: '#d94b45',
  zluta: '#f4d94e',
  zelena: '#52a46b'
};
var BEZPECNA_POLICKA = [0, 6, 13, 19, 26, 32, 39, 45];
var spolecnaDraha = [];

for (var sloupec = 8; sloupec <= 14; sloupec++) {
  spolecnaDraha.push({ radek: 14, sloupec: sloupec });
}
for (var radek = 13; radek >= 1; radek--) {
  spolecnaDraha.push({ radek: radek, sloupec: 14 });
}
for (var horniSloupec = 13; horniSloupec >= 1; horniSloupec--) {
  spolecnaDraha.push({ radek: 1, sloupec: horniSloupec });
}
for (var levyRadek = 2; levyRadek <= 13; levyRadek++) {
  spolecnaDraha.push({ radek: levyRadek, sloupec: 1 });
}
spolecnaDraha.push({ radek: 14, sloupec: 1 });
for (var dolniSloupec = 2; dolniSloupec <= 7; dolniSloupec++) {
  spolecnaDraha.push({ radek: 14, sloupec: dolniSloupec });
}

var tymy = {
  hrac: {
    start: 0,
    cil: [
      { radek: 13, sloupec: 8 },
      { radek: 12, sloupec: 8 },
      { radek: 11, sloupec: 8 },
      { radek: 10, sloupec: 8 },
      { radek: 9, sloupec: 8 },
      { radek: 8, sloupec: 8 }
    ],
    domecek: [
      { x: -0.25, z: -0.52 },
      { x: -0.15, z: -0.52 },
      { x: -0.25, z: -0.42 },
      { x: -0.15, z: -0.42 }
    ]
  },
  hra: {
    start: 26,
    cil: [
      { radek: 2, sloupec: 7 },
      { radek: 3, sloupec: 7 },
      { radek: 4, sloupec: 7 },
      { radek: 5, sloupec: 7 },
      { radek: 6, sloupec: 7 },
      { radek: 7, sloupec: 7 }
    ],
    domecek: [
      { x: 0.24, z: -1.13 },
      { x: 0.34, z: -1.13 },
      { x: 0.24, z: -1.03 },
      { x: 0.34, z: -1.03 }
    ]
  },
  zluta: { start: 13, cil: [] },
  zelena: { start: 39, cil: [] }
};

function poziceMrizky(policko) {
  return {
    x: (policko.sloupec - 7.5) * KROK_POLICKA,
    y: VYSKA_POLICKA,
    z: Z_DESKY + (policko.radek - 7.5) * KROK_POLICKA
  };
}

function pozicePostupu(strana, postup, poradi) {
  if (postup === -1) {
    var doma = tymy[strana].domecek[poradi];
    return { x: doma.x, y: VYSKA_FIGURKY, z: doma.z };
  }
  var pozice;
  if (postup <= 52) {
    pozice = poziceMrizky(spolecnaDraha[(tymy[strana].start + postup) % spolecnaDraha.length]);
  } else {
    pozice = poziceMrizky(tymy[strana].cil[Math.min(postup - 53, 5)]);
  }
  pozice.y = VYSKA_FIGURKY;
  return pozice;
}

function novyBox(parent, position, width, height, depth, color) {
  var box = document.createElement('a-box');
  box.setAttribute('position', position.x + ' ' + position.y + ' ' + position.z);
  box.setAttribute('width', width);
  box.setAttribute('height', height);
  box.setAttribute('depth', depth);
  box.setAttribute('color', color);
  parent.appendChild(box);
  return box;
}

AFRAME.registerComponent('ludo-deska', {
  init: function () {
    var el = this.el;
    novyBox(el, { x: 0, y: 0.56, z: Z_DESKY }, 0.88, 0.035, 0.88, '#76563c');
    novyBox(el, { x: 0, y: 0.581, z: Z_DESKY }, 0.85, 0.012, 0.85, '#f1dfb8');

    [
      { x: -0.29, z: -1.08, color: BARVY.zluta },
      { x: 0.29, z: -1.08, color: BARVY.hra },
      { x: -0.2, z: -0.47, color: BARVY.hrac },
      { x: 0.29, z: -0.52, color: BARVY.zelena }
    ].forEach(function (domecek) {
      novyBox(el, { x: domecek.x, y: 0.591, z: domecek.z }, 0.23, 0.008, 0.23, domecek.color);
    });

    spolecnaDraha.forEach(function (policko, index) {
      var barva = '#fff8e8';
      if (BEZPECNA_POLICKA.indexOf(index) !== -1) {
        barva = index === 0 ? BARVY.hrac : index === 26 ? BARVY.hra : '#e5c54a';
      }
      novyBox(el, poziceMrizky(policko), 0.044, 0.012, 0.044, barva);
    });

    [
      { strana: 'hrac', barva: '#83b9e8' },
      { strana: 'hra', barva: '#efa09a' },
      { strana: 'zluta', barva: '#fae98c' },
      { strana: 'zelena', barva: '#9bd0a7' }
    ].forEach(function (tym) {
      tymy[tym.strana].cil.forEach(function (policko) {
        novyBox(el, poziceMrizky(policko), 0.044, 0.012, 0.044, tym.barva);
      });
    });

    ['hrac', 'hra'].forEach(function (strana) {
      tymy[strana].domecek.forEach(function (slot) {
        novyBox(el, { x: slot.x, y: VYSKA_POLICKA, z: slot.z }, 0.075, 0.012, 0.075, '#fff4dc');
      });
    });
  }
});

function dalsiPostup(postup, hod) {
  if (postup === -1) {
    return hod === 6 ? 0 : -1;
  }
  if (postup >= 58 || postup + hod > 58) {
    return -1;
  }
  return postup + hod;
}

function idFigurky(strana, poradi) {
  return '#' + strana + '-figurka-' + poradi;
}

AFRAME.registerComponent('kostka-hod', {
  init: function () {
    var el = this.el;
    this.onDotyk = function () {
      var scene = el.sceneEl;
      var logika = scene.querySelector('#herni-logika');
      var hra = logika && logika.components['tah-proti-hre'];
      if (!hra) {
        throw new Error('Chybí komponenta tah-proti-hre.');
      }
      if (hra.faze !== 'hrac-hazi') {
        return;
      }
      scene.emit('hod-kostkou', {
        vlastnik: 'hrac',
        hod: Math.floor(Math.random() * 6) + 1
      }, false);
    };
    el.addEventListener('dotyk', this.onDotyk);
  },
  remove: function () {
    this.el.removeEventListener('dotyk', this.onDotyk);
  }
});

AFRAME.registerComponent('figurku-hry', {
  schema: {
    strana: { type: 'string', default: 'hrac' },
    poradi: { type: 'int', default: 0 },
    postup: { type: 'int', default: -1 }
  },
  init: function () {
    var self = this;
    this.cekaNaPusteni = false;
    this.hod = 0;
    this.onRoll = function (event) {
      if (self.data.strana === 'hrac' && event.detail.vlastnik === 'hrac') {
        self.hod = event.detail.hod;
        self.cekaNaPusteni = true;
      }
    };
    this.onPusteno = function () {
      var logika = self.el.sceneEl.querySelector('#herni-logika');
      var hra = logika && logika.components['tah-proti-hre'];
      if (!hra) {
        throw new Error('Chybí komponenta tah-proti-hre.');
      }
      if (self.data.strana !== 'hrac' || !self.cekaNaPusteni || hra.faze !== 'hrac-vybirani') {
        self.umisti();
        return;
      }

      var cilovyPostup = dalsiPostup(self.data.postup, self.hod);
      if (cilovyPostup < 0) {
        self.umisti();
        return;
      }

      var cil = pozicePostupu(self.data.strana, cilovyPostup, self.data.poradi);
      var pozice = self.el.getAttribute('position');
      var dx = pozice.x - cil.x;
      var dz = pozice.z - cil.z;
      if (Math.sqrt(dx * dx + dz * dz) > 0.04) {
        self.umisti();
        return;
      }

      self.el.setAttribute('figurku-hry', 'postup', cilovyPostup);
      self.cekaNaPusteni = false;
      self.el.sceneEl.emit('tah-hrace-dokoncen', {
        poradi: self.data.poradi,
        postup: cilovyPostup,
        hod: self.hod
      }, false);
    };
    this.el.sceneEl.addEventListener('hod-kostkou', this.onRoll);
    this.el.addEventListener('pusteno', this.onPusteno);
  },
  umisti: function () {
    this.el.setAttribute('position', pozicePostupu(this.data.strana, this.data.postup, this.data.poradi));
  },
  update: function (oldData) {
    if (!oldData || oldData.postup !== this.data.postup) {
      this.umisti();
    }
  },
  remove: function () {
    this.el.sceneEl.removeEventListener('hod-kostkou', this.onRoll);
    this.el.removeEventListener('pusteno', this.onPusteno);
  }
});

AFRAME.registerComponent('skore-hodu', {
  init: function () {
    var self = this;
    this.soucet = 0;
    this.onRoll = function (event) {
      if (event.detail.vlastnik === 'hrac') {
        self.soucet += event.detail.hod;
      }
      var kdo = event.detail.vlastnik === 'hrac' ? 'Tvůj hod' : 'Hod hry';
      self.el.setAttribute('value', kdo + ': ' + event.detail.hod + ' | Skóre: ' + self.soucet);
    };
    this.onTurn = function (event) {
      var text = event.detail && event.detail.bonus ? 'Šestka! Hoď znovu' : 'Ty házíš';
      self.el.setAttribute('value', text + ' | Skóre: ' + self.soucet);
    };
    this.onAiTurn = function () {
      self.el.setAttribute('value', 'Hra je na tahu | Skóre: ' + self.soucet);
    };
    this.onGameEnd = function (event) {
      self.el.setAttribute('value', (event.detail.vitez === 'hrac' ? 'Vyhrál jsi!' : 'Vyhrála hra!') + ' | Skóre: ' + self.soucet);
    };
    this.el.sceneEl.addEventListener('hod-kostkou', this.onRoll);
    this.el.sceneEl.addEventListener('tah-hrac', this.onTurn);
    this.el.sceneEl.addEventListener('tah-hra', this.onAiTurn);
    this.el.sceneEl.addEventListener('hra-konec', this.onGameEnd);
  },
  remove: function () {
    this.el.sceneEl.removeEventListener('hod-kostkou', this.onRoll);
    this.el.sceneEl.removeEventListener('tah-hrac', this.onTurn);
    this.el.sceneEl.removeEventListener('tah-hra', this.onAiTurn);
    this.el.sceneEl.removeEventListener('hra-konec', this.onGameEnd);
  }
});

AFRAME.registerComponent('tah-proti-hre', {
  init: function () {
    var self = this;
    this.scene = this.el.sceneEl;
    this.faze = 'hrac-hazi';
    this.timer = null;
    this.onRoll = function (event) {
      self.zpracujHod(event.detail);
    };
    this.onHumanMove = function (event) {
      self.zpracujTahHrace(event.detail);
    };
    this.scene.addEventListener('hod-kostkou', this.onRoll);
    this.scene.addEventListener('tah-hrace-dokoncen', this.onHumanMove);
  },
  figurky: function (strana) {
    var seznam = [];
    for (var i = 0; i < 4; i++) {
      var el = this.scene.querySelector(idFigurky(strana, i));
      if (!el || !el.components['figurku-hry']) {
        throw new Error('Chybí figurka ' + strana + ' nebo její komponenta.');
      }
      seznam.push(el);
    }
    return seznam;
  },
  legalniTahy: function (strana, hod) {
    return this.figurky(strana).map(function (el) {
      var komponenta = el.components['figurku-hry'];
      return {
        el: el,
        poradi: komponenta.data.poradi,
        postup: dalsiPostup(komponenta.data.postup, hod),
        aktualni: komponenta.data.postup
      };
    }).filter(function (tah) {
      return tah.postup >= 0;
    });
  },
  zpracujHod: function (detail) {
    if (detail.vlastnik === 'hrac') {
      if (this.faze !== 'hrac-hazi') {
        return;
      }
      this.faze = 'hrac-vybirani';
      if (!this.legalniTahy('hrac', detail.hod).length) {
        if (detail.hod === 6) {
          this.faze = 'hrac-hazi';
          this.scene.emit('tah-hrac', { bonus: true }, false);
        } else {
          this.zahajTahHry();
        }
      }
      return;
    }

    if (detail.vlastnik !== 'hra' || this.faze !== 'hra-hazi') {
      return;
    }
    this.faze = 'hra-vybirani';
    var mozneTahy = this.legalniTahy('hra', detail.hod);
    if (!mozneTahy.length) {
      if (detail.hod === 6) {
        this.zahajHodHry();
      } else {
        this.vratTahHracovi();
      }
      return;
    }

    var tah = this.vyberTahHry(mozneTahy);
    tah.el.setAttribute('figurku-hry', 'postup', tah.postup);
    this.vyhodSouperovuFigurku('hra', tah.postup);
    if (this.maVyhrano('hra')) {
      this.ukonciHru('hra');
      return;
    }
    if (detail.hod === 6) {
      this.zahajHodHry();
    } else {
      this.vratTahHracovi();
    }
  },
  vyberTahHry: function (tahy) {
    var self = this;
    var utok = tahy.filter(function (tah) {
      return self.lzeVyhodit('hra', tah.postup);
    });
    if (utok.length) {
      return utok[0];
    }
    tahy.sort(function (a, b) {
      if (a.aktualni === -1 && b.aktualni !== -1) {
        return -1;
      }
      if (b.aktualni === -1 && a.aktualni !== -1) {
        return 1;
      }
      return b.aktualni - a.aktualni;
    });
    return tahy[0];
  },
  maVyhrano: function (strana) {
    return this.figurky(strana).every(function (el) {
      return el.components['figurku-hry'].data.postup === 58;
    });
  },
  lzeVyhodit: function (strana, postup) {
    if (postup > 52) {
      return false;
    }
    var index = (tymy[strana].start + postup) % spolecnaDraha.length;
    if (BEZPECNA_POLICKA.indexOf(index) !== -1) {
      return false;
    }
    var souper = strana === 'hrac' ? 'hra' : 'hrac';
    return this.figurky(souper).some(function (el) {
      var postupSoupera = el.components['figurku-hry'].data.postup;
      return postupSoupera >= 0 && postupSoupera <= 52 &&
        (tymy[souper].start + postupSoupera) % spolecnaDraha.length === index;
    });
  },
  vyhodSouperovuFigurku: function (strana, postup) {
    if (!this.lzeVyhodit(strana, postup)) {
      return;
    }
    var index = (tymy[strana].start + postup) % spolecnaDraha.length;
    var souper = strana === 'hrac' ? 'hra' : 'hrac';
    this.figurky(souper).forEach(function (el) {
      var postupSoupera = el.components['figurku-hry'].data.postup;
      if (postupSoupera >= 0 && postupSoupera <= 52 &&
          (tymy[souper].start + postupSoupera) % spolecnaDraha.length === index) {
        el.setAttribute('figurku-hry', 'postup', -1);
      }
    });
  },
  zpracujTahHrace: function (detail) {
    if (this.faze !== 'hrac-vybirani') {
      return;
    }
    this.faze = 'tah-zpracovan';
    this.vyhodSouperovuFigurku('hrac', detail.postup);
    if (this.maVyhrano('hrac')) {
      this.ukonciHru('hrac');
    } else if (detail.hod === 6) {
      this.faze = 'hrac-hazi';
      this.scene.emit('tah-hrac', { bonus: true }, false);
    } else {
      this.zahajTahHry();
    }
  },
  zahajTahHry: function () {
    var self = this;
    this.faze = 'hra-ceka';
    this.scene.emit('tah-hra', {}, false);
    this.timer = setTimeout(function () {
      if (self.faze === 'hra-ceka') {
        self.zahajHodHry();
      }
    }, 650);
  },
  zahajHodHry: function () {
    var self = this;
    this.faze = 'hra-ceka';
    this.timer = setTimeout(function () {
      if (self.faze !== 'hra-ceka') {
        return;
      }
      self.faze = 'hra-hazi';
      self.scene.emit('hod-kostkou', {
        vlastnik: 'hra',
        hod: Math.floor(Math.random() * 6) + 1
      }, false);
    }, 650);
  },
  vratTahHracovi: function () {
    this.faze = 'hrac-hazi';
    this.scene.emit('tah-hrac', {}, false);
  },
  ukonciHru: function (vitez) {
    this.faze = 'konec';
    this.scene.emit('hra-konec', { vitez: vitez }, false);
  },
  remove: function () {
    this.scene.removeEventListener('hod-kostkou', this.onRoll);
    this.scene.removeEventListener('tah-hrace-dokoncen', this.onHumanMove);
    if (this.timer !== null) {
      clearTimeout(this.timer);
    }
  }
});
