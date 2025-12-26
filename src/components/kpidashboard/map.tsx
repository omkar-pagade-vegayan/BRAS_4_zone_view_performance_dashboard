const GradientDefinition = () => {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#52b4ab" />
          <stop offset="100%" stopColor="#007734ff" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default GradientDefinition;
