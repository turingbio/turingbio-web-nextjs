import keyframes from './signal-keyframes.json';

// Map the original timeline onto each connector's local Figma viewBox.
const diagramAnchors = {
  left: {
    x: [[299, 4.1], [411, 62.77], [503, 125.635]],
    y: [[148, 3.73], [268, 83], [388, 162.27]],
  },
  right: {
    // Particle centres run 865 → 951 (vertical) → 971 (card dot); the line's joint is at 62.865.
    x: [[865, 0], [951, 62.865], [971, 121.535]],
    y: [[169, 3.73], [268, 83], [284, 83], [399, 162.27]],
  },
};
function along(anchors: number[][], value: number) {
  let index = 1;
  while (index < anchors.length - 1 && value > anchors[index][0]) index += 1;
  const [fromStart, toStart] = anchors[index - 1];
  const [fromEnd, toEnd] = anchors[index];
  return toStart + ((value - fromStart) / (fromEnd - fromStart)) * (toEnd - toStart);
}

export default function SignalField({ hero = false, side, className }: { hero?: boolean; side?: keyof typeof diagramAnchors; className: string }) {
  const signals = keyframes.filter(signal => signal.id.startsWith(hero ? '280-' : '245-') && (hero || (signal.x < 656 ? 'left' : 'right') === side));
  // The Hero's exported 60-second timeline holds its last pose after second six.
  const activeFraction = hero ? 0.1 : 1;

  return (
    <svg aria-hidden="true" data-signal-field="" className={className} viewBox={hero ? '0 0 1440 824' : '0 0 125.635 166.733'} preserveAspectRatio="none">
      <g>
        {signals.map(({ id, x, y, size, tracks }) => {
          const anchors = side ? diagramAnchors[side] : null;
          const place = (attribute: 'x' | 'y', value: number) =>
            anchors ? along(anchors[attribute], value + size / 2) - size / 2 : value;

          return (
            <image key={id} href={`/images/signals/${id}.svg`} x={place('x', x)} y={place('y', y)} width={size} height={size}>
              {(['x', 'y', 'opacity'] as const).map(attribute => {
                const track = tracks[attribute];
                const offset = attribute === 'x' ? x : attribute === 'y' ? y : 0;
                return track && (
                  <animate
                    key={attribute}
                    attributeName={attribute}
                    dur={hero ? '9s' : '60s'}
                    repeatCount="indefinite"
                    values={track.values
                      .map(value => (attribute === 'opacity' ? value : place(attribute, value + offset)))
                      .join(';')}
                    keyTimes={track.times.map(time => Math.min(time / activeFraction, 1)).join(';')}
                  />
                );
              })}
            </image>
          );
        })}
      </g>
    </svg>
  );
}
