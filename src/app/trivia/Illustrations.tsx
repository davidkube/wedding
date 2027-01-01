// Small print illustrations for the guest's scrapbook. The option button names
// each drawing, so the artwork stays out of the accessible label.
export function Postcard({ option }: { option: number }) {
  return (
    <svg viewBox="0 0 160 92" aria-hidden="true" className="pick-art">
      <rect width="160" height="92" fill={["#acd6d5", "#f2b689", "#ebcf9c", "#e2adac"][option]} />
      <circle cx={option % 2 ? 43 : 115} cy="23" r="15" fill="#fff0b2" />
      <path fill="#637770" d="M0 47L27 34L38 34L55 15H93L108 34L128 21L135 34L160 42V92H0Z" />
      <path fill="#425c51" d="M0 39Q31 59 67 36T160 42V92H0Z" />
      {option === 0 ? (
        <>
          <path fill="#438f96" d="M0 50H160V90H0Z" />
          <path fill="#f5d6a9" d="M0 65Q48 60 93 70T160 78V92H0Z" />
          <path d="M65 55H105M120 64H160M89 62H113" fill="none" stroke="#fff8df" strokeWidth="2" />
          {["#af3e36", "#3f6a9e", "#d49e29"].map((fill, i) => (
            <g key={fill} transform={"translate(" + (10 + i * 27) + " " + (37 + i * 3) + ")"}>
              <path d="M3 30V37M21 30V37" stroke="#573e33" strokeWidth="3" />
              <path d="M0 9L12 0L24 9V32H0Z" fill={fill} />
              <path d="M-2 10L12 0L26 10" fill="none" stroke="#fff2d8" strokeWidth="3" />
              <rect x="8" y="15" width="8" height="16" fill="#fff2d8" />
            </g>
          ))}
        </>
      ) : option === 1 ? (
        <>
          <path d="M0 61Q51 46 109 58T160 53V92H0Z" fill="#99a65a" />
          <path d="M78 92Q85 79 113 66Q144 52 79 54Q124 55 99 67Q53 84 43 92Z" fill="#f4d6a3" />
          {[8, 25, 46, 116, 139, 154].map((x, i) => (
            <g key={x} transform={"translate(" + x + " " + (i % 2 ? 50 : 62) + ")"}>
              <path d="M0 46Q-21 26 -17 15Q-6 20 0 36Q3 11 19 10Q13 30 0 46" fill="#264c41" />
              <path d="M0 39V12" stroke="#264c41" strokeWidth="2" />
              <path d="M0 17Q-11 12 -10 4L-4 7L0 -3L4 7L10 4Q10 13 0 17" fill="#c94743" />
              <circle cy="10" r="4" fill="#ffe1aa" />
            </g>
          ))}
        </>
      ) : option === 2 ? (
        <>
          <path fill="#996448" d="M0 69H160V92H0Z" />
          <rect x="20" y="19" width="120" height="61" fill="#e9b679" />
          <path d="M17 19H143M24 14H136" stroke="#853e32" strokeWidth="5" />
          <path fill="#2b4c40" d="M30 45H64V70H30ZM96 45H130V70H96ZM70 80V50Q80 38 90 50V80Z" />
          <path d="M47 45V70M113 45V70M30 58H64M96 58H130" stroke="#f7e6bc" strokeWidth="2" />
          {Array.from({length: 11}, (_, i) => (
            <path key={i} transform={"translate(" + (14 + i * 12) + " 24)"}
              fill={i % 2 ? "#fff0ce" : "#ae392a"} d="M6 0H17L12 13Q12 23 6 23T0 13Z" />
          ))}
          {[15, 145].map(x => (
            <g key={x} transform={"translate(" + x + " 55)"}>
              <path d="M0 0V22" stroke="#533c28" strokeWidth="3" />
              <ellipse rx="11" ry="16" fill="#536c34" />
              <path d="M-9 16H9L6 30H-6Z" fill="#c65738" />
            </g>
          ))}
          <path d="M36 86L40 72H54L58 86M102 86L106 72H120L124 86" fill="#fff0ce" />
          <path d="M38 79H56M104 79H122" stroke="#ae392a" strokeWidth="2" />
        </>
      ) : (
        <>
          <path fill="#416977" d="M0 62H160V92H0Z" />
          <g fill="none" stroke="#f9e8bc" strokeWidth="1.7">
            <circle cx="110" cy="35" r="25" />
            {Array.from({length: 8}, (_, i) => <path key={i} d="M110 35V10" transform={"rotate(" + i * 45 + " 110 35)"} />)}
            <path d="M98 63L110 35L122 63" strokeWidth="4" />
            <path d="M12 75H39M96 71H127M116 81H154" />
          </g>
          <path fill="#c44640" d="M20 62V43H31V28L42 19L53 28V43H65V62Z" />
          <circle fill="#f7ecd9" cx="42" cy="34" r="6" />
          <path fill="#f7ecd9" d="M45 71H87L78 79H51ZM64 66V41L83 66Z" />
        </>
      )}
    </svg>
  );
}

