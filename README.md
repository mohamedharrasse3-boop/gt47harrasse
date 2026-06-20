# GT47HARRASSE0

> لعبة من تصميم وتطوير **HARRASSE STUDIOS** — صنع في المغرب 🇲🇦
> Prototype 3D in the browser inspired by GTA, set in **Fez · Hay Jami3i** (the Cité Universitaire of Fez).

![logo](https://img.shields.io/badge/HARRASSE_STUDIOS-GT47HARRASSE0-C1272D?style=for-the-badge)

## 🎮 كيفاش تلعب

1. **حمل الـ repo** (ولا اختار الـ branch فالـ GitHub).
2. **شغل خادم محلي** فالـ folder `gt47harrasse/` (الـ ES modules ما خداماش بـ `file://`):

   ```bash
   # Python 3
   python3 -m http.server 8080

   # ولا Node.js
   npx serve .
   ```

3. حل الناڤيگاتور على: <http://localhost:8080>

> **مهم:** اللعبة كتحتاج WebGL + ES Modules. شارك ديال 2020+ (Chrome / Edge / Firefox / Safari).

## 🎯 التحكم

| المفاتيح | الفعل |
|---|---|
| `W A S D` | التنقل (مشي ولا قيادة) |
| `SHIFT` | الجري (راجل) |
| `SPACE` | قفز / فتح المظلة / فرامل اليد |
| `E` | ركوب / نزول السيارة |
| `الفأرة` | تحريك الكاميرا |
| `ESC` | تحرير الفأرة |

## ✨ الميزات

- 🪂 **سينة افتتاحية**: تطيح من طائرة `HARRASSE`، تفتح المظلة، تنزل فالحي الجامعي
- 🗺️ **خريطة فاس · الحي الجامعي**: 9 مباني (Bloc A/B/C/D, Cafeteria, Bibliothèque, Tower, Admin, Resto U)، جامع بمنارة، حيطان، شجر النخيل
- 🚗 **5 أنواع ديال السيارات** بـ HARRASSE: Dacia Logan, Mercedes 207, Petit Taxi, Peugeot 205, Renault Express
- 💧 **ماء بـ Three.js Water Shader** (انعكاسات + تموجات)
- 👥 **NPCs** كيتمشاو فالحي
- 🌴 **+90 شجرة نخيل** متناثرة
- 🏷️ **HARRASSE branding** فكل بلاصة: على الطيارة، السيارات، الملابس، اللوحات، المباني، المظلة
- 🗺️ **خريطة صغيرة** فالـ HUD

## 🏗️ البنية

```
gt47harrasse/
├── index.html
├── css/style.css
└── js/
    ├── main.js              ← orchestrator + game loop
    ├── config.js            ← vehicles + map config
    ├── input.js             ← keyboard + mouse + pointer lock
    ├── branding.js          ← HARRASSE logos as canvas textures
    ├── entities/
    │   ├── player.js        ← character + animations
    │   ├── vehicle.js       ← Dacia, Mercedes 207, Taxi, Peugeot, Renault
    │   └── plane.js         ← intro plane + parachute
    └── world/
        ├── terrain.js       ← ground + roads
        ├── buildings.js     ← dorms, mosque, walls, billboards
        ├── water.js         ← Three.js Water shader
        ├── trees.js         ← palm trees
        └── npcs.js          ← walking NPCs
```

## ⚠️ ملاحظة

هاد المشروع **prototype**، ماشي لعبة تجارية كاملة. الموديلات 3D مبسطة (low-poly)، لأن لعبة بحال GTA الحقيقية كتحتاج فرق ديال مئات المطورين وسنين ديال الخدمة. هاد الـ code كيوريك **نموذج قابل للعب** يمكن لك تبني عليه أكثر.

## 📜 الترخيص

من تطوير **HARRASSE STUDIOS** · صنع في المغرب 🇲🇦
