import { useId } from 'react';
import { materials } from './materials';

interface FabDiagramProps {
  step: number;
  compare: boolean;
}

interface CalloutProps {
  label: string;
  lx: number;
  ly: number;
  tx: number;
  ty: number;
  w?: number;
}

const STEP_LABELS = [
  'P型硅衬底',
  'STI隔离',
  '栅介质和多晶硅栅',
  '自对准n+源漏与退火',
  '层间介质覆盖平坦化',
  '源漏接触孔刻蚀',
  '钨塞填充CMP',
  'M1金属连线',
  '层间介质和Via开孔',
  'Via填充和M2',
] as const;

function Callout({ label, lx, ly, tx, ty, w = 156 }: CalloutProps) {
  const h = 44;
  const anchorY = ty > ly ? ly + h / 2 : ly - h / 2;
  const midY = (anchorY + ty) / 2;
  return (
    <g>
      <polyline
        points={`${lx},${anchorY} ${lx},${midY} ${tx},${ty}`}
        fill="none"
        stroke={materials.accent}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={tx} cy={ty} r={4.5} fill={materials.accent} stroke={materials.dark} strokeWidth={1.4} />
      <rect
        x={lx - w / 2}
        y={ly - h / 2}
        width={w}
        height={h}
        rx={8}
        fill={materials.dark}
        fillOpacity={0.94}
        stroke={materials.accent}
        strokeWidth={1.8}
      />
      <text
        x={lx}
        y={ly + 9}
        textAnchor="middle"
        fill={materials.white}
        fontSize={25}
        fontWeight={600}
        fontFamily="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
      >
        {label}
      </text>
    </g>
  );
}