const trails = [
  <g key="bike">
    <circle cx="18" cy="42" r="11" /><circle cx="62" cy="42" r="11" />
    <path d="M18 42L29 24L41 42H18ZM29 24H53L41 42M62 42L49 13H58M24 15H34M29 24L26 15" />
  </g>,
  <g key="walk">
    <path d="M17 49V24M17 31L9 23M17 36L25 28M59 50V30M59 37L66 28M6 50H29M51 50H74" />
    <path d="M16 10C3 11 -2 38 17 38C36 38 30 10 16 10ZM59 15C46 14 43 40 59 40C78 40 72 15 59 15Z" />
    <path d="M31 58C54 49 23 43 43 31M44 58C64 45 32 42 43 31" />
  </g>,
  <g key="boat">
    <path d="M5 32Q40 43 75 32Q65 46 40 46Q15 46 5 32ZM43 35L26 17L17 13L23 21L43 35L58 47L65 49L61 43Z" />
    <path d="M3 53Q12 48 21 53T39 53T57 53T75 53M30 34Q32 23 40 24L49 34" />
    <circle cx="40" cy="15" r="5" />
  </g>,
  <g key="camp">
    <path d="M4 51H76M9 51L36 9M45 51L20 9M29 22L54 20L73 51H36ZM18 51L28 36L36 51" />
    <path d="M64 5Q55 13 68 19Q54 19 55 9ZM43 5V13M39 9H47" />
  </g>,
];

export function Badge({ option }: { option: number }) {
  return (
    <svg className="pick-art" viewBox="0 0 80 64" fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {trails[option]}
    </svg>
  );
}

export function Clock({ time }: { time: string }) {
  const [hour, minute] = time.split(":").map(Number);
  return (
    <svg viewBox="-52 -52 104 104" className="pick-art" aria-hidden="true">
      <circle r="48" fill="#fff9eb" stroke="#243b30" strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M0 -44V-39" stroke="#243b30" strokeWidth="2" transform={"rotate(" + i * 30 + ")"} />
      ))}
      <g fontSize="11" fontWeight="600" textAnchor="middle" fill="#243b30">
        <text y="-27">12</text><text x="32" y="4">3</text>
        <text y="35">6</text><text x="-32" y="4">9</text>
      </g>
      <path d="M0 2V-23" stroke="#243b30" strokeWidth="6" strokeLinecap="round"
        transform={"rotate(" + (hour % 12 * 30 + minute / 2) + ")"} />
      <path d="M0 5V-37" stroke="#b64135" strokeWidth="3" strokeLinecap="round"
        transform={"rotate(" + minute * 6 + ")"} />
      <circle r="3" fill="#243b30" />
    </svg>
  );
}

export function Glove() {
  return (
    <svg viewBox="0 0 60 54" aria-hidden="true" className="pick-glove">
      <g stroke="#391e1a" strokeWidth="2.5" strokeLinejoin="round" fill="currentColor">
        <path d="M8 31C4 22 6 4 23 4C38 2 50 7 50 21C58 26 50 38 39 42L36 50H11L12 38Z" />
        <path d="M50 21C45 16 37 19 37 25C37 29 34 32 29 32M13 39H39M13 44H37" fill="none" />
      </g>
      <path d="M14 19Q16 10 26 10M16 44H21" fill="none" stroke="#fff6ee" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
