var draha = [
  { x: 0, y: 0.68, z: -0.32 },
  { x: 0.12, y: 0.68, z: -0.32 },
  { x: 0.18, y: 0.68, z: -0.38 },
  { x: 0.18, y: 0.68, z: -0.46 },
  { x: 0.18, y: 0.68, z: -0.54 },
  { x: 0.12, y: 0.68, z: -0.62 },
  { x: 0, y: 0.68, z: -0.68 },
  { x: -0.12, y: 0.68, z: -0.68 },
  { x: -0.18, y: 0.68, z: -0.62 },
  { x: -0.18, y: 0.68, z: -0.54 },
  { x: -0.18, y: 0.68, z: -0.46 },
  { x: -0.12, y: 0.68, z: -0.38 }
];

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
    index: { type: 'int', default: 0 }
  },
  init: function () {
    var self = this;
    this.cekaNaPusteni = false;
    this.cilovyIndex = this.data.index;
    this.onRoll = function (event) {
      if (self.data.strana !== 'hrac' || event.detail.vlastnik !== 'hrac') {
        return;
      }
      self.cilovyIndex = (self.data.index + event.detail.hod) % draha.length;
      self.cekaNaPusteni = true;
    };
    this.onPusteno = function () {
      if (self.data.strana !== 'hrac') {
        return;
      }
      if (!self.cekaNaPusteni) {
        self.el.setAttribute('position', draha[self.data.index]);
        return;
      }

      var pozice = self.el.getAttribute('position');
      var nejblizsi = 0;
      var nejmensiVzdalenost = Infinity;
      draha.forEach(function (policko, index) {
        var dx = policko.x - pozice.x;
        var dz = policko.z - pozice.z;
        var vzdalenost = Math.sqrt(dx * dx + dz * dz);
        if (vzdalenost < nejmensiVzdalenost) {
          nejmensiVzdalenost = vzdalenost;
          nejblizsi = index;
        }
      });

      if (nejblizsi === self.cilovyIndex && nejmensiVzdalenost <= 0.1) {
        self.el.setAttribute('figurku-hry', 'index', self.cilovyIndex);
        self.cekaNaPusteni = false;
        self.el.sceneEl.emit('tah-hrace-dokoncen', {}, false);
      } else {
        self.el.setAttribute('position', draha[self.data.index]);
      }
    };
    this.el.sceneEl.addEventListener('hod-kostkou', this.onRoll);
    this.el.addEventListener('pusteno', this.onPusteno);
  },
  update: function (oldData) {
    if (!oldData || oldData.index !== this.data.index) {
      this.el.setAttribute('position', draha[this.data.index]);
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
      var vlastnik = event.detail.vlastnik;
      if (vlastnik === 'hrac') {
        self.soucet += event.detail.hod;
      }
      var kdo = vlastnik === 'hrac' ? 'Ty' : 'Hra';
      self.el.setAttribute('value', kdo + ': ' + event.detail.hod + ' | Skóre: ' + self.soucet);
    };
    this.onTurn = function () {
      self.el.setAttribute('value', 'Ty házíš | Skóre: ' + self.soucet);
    };
    this.el.sceneEl.addEventListener('hod-kostkou', this.onRoll);
    this.el.sceneEl.addEventListener('tah-hrac', this.onTurn);
  },
  remove: function () {
    this.el.sceneEl.removeEventListener('hod-kostkou', this.onRoll);
    this.el.sceneEl.removeEventListener('tah-hrac', this.onTurn);
  }
});

AFRAME.registerComponent('tah-proti-hre', {
  init: function () {
    var self = this;
    this.scene = this.el.sceneEl;
    this.faze = 'hrac-hazi';
    this.timer = null;
    this.onRoll = function (event) {
      var vlastnik = event.detail.vlastnik;
      if (vlastnik === 'hrac') {
        if (self.faze === 'hrac-hazi') {
          self.faze = 'hrac-posouva';
        }
        return;
      }
      if (vlastnik !== 'hra' || self.faze !== 'hra-hazi') {
        return;
      }

      var figurka = self.scene.querySelector('#figurku-hra');
      if (!figurka || !figurka.components['figurku-hry']) {
        throw new Error('Chybí soupeřova figurka nebo komponenta figurku-hry.');
      }
      self.faze = 'hra-posouva';
      var index = figurka.components['figurku-hry'].data.index;
      figurka.setAttribute('figurku-hry', 'index', (index + event.detail.hod) % draha.length);
      self.timer = setTimeout(function () {
        self.faze = 'hrac-hazi';
        self.scene.emit('tah-hrac', {}, false);
      }, 700);
    };
    this.onPlayerMove = function () {
      if (self.faze !== 'hrac-posouva') {
        return;
      }
      self.faze = 'hra-ceka';
      self.timer = setTimeout(function () {
        if (self.faze !== 'hra-ceka') {
          return;
        }
        self.faze = 'hra-hazi';
        self.scene.emit('hod-kostkou', {
          vlastnik: 'hra',
          hod: Math.floor(Math.random() * 6) + 1
        }, false);
      }, 500);
    };
    this.scene.addEventListener('hod-kostkou', this.onRoll);
    this.scene.addEventListener('tah-hrace-dokoncen', this.onPlayerMove);
  },
  remove: function () {
    this.scene.removeEventListener('hod-kostkou', this.onRoll);
    this.scene.removeEventListener('tah-hrace-dokoncen', this.onPlayerMove);
    if (this.timer !== null) {
      clearTimeout(this.timer);
    }
  }
});