export default function FabDiagram({ step, compare }: FabDiagramProps) {
  const uid = useId();
  const clamped = Math.max(0, Math.min(9, Math.floor(Number.isFinite(step) ? step : 0)));
  const s = compare ? Math.max(0, clamped - 1) : clamped;

  const ariaLabel = `${compare ? '对比前一步：' : ''}步骤${s + 1} ${STEP_LABELS[s]} — 简化NMOS晶圆工艺剖面图`;
  const hi = (target: number) => (s === target ? materials.accent : materials.white);
  const hiOpacity = (target: number) => (s === target ? 0.95 : 0.28);
  const hiWidth = (target: number) => (s === target ? 2 : 1);

  return (
    <svg
      viewBox="0 0 680 440"
      role="img"
      aria-label={ariaLabel}
      style={{ width: '100%', height: 'auto', display: 'block' }}
    >
      <defs>
        <pattern id={`${uid}-grid`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke={materials.white} strokeOpacity={0.05} strokeWidth={1} />
        </pattern>
        <pattern id={`${uid}-hatch`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="10" stroke={materials.white} strokeOpacity={0.1} strokeWidth={1} />
        </pattern>
        <pattern id={`${uid}-dots`} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.1" fill={materials.white} fillOpacity={0.28} />
        </pattern>
        <linearGradient id={`${uid}-si`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={materials.si} stopOpacity={1} />
          <stop offset="100%" stopColor={materials.si} stopOpacity={0.76} />
        </linearGradient>
        <linearGradient id={`${uid}-metal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={materials.metal} stopOpacity={1} />
          <stop offset="100%" stopColor={materials.metal} stopOpacity={0.78} />
        </linearGradient>
        <linearGradient id={`${uid}-plug`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={materials.plug} stopOpacity={0.82} />
          <stop offset="50%" stopColor={materials.plug} stopOpacity={1} />
          <stop offset="100%" stopColor={materials.plug} stopOpacity={0.82} />
        </linearGradient>
      </defs>

      {/* Dark technical blueprint background */}
      <rect x={0} y={0} width={680} height={440} rx={12} fill={materials.dark} />
      <rect x={0} y={0} width={680} height={440} rx={12} fill={`url(#${uid}-grid)`} />

      {/* Step 0: P-type Silicon Substrate */}
      <g>
        <rect
          x={56}
          y={304}
          width={568}
          height={104}
          fill={`url(#${uid}-si)`}
          stroke={hi(0)}
          strokeOpacity={hiOpacity(0)}
          strokeWidth={hiWidth(0)}
        />
        <text
          x={340}
          y={386}
          textAnchor="middle"
          fill={materials.white}
          fillOpacity={0.92}
          fontSize={22}
          fontWeight={700}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          p-Si
        </text>
      </g>

      {/* Step 1: STI Isolation (Left & Right) */}
      {s >= 1 && (
        <g>
          <path
            d="M 56 304 H 146 L 136 358 H 56 Z"
            fill={materials.dielectric}
            fillOpacity={0.9}
            stroke={hi(1)}
            strokeOpacity={hiOpacity(1)}
            strokeWidth={hiWidth(1)}
          />
          <path d="M 56 304 H 146 L 136 358 H 56 Z" fill={`url(#${uid}-hatch)`} />
          <path
            d="M 534 304 H 624 V 358 H 544 Z"
            fill={materials.dielectric}
            fillOpacity={0.9}
            stroke={hi(1)}
            strokeOpacity={hiOpacity(1)}
            strokeWidth={hiWidth(1)}
          />
          <path d="M 534 304 H 624 V 358 H 544 Z" fill={`url(#${uid}-hatch)`} />
        </g>
      )}

      {/* Step 3: Self-Aligned n+ Source/Drain & Anneal (isolated by p-Si channel under gate) */}
      {s >= 3 && (
        <g>
          <path
            d="M 146 304 H 298 V 330 Q 298 340 286 340 H 154 Q 146 340 146 330 Z"
            fill={materials.doped}
            stroke={hi(3)}
            strokeOpacity={hiOpacity(3)}
            strokeWidth={hiWidth(3)}
          />
          <path
            d="M 146 304 H 298 V 330 Q 298 340 286 340 H 154 Q 146 340 146 330 Z"
            fill={`url(#${uid}-dots)`}
          />
          <path
            d="M 382 304 H 534 V 330 Q 534 340 526 340 H 394 Q 382 340 382 330 Z"
            fill={materials.doped}
            stroke={hi(3)}
            strokeOpacity={hiOpacity(3)}
            strokeWidth={hiWidth(3)}
          />
          <path
            d="M 382 304 H 534 V 330 Q 534 340 526 340 H 394 Q 382 340 382 330 Z"
            fill={`url(#${uid}-dots)`}
          />
          {s === 3 && (
            <g stroke={materials.accent} strokeWidth={1.6} strokeDasharray="4 3" strokeOpacity={0.85}>
              {[186, 222, 258, 422, 458, 494].map((x) => (
                <g key={x}>
                  <line x1={x} y1={250} x2={x} y2={294} />
                  <polygon points={`${x},300 ${x - 4},291 ${x + 4},291`} fill={materials.accent} stroke="none" />
                </g>
              ))}
            </g>
          )}
        </g>
      )}

      {/* Step 4: ILD0 Deposition & CMP Planarization (rendered behind gate so gate stays legible) */}
      {s >= 4 && (
        <g>
          <rect
            x={56}
            y={208}
            width={568}
            height={96}
            fill={materials.dielectric}
            fillOpacity={0.58}
            stroke={materials.white}
            strokeOpacity={0.22}
            strokeWidth={1}
          />
          <rect x={56} y={208} width={568} height={96} fill={`url(#${uid}-hatch)`} />
          {s === 4 && <line x1={56} y1={208} x2={624} y2={208} stroke={materials.accent} strokeWidth={2.2} />}
        </g>
      )}

      {/* Step 2: Gate Dielectric & Polysilicon Gate */}
      {s >= 2 && (
        <g>
          <rect
            x={294}
            y={296}
            width={92}
            height={8}
            fill={materials.white}
            fillOpacity={0.85}
            stroke={hi(2)}
            strokeOpacity={hiOpacity(2)}
            strokeWidth={1.2}
          />
          <rect
            x={294}
            y={244}
            width={92}
            height={52}
            rx={2}
            fill={materials.gate}
            stroke={hi(2)}
            strokeOpacity={hiOpacity(2)}
            strokeWidth={hiWidth(2)}
          />
        </g>
      )}

      {/* Step 5: Contact Hole Etch / Step 6: Tungsten Plug Fill & CMP */}
      {s >= 5 && (
        <g>
          {[
            'M 204 208 H 232 L 229 304 H 207 Z',
            'M 448 208 H 476 L 473 304 H 451 Z',
          ].map((d, i) => (
            <path
              key={i}
              d={d}
              fill={s >= 6 ? `url(#${uid}-plug)` : materials.dark}
              stroke={s === 5 || s === 6 ? materials.accent : materials.white}
              strokeOpacity={s === 5 || s === 6 ? 0.95 : 0.35}
              strokeWidth={s === 5 || s === 6 ? 1.8 : 1}
            />
          ))}
          {s === 6 && <line x1={56} y1={208} x2={624} y2={208} stroke={materials.accent} strokeWidth={1.8} strokeDasharray="6 4" />}
        </g>
      )}

      {/* Step 8: ILD1 Deposition (rendered behind M1 so M1 stays sharp) */}
      {s >= 8 && (
        <g>
          <rect
            x={56}
            y={114}
            width={568}
            height={94}
            fill={materials.dielectric}
            fillOpacity={0.45}
            stroke={materials.white}
            strokeOpacity={0.24}
            strokeWidth={1}
          />
          <rect x={56} y={114} width={568} height={94} fill={`url(#${uid}-hatch)`} />
          <line x1={56} y1={208} x2={624} y2={208} stroke={materials.white} strokeOpacity={0.35} strokeWidth={1} strokeDasharray="4 4" />
        </g>
      )}

      {/* Step 7: M1 Metal Interconnect (separate Left/Right lines; S/D never shorted) */}
      {s >= 7 && (
        <g>
          <rect
            x={152}
            y={170}
            width={120}
            height={38}
            rx={2}
            fill={`url(#${uid}-metal)`}
            stroke={hi(7)}
            strokeOpacity={hiOpacity(7)}
            strokeWidth={hiWidth(7)}
          />
          <rect
            x={408}
            y={170}
            width={120}
            height={38}
            rx={2}
            fill={`url(#${uid}-metal)`}
            stroke={hi(7)}
            strokeOpacity={hiOpacity(7)}
            strokeWidth={hiWidth(7)}
          />
        </g>
      )}

      {/* Step 8: Via Etch (lands strictly on M1) / Step 9: Via Fill */}
      {s >= 8 && (
        <g>
          {[
            'M 173 114 H 199 L 196 170 H 176 Z',
            'M 481 114 H 507 L 504 170 H 484 Z',
          ].map((d, i) => (
            <path
              key={i}
              d={d}
              fill={s >= 9 ? `url(#${uid}-plug)` : materials.dark}
              stroke={s === 8 || s === 9 ? materials.accent : materials.white}
              strokeOpacity={s === 8 || s === 9 ? 0.95 : 0.35}
              strokeWidth={s === 8 || s === 9 ? 1.8 : 1}
            />
          ))}
        </g>
      )}

      {/* Step 9: M2 Interconnect (separate Left/Right lines; S/D never shorted) */}
      {s >= 9 && (
        <g>
          <rect
            x={96}
            y={76}
            width={148}
            height={38}
            rx={2}
            fill={`url(#${uid}-metal)`}
            stroke={hi(9)}
            strokeOpacity={hiOpacity(9)}
            strokeWidth={hiWidth(9)}
          />
          <rect
            x={436}
            y={76}
            width={148}
            height={38}
            rx={2}
            fill={`url(#${uid}-metal)`}
            stroke={hi(9)}
            strokeOpacity={hiOpacity(9)}
            strokeWidth={hiWidth(9)}
          />
        </g>
      )}

      {/* Step-specific Chinese callout annotations (mobile-readable, non-overlapping) */}
      {s === 0 && <Callout label="P型硅衬底" lx={340} ly={216} tx={340} ty={336} w={156} />}
      {s === 1 && (
        <>
          <Callout label="STI隔离" lx={140} ly={216} tx={104} ty={328} w={136} />
          <Callout label="有源区" lx={340} ly={216} tx={340} ty={304} w={116} />
        </>
      )}
      {s === 2 && (
        <>
          <Callout label="多晶硅栅" lx={164} ly={188} tx={294} ty={268} w={140} />
          <Callout label="栅介质" lx={516} ly={224} tx={386} ty={300} w={116} />
        </>
      )}
      {s === 3 && (
        <>
          <Callout label="n+ 源极" lx={164} ly={176} tx={218} ty={322} w={136} />
          <Callout label="n+ 漏极" lx={516} ly={176} tx={462} ty={322} w={136} />
        </>
      )}
      {s === 4 && (
        <>
          <Callout label="ILD0 介质" lx={180} ly={124} tx={200} ty={250} w={164} />
          <Callout label="CMP平坦化" lx={490} ly={124} tx={462} ty={208} w={166} />
        </>
      )}
      {s === 5 && (
        <>
          <Callout label="源极接触孔" lx={184} ly={124} tx={218} ty={246} w={168} />
          <Callout label="漏极接触孔" lx={496} ly={124} tx={462} ty={246} w={168} />
        </>
      )}
      {s === 6 && (
        <>
          <Callout label="钨塞填充" lx={184} ly={124} tx={218} ty={252} w={144} />
          <Callout label="CMP平齐" lx={496} ly={124} tx={462} ty={208} w={142} />
        </>
      )}
      {s === 7 && (
        <>
          <Callout label="M1 源极" lx={184} ly={96} tx={212} ty={188} w={138} />
          <Callout label="M1 漏极" lx={496} ly={96} tx={468} ty={188} w={138} />
        </>
      )}
      {s === 8 && (
        <>
          <Callout label="Via开孔" lx={186} ly={48} tx={186} ty={142} w={138} />
          <Callout label="ILD1 介质" lx={450} ly={48} tx={390} ty={140} w={164} />
        </>
      )}
      {s === 9 && (
        <>
          <Callout label="M2 互连" lx={170} ly={36} tx={170} ty={94} w={138} />
          <Callout label="Via填充" lx={356} ly={36} tx={484} ty={142} w={138} />
        </>
      )}
    </svg>
  );
}
