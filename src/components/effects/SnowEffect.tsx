const flakes = [
  [5, 0, 9],
  [13, -4, 12],
  [21, -8, 10],
  [30, -2, 14],
  [39, -6, 11],
  [48, -1, 13],
  [58, -9, 10],
  [67, -3, 12],
  [76, -7, 14],
  [85, -5, 11],
  [94, -10, 13],
];

export default function SnowEffect() {
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map(([left, delay, duration]) => (
        <span
          key={left}
          style={{
            left: `${left}%`,
            animationDelay: `${delay}s`,
            animationDuration: `${duration}s`,
          }}
        />
      ))}
    </div>
  );
}
