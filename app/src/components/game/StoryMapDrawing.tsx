const creek = 'M135 -15 C218 55 115 88 151 160';
const lower = 'M151 160 C208 214 124 221 166 262 S201 314 186 349';
const ditch = 'M245 98 Q213 130 186 111 T144 120';

export function StoryMapDrawing({ firstFinished, secondFinished }: {
  firstFinished: boolean;
  secondFinished: boolean;
}) {
  return <svg role="img" aria-label={`The meadow is on dry ground. The fishing pond drains into the creek, which flows down to ${secondFinished ? 'the restored pond' : 'a trickle in the dry creek'}.`} viewBox="0 0 320 340" className="block w-full">
    <rect width="320" height="340" fill="#e8efd9" />
    <path d="M0 85 Q75 35 160 80 T320 65 V0 H0Z" fill="#d2e3c2" />
    <path d="M0 260 Q75 220 160 270 T320 250 V340 H0Z" fill="#d7e7c8" />
    <ellipse cx="65" cy="85" rx="55" ry="26" fill="#dede92" />
    {[28, 47, 69, 87, 100].map((x, i) => <g key={x} transform={`translate(${x} ${86 + i % 2 * 12})`}>
      <path d="M0 7V-6 M0 4l-5 -5 M0 2l5 -5" stroke="#638351" />
      <circle cy="-6" r="3" fill={i % 2 ? '#fff' : '#bd7544'} />
    </g>)}
    <g fill="none" strokeLinecap="round">
      <path d={lower} stroke={secondFinished ? '#92bfa9' : '#d4c2a0'} strokeWidth="36" />
      <path d={creek} stroke="#92bfa9" strokeWidth="36" />
      <path d={ditch} stroke="#92bfa9" strokeWidth="13" />
      <path d={ditch} stroke="#499bb4" strokeWidth="7" />
      <path d={creek} stroke="#63afc5" strokeWidth="24" />
      <path d={lower} stroke={secondFinished ? '#63afc5' : '#378ba9'} strokeWidth={secondFinished ? 24 : 5} />
    </g>
    <ellipse cx="251" cy="92" rx="41" ry="22" fill="#63afc5" stroke="#92bfa9" strokeWidth="5" />
    {secondFinished && <ellipse cx="166" cy="262" rx="34" ry="25" fill="#63afc5" />}
    <path d="M231 97h18m-6 6h23M148 62l6 7 8-6" fill="none" stroke="white" strokeWidth="2" />
    <g fill={firstFinished ? '#43845b' : '#829b69'}><circle cx="33" cy="213" r="13" /><circle cx="106" cy="123" r="10" /></g>
    <g fill={secondFinished ? '#43845b' : '#b2a57a'}><circle cx="96" cy="299" r="12" /><circle cx="277" cy="173" r="14" /></g>
    {[[151, 160], [166, 262], [64, 85], [251, 92]].map(([x, y], i) =>
      <g key={x} transform={`translate(${x} ${y})`}>
        <circle r="12" fill="#164d46" stroke="white" strokeWidth="2" />
        <text textAnchor="middle" y="5" fill="white" fontSize="14" fontWeight="bold">{i + 1}</text>
      </g>)}
  </svg>;
}
