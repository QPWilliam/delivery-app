export const decodePolyline = (t, e) => {
  // Source: https://github.com/react-community/react-native-maps/blob/master/example/examples/utils.js
  let n,
    o,
    u = 0,
    l = 0,
    r = 0,
    h = 0,
    i = 0,
    a = null,
    d = [];
  t = t || "";
  e = e || 1e5;
  a = t.length;
  let c = 0;
  while (c < a) {
    o = 0;
    l = 0;
    do {
      n = t.charCodeAt(c++) - 63;
      l |= (31 & n) << o;
      o += 5;
    } while (n >= 32);
    u = 1 & l ? ~(l >> 1) : l >> 1;
    h += u;
    o = 0;
    l = 0;
    do {
      n = t.charCodeAt(c++) - 63;
      l |= (31 & n) << o;
      o += 5;
    } while (n >= 32);
    u = 1 & l ? ~(l >> 1) : l >> 1;
    i += u;
    d.push({
      latitude: h / e,
      longitude: i / e,
    });
  }
  return d;
};
