// Written by scripts/render-stills.mjs. Do not edit.
import type { Still } from "../types";
import engineMapNarrowDark from "./engine-map-narrow-dark.webp";
import engineMapNarrowLight from "./engine-map-narrow-light.webp";
import engineMapWideDark from "./engine-map-wide-dark.webp";
import engineMapWideLight from "./engine-map-wide-light.webp";
import gradesNarrowDark from "./grades-narrow-dark.webp";
import gradesNarrowLight from "./grades-narrow-light.webp";
import gradesWideDark from "./grades-wide-dark.webp";
import gradesWideLight from "./grades-wide-light.webp";
import leadsNarrowDark from "./leads-narrow-dark.webp";
import leadsNarrowLight from "./leads-narrow-light.webp";
import leadsWideDark from "./leads-wide-dark.webp";
import leadsWideLight from "./leads-wide-light.webp";
import platformNarrowDark from "./platform-narrow-dark.webp";
import platformNarrowLight from "./platform-narrow-light.webp";
import platformWideDark from "./platform-wide-dark.webp";
import platformWideLight from "./platform-wide-light.webp";
import radarMapNarrowDark from "./radar-map-narrow-dark.webp";
import radarMapNarrowLight from "./radar-map-narrow-light.webp";
import radarMapWideDark from "./radar-map-wide-dark.webp";
import radarMapWideLight from "./radar-map-wide-light.webp";
import radarNarrowDark from "./radar-narrow-dark.webp";
import radarNarrowLight from "./radar-narrow-light.webp";
import radarWideDark from "./radar-wide-dark.webp";
import radarWideLight from "./radar-wide-light.webp";
import sieveNarrowDark from "./sieve-narrow-dark.webp";
import sieveNarrowLight from "./sieve-narrow-light.webp";
import sieveWideDark from "./sieve-wide-dark.webp";
import sieveWideLight from "./sieve-wide-light.webp";
import signalsNarrowDark from "./signals-narrow-dark.webp";
import signalsNarrowLight from "./signals-narrow-light.webp";
import signalsWideDark from "./signals-wide-dark.webp";
import signalsWideLight from "./signals-wide-light.webp";

