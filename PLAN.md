# Plán implementace: Člověče, nezlob se

## 1. Cíl
Veselá VR mini hra s jednoduchou deskou Člověče, nezlob se, kostkou a jedním lidským hráčem proti soupeři řízenému hrou. Hráč ručně posouvá svou figurku, hra automaticky provádí tah soupeře a ukazatel zaznamenává hody.

## 2. Scéna
- Čtvercový herní koberec s barevnými políčky, přibližně 1,4 × 1,4 m, před hráčem na zemi, střed (0, -0.35, -1.6).
- Dvě barevné startovní zóny a jednoduchá smyčková dráha na koberci; hráčova a soupeřova figurka stojí poblíž startů.
- Dvě figurky odlišené základními barvami, každá alespoň 0,08 m vysoká.
- Velká kostka přibližně 0,15 m, na dosah ruky před hráčem, přibližně (0, 0.75, -0.45); vedle ní textový ukazatel hodu a skóre.
- Pouze A-Frame primitiva a `a-text`, bez dalších světel, stínů a externích modelů.

## 3. Interakce
- Hráč namíří rukou na kostku a štípne nebo se kostky dotkne prstem; kostka ukáže náhodný výsledek 1–6 a aktualizuje skóre.
- Hráč chytí svou figurku rukou, přenese ji podle hodu na zvolené políčko a pustí.
- Po hráčově tahu hra sama hodí soupeři a posune jeho figurku podle výsledku; poté je znovu řada na hráči.

## 4. Komponenty
- `kostka-hod`: Po události `dotyk` kostku hodí a předá výsledek ukazateli skóre.
- `figurku-hry`: Označí figurku jako uchopitelnou pro ruční přemístění.
- `skore-hodu`: Zobrazuje poslední hod a průběžný součet výsledků.
- `tah-proti-hre`: Po hráčově tahu provede jednoduchý automatický hod a posun soupeřovy figurky.

## 5. Kroky implementace
1. Přidat koberec, políčka dráhy, dvě startovní zóny a figurky hráče i soupeře do části SCÉNA v `index.html`.
2. Přidat kostku s atributem `tlacitko` a čitelný textový ukazatel.
3. Implementovat komponenty kostky, figurky, skóre a jednoduchého tahu soupeře v `js/main.js`.
4. Propojit hod hráče i automatický hod soupeře se skóre a posunem příslušné figurky.
5. Ověřit polohu a velikost objektů pro použití rukama i čitelnost textu.

## 6. Předpoklady
- Pro jednoduchost má hráč i hra po jedné figurce a střídají se vždy jeden tah za druhým.
- Skóre je součet hodů hráče; ukazatel současně zobrazuje poslední hod hráče nebo hry.
- Kostka je ovládána jako tlačítko; stisk zahájí hráčův tah a po něm automaticky následuje tah hry.

## 7. Mimo rozsah
- Kompletní pravidla Člověče, nezlob se, více hráčů, vyhazování figurek, cílový domeček a detekce vítěze.
- Fyzikální simulace hodu kostkou, ukládání skóre a multiplayer.
