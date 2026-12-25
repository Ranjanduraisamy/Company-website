// Original line illustrations used until real photographs are available.
// To use a photo, pass `src` (e.g. "/images/yard.jpg" placed in public/images).
const ink = '#F3F4F2', orange = '#D97732', steel = '#8A969E', navy = '#172B3A';

function Box({ x, y, w, h, d = 70, ribs = true, fill = '#223d51', children }) {
  const dx = d, dy = -d * 0.5, n = Math.floor(w / 22);
  return (
    <g stroke={ink} strokeWidth="1.6" strokeLinejoin="round">
      <path d={`M${x} ${y}l${dx} ${dy}h${w}l${-dx} ${-dy}z`} fill="#2d4d65" />
      <path d={`M${x + w} ${y}l${dx} ${dy}v${h}l${-dx} ${-dy}z`} fill="#1c3345" />
      <rect x={x} y={y} width={w} height={h} fill={fill} />
      {ribs && Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${x + 14 + i * 22} ${y + 8}v${h - 16}`} stroke={steel} strokeWidth="1" />
      ))}
      {children}
    </g>
  );
}

const Wheel = ({ x, y }) => (
  <g fill={navy} stroke={ink} strokeWidth="1.6"><circle cx={x} cy={y} r="26" /><circle cx={x} cy={y} r="10" /></g>
);

const Dim = ({ x1, x2, y, label }) => (
  <g stroke={orange} strokeWidth="1.2">
    <path d={`M${x1} ${y}H${x2}M${x1} ${y - 9}v18M${x2} ${y - 9}v18`} />
    <text x={(x1 + x2) / 2} y={y + 22} fill={orange} stroke="none" fontSize="14" textAnchor="middle">{label}</text>
  </g>
);

const scenes = {
  storage: () => (<>
    <Box x={90} y={140} w={360} h={160}>
      <rect x={330} y={152} width={108} height={140} fill="#223d51" />
      <path d="M384 152v140M366 210v26M402 210v26" stroke={orange} strokeWidth="3" />
    </Box>
    <Dim x1={90} x2={450} y={330} label="Length to order" />
  </>),
  office: () => (<>
    <Box x={90} y={140} w={360} h={160} ribs={false}>
      {[115, 210].map((x) => <g key={x}><rect x={x} y={175} width={75} height={55} fill="#9fc0d6" /><path d={`M${x + 37} 175v55`} /></g>)}
      <rect x={340} y={172} width={62} height={128} fill={orange} /><circle cx={392} cy={238} r="3" fill={navy} />
    </Box>
    <Dim x1={90} x2={450} y={330} label="Layout to order" />
  </>),
  truck: () => (<>
    <Box x={70} y={110} w={300} h={160} d={60} />
    <path d="M385 165h70l45 55v60H385z" fill={orange} stroke={ink} strokeWidth="1.6" />
    <path d="M397 177h52l30 38h-82z" fill="#9fc0d6" stroke={ink} />
    <path d="M70 280h430" stroke={ink} strokeWidth="6" />
    <Wheel x={130} y={298} /><Wheel x={190} y={298} /><Wheel x={450} y={298} />
    <Dim x1={70} x2={370} y={350} label="Body sized to chassis" />
  </>),
  van: () => (<>
    <Box x={130} y={150} w={210} h={120} d={55} />
    <path d="M352 185h55l48 45v50H352z" fill={orange} stroke={ink} strokeWidth="1.6" />
    <path d="M364 196h39l31 30h-70z" fill="#9fc0d6" stroke={ink} />
    <path d="M130 280h325" stroke={ink} strokeWidth="6" />
    <Wheel x={185} y={294} /><Wheel x={410} y={294} />
    <Dim x1={130} x2={340} y={350} label="Body sized to vehicle" />
  </>),
  custom: () => (<>
    <Box x={110} y={130} w={320} h={170} ribs={false}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M135 ${165 + i * 15}h110`} stroke={steel} strokeWidth="4" />)}
      <rect x={275} y={155} width={130} height={145} fill="none" /><path d="M340 155v145" /><path d="M325 220v22M355 220v22" stroke={orange} strokeWidth="3" />
    </Box>
    <path d="M110 310h320M140 300v18M400 300v18" stroke={orange} strokeWidth="6" />
    <Dim x1={110} x2={430} y={345} label="Built around your equipment" />
  </>),
  workshop: () => (
    <g stroke={ink} strokeWidth="2" fill="none">
      <path d="M30 340V110L300 40l270 70v230M30 110h540M30 340h540" />
      <path d="M30 110L120 87v23M120 87l90 23V63M210 63l90 47V40M300 40l90 70V63M390 63l90 47V87M480 87l90 23" stroke={steel} />
      <path d="M150 110v80M130 190h40" stroke={orange} strokeWidth="4" />
      <path d="M190 340V220h220v120M190 220l45-28h220l-45 28M455 192v120l-45 28" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${214 + i * 25} 232v96`} stroke={steel} />)}
      <path d="M70 340v-60h70v60M480 340v-45h60v45" />
    </g>
  ),
};

export default function Art({ name = 'storage', src, alt }) {
  const Scene = scenes[name] || scenes.storage;
  const label = alt || `Illustration: ${name === 'workshop' ? 'fabrication workshop' : name + ' container'}`;
  if (src) return <img className="art" src={src} alt={label} loading="lazy" />;
  return (
    <svg className="art" viewBox="0 0 600 400" role="img" aria-label={label}><Scene /></svg>
  );
}