export const stills: Partial<Record<string, Still>> = {
  "sieve": {
    key: "ef3f5d3b177b",
    wide: { dark: sieveWideDark.src, light: sieveWideLight.src, labels: {"input":{"y":5.2},"inactive":{"y":15.25},"no website":{"y":26.24},"duplicate":{"y":40.21},"team size":{"y":53.67},"timezone":{"y":66.67},"passed":{"y":83},"review":{"y":93.05}}, leads: "M142.4 28.4H296.0L314.0 30.5M294.3 69.0H296.0L314.0 89.5M291.8 154.0H296.0L314.0 154.0M289.3 236.0H296.0L314.0 236.0M286.9 315.1H296.0L314.0 315.1M284.7 391.4H296.0L314.0 391.4M211.5 488.1H296.0L314.0 487.2M205.9 545.4H296.0L314.0 546.2" },
    narrow: { dark: sieveNarrowDark.src, light: sieveNarrowLight.src, labels: {"input":{"y":9.06},"inactive":{"y":21.56},"no website":{"y":30.8},"duplicate":{"y":41.68},"team size":{"y":52.75},"timezone":{"y":63.5},"passed":{"y":74.97},"review":{"y":87.57}}, leads: "M85.1 60.0H170.0L188.0 43.1M131.5 367.5H170.0L188.0 356.8M127.8 406.2H170.0L188.0 416.8" },
  },
  "engine-map": {
    key: "44c2d209e1e4",
    wide: { dark: engineMapWideDark.src, light: engineMapWideLight.src, labels: {"stage1":{"y":16.04,"x":39.02,"matrix":"1.2880, 0.2585, -0.5234, 0.7127, 0, 0","from":776},"stage2":{"y":29.99,"x":48.37,"matrix":"1.3586, 0.2813, -0.5045, 0.7755, 0, 0","from":776},"stage3":{"y":25.14,"x":64.12,"matrix":"1.3641, 0.2733, -0.4282, 0.7534, 0, 0","from":776},"stage4":{"y":35.29,"x":19.39,"matrix":"1.3325, 0.2902, -0.6432, 0.8001, 0, 0","from":776},"stage5":{"y":46.33,"x":43.87,"matrix":"1.4168, 0.3091, -0.5500, 0.8525, 0, 0","from":776},"stage6":{"y":57.62,"x":10.13,"matrix":"1.4032, 0.3292, -0.7298, 0.9078, 0, 0","from":776},"stage7":{"y":64.45,"x":47.78,"matrix":"1.4963, 0.3416, -0.5591, 0.9422, 0, 0","from":776},"stage8":{"y":85.72,"x":66.66,"matrix":"1.6174, 0.3817, -0.4934, 1.0532, 0, 0","from":776},"review":{"y":64.97,"x":88.9}}, leads: "" },
    narrow: { dark: engineMapNarrowDark.src, light: engineMapNarrowLight.src, labels: {"stage1":{"y":21.21,"x":37.82,"matrix":"0.4069, 0.0826, -0.1633, 0.2276, 0, 0","from":700},"stage2":{"y":33.78,"x":48.28,"matrix":"0.4267, 0.0890, -0.1580, 0.2454, 0, 0","from":700},"stage3":{"y":29.42,"x":65.82,"matrix":"0.4283, 0.0868, -0.1366, 0.2392, 0, 0","from":700},"stage4":{"y":38.52,"x":16.1,"matrix":"0.4195, 0.0915, -0.1966, 0.2523, 0, 0","from":700},"stage5":{"y":48.35,"x":43.31,"matrix":"0.4429, 0.0968, -0.1705, 0.2669, 0, 0","from":700},"stage6":{"y":58.32,"x":6.14,"matrix":"0.4392, 0.1023, -0.2198, 0.2821, 0, 0","from":700},"stage7":{"y":64.33,"x":47.66,"matrix":"0.4647, 0.1057, -0.1730, 0.2915, 0, 0","from":700},"stage8":{"y":82.85,"x":68.31,"matrix":"0.4975, 0.1165, -0.1553, 0.3214, 0, 0","from":700},"review":{"y":64.75,"x":92.72}}, leads: "" },
  },
  "radar-map": {
    key: "d5cc7a86e71f",
    wide: { dark: radarMapWideDark.src, light: radarMapWideLight.src, labels: {"stage1":{"y":41.32,"x":12.84,"matrix":"1.3579, 0.3033, -0.6914, 0.8367, 0, 0","from":748},"stage2":{"y":82.81,"x":7.93,"matrix":"1.5103, 0.3797, -0.7996, 1.0479, 0, 0","from":748},"stage3":{"y":45.81,"x":43.39,"matrix":"1.4275, 0.3112, -0.5568, 0.8584, 0, 0","from":748},"stage4":{"y":52.05,"x":58.15,"matrix":"1.4783, 0.3223, -0.4961, 0.8890, 0, 0","from":748},"stage5":{"y":42.84,"x":70.51,"matrix":"1.4612, 0.3060, -0.4257, 0.8440, 0, 0","from":748}}, leads: "" },
    narrow: { dark: radarMapNarrowDark.src, light: radarMapNarrowLight.src, labels: {"stage1":{"y":44.03,"x":8.9,"matrix":"0.4221, 0.0942, -0.2075, 0.2598, 0, 0","from":685},"stage2":{"y":80.02,"x":4.16,"matrix":"0.4633, 0.1146, -0.2349, 0.3160, 0, 0","from":685},"stage3":{"y":47.97,"x":42.39,"matrix":"0.4410, 0.0964, -0.1710, 0.2657, 0, 0","from":685},"stage4":{"y":53.43,"x":58.52,"matrix":"0.4546, 0.0994, -0.1547, 0.2740, 0, 0","from":685},"stage5":{"y":45.36,"x":72.09,"matrix":"0.4501, 0.0950, -0.1356, 0.2618, 0, 0","from":685}}, leads: "" },
  },
  "radar": {
    key: "627e21e7beb4",
    wide: { dark: radarWideDark.src, light: radarWideLight.src, labels: {"sources":{"y":8.74},"postings":{"y":28.29},"toModel":{"y":50.78},"matches":{"y":76.39}}, leads: "M333.4 85.9H348.0L366.0 25.3M318.6 113.2H348.0L366.0 81.8M257.8 131.7H348.0L366.0 146.8M197.6 143.8H348.0L366.0 220.8" },
    narrow: { dark: radarNarrowDark.src, light: radarNarrowLight.src, labels: {"sources":{"y":9.58},"postings":{"y":30.87},"toModel":{"y":55.48},"matches":{"y":83.61}}, leads: "M184.1 111.7H188.0L206.0 79.0M147.7 122.8H188.0L206.0 142.0M112.2 129.9H188.0L206.0 214.0" },
  },
  "platform": {
    key: "fdd6ee8ba0d4",
    wide: { dark: platformWideDark.src, light: platformWideLight.src, labels: {"service1":{"y":14.63,"x":12.33,"matrix":"0.9069, 0.1615, -0.5117, 0.3650, 0, 0","from":584},"service2":{"y":20.22,"x":31.23,"matrix":"0.9615, 0.1713, -0.4646, 0.3870, 0, 0","from":584},"service3":{"y":26.15,"x":51.28,"matrix":"1.0211, 0.1819, -0.4106, 0.4111, 0, 0","from":584},"topRow":{"y":23.7},"coreRow":{"y":49.53},"baseRow":{"y":77.21}}, leads: "M339.4 68.5H348.0L366.0 68.5M336.5 145.7H348.0L366.0 143.1M330.6 220.6H348.0L366.0 223.1" },
    narrow: { dark: platformNarrowDark.src, light: platformNarrowLight.src, labels: {"service1":{"y":20.27,"x":6.87,"matrix":"0.6037, 0.1097, -0.3302, 0.2476, 0, 0","from":587},"service2":{"y":25.19,"x":25.68,"matrix":"0.6349, 0.1153, -0.3031, 0.2604, 0, 0","from":587},"service3":{"y":30.37,"x":45.46,"matrix":"0.6685, 0.1214, -0.2727, 0.2742, 0, 0","from":587},"topRow":{"y":18.44},"coreRow":{"y":50.2},"baseRow":{"y":84.21}}, leads: "" },
  },
  "signals": {
    key: "642e832eceb6",
    wide: { dark: signalsWideDark.src, light: signalsWideLight.src, labels: {"dropped":{"y":23.14},"routed":{"y":42.69},"person":{"y":64.24}}, leads: "M70.1 81.7H348.0L366.0 66.9M286.9 108.6H348.0L366.0 123.4M340.9 185.7H348.0L366.0 185.6" },
    narrow: { dark: signalsNarrowDark.src, light: signalsNarrowLight.src, labels: {"dropped":{"y":15.05},"routed":{"y":44.35},"person":{"y":73.66}}, leads: "M38.6 56.4H188.0L206.0 28.0M165.2 72.3H188.0L206.0 82.5" },
  },
  "leads": {
    key: "b4ad127d50a1",
    wide: { dark: leadsWideDark.src, light: leadsWideLight.src, labels: {"A":{"y":17.74},"B":{"y":34.35},"C":{"y":50.95}}, leads: "M242.4 72.1H348.0L366.0 51.3M273.5 96.9H348.0L366.0 99.3M321.1 128.8H348.0L366.0 147.3" },
    narrow: { dark: leadsNarrowDark.src, light: leadsNarrowLight.src, labels: {"A":{"y":11.06},"B":{"y":35.79},"C":{"y":60.53}}, leads: "M138.5 50.6H188.0L206.0 20.6M156.9 65.2H188.0L206.0 66.6M184.9 83.9H188.0L206.0 112.6" },
  },
  "grades": {
    key: "650e799a1094",
    wide: { dark: gradesWideDark.src, light: gradesWideLight.src, labels: {"right":{"y":25.38},"half":{"y":41.99},"wrong":{"y":58.6},"none":{"y":75.21}}, leads: "" },
    narrow: { dark: gradesNarrowDark.src, light: gradesNarrowLight.src, labels: {"right":{"y":15.93},"half":{"y":38.93},"wrong":{"y":61.93},"none":{"y":84.93}}, leads: "" },
  },
};
