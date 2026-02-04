import { Line } from 'react-konva';
import { useAlignGuides } from '../../hooks/useAlignGuides';

export function AlignGuides() {
  const { guides } = useAlignGuides();

  return (
    <>
      {guides.map((g, i) => (
        <Line
          key={i}
          points={g.points}
          stroke="#4a9eff"
          strokeWidth={0.5}
          dash={[4, 4]}
        />
      ))}
    </>
  );
}
