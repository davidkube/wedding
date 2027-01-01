// Source photographs from the couple’s site and Unsplash. The captions and
// selectable buttons remain usable even if mobile data drops mid-round.
type Picture = { src: string; portrait?: { x: number; y: number } };

const photographs = [
  "1652509573480-a190f1c61f6d", // https://unsplash.com/pt-br/fotografias/uma-mao-segurando-uma-chave-pJiZUJV0Mgw
  "1582461200085-9d83d1cca778", // https://unsplash.com/photos/a-person-holding-a-flashlight-in-their-hand-US27lNtFayc
  "1499803270242-467f7311582d", // https://unsplash.com/photos/hiking-backpacks-on-grass-with-mountains-background-D75_5tWZDQ4
  "1618677366787-9727aacca7ea", // https://unsplash.com/photos/black-framed-sunglasses-on-white-surface-DQcu4QOdj5c
  "1605054889916-4e6e6c7ef9b3", // https://unsplash.com/es/fotos/libro-abierto-sobre-mesa-de-madera-marron-9q_fpEbcMOM
  "1724937721130-c9a9a4ee477e", // https://unsplash.com/photos/a-close-up-of-a-necklace-on-a-black-cloth-D9vqwfE7YGI
  "1560088161-ca82e528afc9", // https://unsplash.com/fr/photos/personnes-se-produisant-sur-scene-8adqeHcZENI
  "1510940545959-2bdb185a60de", // https://unsplash.com/photos/person-holding-black-and-gray-slr-camera-HAkJVDju4qA
  "1588497007661-22f778c999ff", // https://unsplash.com/photos/red-and-black-vinyl-record-2Slt6VNTeSQ
  "1621932332797-6d600e63e1c5", // https://unsplash.com/photos/person-wearing-brown-leather-strap-gold-round-analog-watch-N5Giu01zJcg
  "1566854119089-b57a359d165e", // https://unsplash.com/photos/fBToFoDmyCo
  "1596241913242-b20788b3dfeb", // https://unsplash.com/es/fotos/una-mesa-de-picnic-con-una-cesta-y-flores-NjQ_gzJfeiw
];

// Small original screen-printed title cards. Keep the whole shelf offline
// after the script loads, without poster API credentials or third-party embeds.
const covers = [
  ["#305248", "#e8a465", "Friends", "", '<path d="M44 158v-51q0-23 27-23h98q27 0 27 23v51M43 133q-25-20-25 5t16 25v25h172v-25q16 0 16-25t-25-5M52 188v12m136-12v12M49 150h142M92 93v54m56-54v54"/>'],
  ["#182643", "#efbb60", "Harry", "Potter", '<path d="M42 186l37-72 17 25 43-69 63 116zM91 63a28 28 0 1 1-27-28q-15 25 27 28zM78 114l-2 25 9-3 11 3M139 70l-9 52 14-12 16 9z"/>'],
  ["#325970", "#f7d7a4", "The Office", "", '<g transform="rotate(-9 120 115)"><rect x="62" y="42" width="109" height="145" rx="3"/><path d="M77 83h78M77 100h59M77 117h63M77 134h54M77 151h68M84 55V35q4-13 16 0v30q-11 13-11 0V43"/></g>'],
  ["#290e21", "#fc654f", "Stranger", "Things", '<path d="M20 112H220M48 100l27-55 24 55M122 100l28-75 36 75M97 100l12-30 14 30M48 125l27 55 24-55M122 125l28 75 36-75M97 125l12 30 14-30"/><circle cx="47" cy="46" r="12"/>'],
  ["#562f52", "#f6d6b5", "Bridgerton", "", '<path d="M119 196Q93 96 52 59M119 196Q119 99 159 44M119 196Q144 165 184 110M119 156q-62-5-65-42 41 4 65 42M128 139q10-49 47-51-4 30-47 51"/>'+[[51,55],[152,50],[185,121],[97,95]].map(([x,y])=>'<g transform="translate('+x+' '+y+')">'+[0,72,144,216,288].map(a=>'<ellipse rx="7" ry="14" cy="-13" transform="rotate('+a+')"/>').join("")+'</g>').join("")],
  ["#26372e", "#deb962", "The Lord of", "the Rings", '<circle cx="120" cy="111" r="65"/><circle cx="120" cy="111" r="56"/><path d="M77 137l27-44 11 15 16-24 29 53zM114 28h12M120 23v11M114 194h12M120 187v14"/>'],
  ["#8c3026", "#ffdfa0", "Modern", "Family", '<path d="M28 130l58-56 54 56v57H41v-57M103 88l48-47 61 58M196 86v101h-56M75 187v-40h22v40M143 90h19v20h-19z"/><circle cx="85" cy="118" r="10"/>'],
  ["#35464f", "#f1ab74", "Gilmore", "Girls", '<path d="M44 103h135v36a54 44 0 0 1-54 44H98a54 44 0 0 1-54-44zM179 112q59-9 11 41l-13 4M34 187h163M79 83c22-18-17-30 1-46M110 83c22-18-17-30 1-46M141 83c22-18-17-30 1-46"/>'],
];

function poster(index: number) {
  const [paper, ink, title, subtitle, drawing] = covers[index];
  const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 360" width="240" height="360">
    <rect width="240" height="360" fill="${paper}"/>
    <g fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="11" y="11" width="218" height="338" stroke-width="1.4"/>${drawing}
    </g>
    <g text-anchor="middle" fill="#fff5e1" font-family="Georgia,serif" font-size="33" font-weight="bold">
      <text x="120" y="${subtitle?248:270}">${title}</text><text x="120" y="286">${subtitle}</text>
      <text x="120" y="328" fill="${ink}" font-family="monospace" font-size="12" letter-spacing="2">P &amp; D  /  0${index+1}</text>
    </g></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(art);
}

export function picture(index: number, option: number): Picture {
  if (index === 13) return { src: "/images/lighty.JPG" };
  if (index === 18) return { src: poster(option) };
  if ([14, 16, 17].includes(index)) {
    const id = photographs[(index === 14 ? 0 : index === 16 ? 4 : 8) + option];
    return { src: "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=560&h=390&q=78" };
  }
  // Top left of each 400 × 500 portrait within the 1600 × 1067 still.
  return {
    src: "/images/stills/window_nook.jpg",
    portrait: option === 1 ? { x: 408, y: 365 } : { x: 782, y: 421 },
  };
}
