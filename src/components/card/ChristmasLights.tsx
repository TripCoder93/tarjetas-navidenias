export function ChristmasLights() {
  const bulbs = [
    { color: '#D4AF37', delay: '0s' },
    { color: '#FDF8F0', delay: '0.45s' },
    { color: '#B91C1C', delay: '0.9s' },
    { color: '#D4AF37', delay: '1.35s' },
    { color: '#FDF8F0', delay: '0.3s' },
    { color: '#B91C1C', delay: '0.75s' },
    { color: '#D4AF37', delay: '1.2s' },
    { color: '#FDF8F0', delay: '1.65s' },
    { color: '#B91C1C', delay: '0.5s' },
    { color: '#D4AF37', delay: '1.05s' },
    { color: '#FDF8F0', delay: '1.5s' },
    { color: '#B91C1C', delay: '0.2s' },
    { color: '#D4AF37', delay: '0.8s' },
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-10 overflow-hidden"
    >
      <div className="mx-auto flex max-w-4xl items-start justify-between px-4">
        {bulbs.map((bulb, index) => (
          <div
            key={index}
            className="flex flex-col items-center"
            style={{ marginTop: index % 2 === 0 ? '0px' : '4px' }}
          >
            <span className="h-3 w-px bg-[#D4AF37]/40" />
            <span
              className="christmas-bulb h-2.5 w-2 rounded-full"
              style={{
                backgroundColor: bulb.color,
                boxShadow: `0 0 10px 2px ${bulb.color}`,
                animationDelay: bulb.delay,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
