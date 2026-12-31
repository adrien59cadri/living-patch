import { positions, type MapDrawing } from './storyMapOptions';

export function StoryMapDrawing({ drawing, firstFinished, secondFinished, labels }: {
  drawing: MapDrawing;
  firstFinished: boolean;
  secondFinished: boolean;
  labels?: string[];
}) {
  const water = secondFinished ? '#72b9ca' : '#ead9b9';
  return <svg aria-hidden="true" viewBox="0 0 320 340" className="block w-full">
    {drawing === 'landscape' && <>
      <rect width="320" height="340" fill="#e8efd9" />
      <path d="M0 85 Q75 35 160 80 T320 65 V0 H0Z" fill="#d2e3c2" />
      <path d="M0 260 Q75 220 160 270 T320 250 V340 H0Z" fill="#d7e7c8" />
      <path d="M-20 100 C65 80 75 188 160 195" fill="none" stroke="#92bfa9" strokeWidth="38" />
      <path d="M-20 100 C65 80 75 188 160 195" fill="none" stroke="#72b9ca" strokeWidth="25" />
      <path d="M160 195 C245 202 250 288 340 265" fill="none" stroke={secondFinished ? '#92bfa9' : '#d4c2a0'} strokeWidth="38" />
      <path d="M160 195 C245 202 250 288 340 265" fill="none" stroke={water} strokeWidth="25" />
      <g fill={firstFinished ? '#43845b' : '#829b69'}><circle cx="30" cy="210" r="13" /><circle cx="120" cy="105" r="12" /></g>
      <g fill={secondFinished ? '#43845b' : '#b2a57a'}><circle cx="201" cy="310" r="12" /><circle cx="290" cy="170" r="14" /></g>
      {secondFinished && <ellipse cx="260" cy="240" rx="33" ry="16" fill="#72b9ca" stroke="#92bfa9" strokeWidth="5" />}
    </>}
    {drawing === 'watershed' && <>
      <rect width="320" height="340" fill="#e9f4f3" />
      <path d="M72 70 Q92 125 205 155 T72 285" fill="none" stroke="#72b9ca" strokeWidth="22" strokeLinecap="round" />
      <path d="M250 70 Q250 115 205 155" fill="none" stroke="#a2c696" strokeWidth="12" strokeDasharray="9 7" />
      <circle cx="72" cy="70" r="40" fill="#b9dedc" /><circle cx="250" cy="70" r="40" fill="#d7eac2" />
      <circle cx="205" cy="155" r="40" fill={firstFinished ? '#b7dec5' : '#d2e3c2'} />
      <circle cx="72" cy="285" r="40" fill={water} />
      {secondFinished && <ellipse cx="72" cy="285" rx="32" ry="15" fill="#72b9ca" />}
    </>}
    {drawing === 'trail' && <>
      <rect width="320" height="340" fill="#f3edda" />
      <path d="M0 80 Q160 20 320 80 M0 180 Q160 120 320 180 M0 280 Q160 220 320 280" fill="none" stroke="#d4c69f" strokeWidth="2" />
      <path d="M75 72 Q160 105 245 72 M160 88 V145 M160 205 V275" fill="none" stroke="#688d68" strokeWidth="5" strokeDasharray="4 7" />
      <path d="M135 111 Q155 128 160 145 M160 205 Q190 235 160 275" fill="none" stroke="#72b9ca" strokeWidth="7" />
      <circle cx="160" cy="180" r="42" fill={firstFinished ? '#c1dfbc' : '#e1e9c9'} />
      <circle cx="160" cy="290" r="42" fill={water} />
      {secondFinished && <ellipse cx="160" cy="290" rx="32" ry="15" fill="#72b9ca" />}
    </>}
    {labels?.map((name, i) => {
      const [x, y] = positions[drawing][i];
      return <g key={name} transform={`translate(${x * 3.2} ${y * 3.4})`}>
        <rect width="134" height="30" rx="6" fill="white" fillOpacity=".95" stroke="#9caa96" />
        <text x="7" y="20" fontSize="12" fontWeight="600" fill="#294237">{name}</text>
      </g>;
    })}
  </svg>;
}
