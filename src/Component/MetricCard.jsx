 const colorMap = {
  cyan:  { value: 'text-cyan',  bar: 'bg-cyan',  bg: 'bg-cyan/10'  },
  amber: { value: 'text-amber', bar: 'bg-amber', bg: 'bg-amber/10' },
  green: { value: 'text-green', bar: 'bg-green', bg: 'bg-green/10' },
};

const MetricCard = ({ label, value, sub, color = 'cyan' }) => {
  const c = colorMap[color];
  return (
    <div className="relative bg-navy-2 border border-border rounded-xl p-6 overflow-hidden
                    hover:border-border-2 transition-colors">
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${c.bar}`} />
      <p className="text-xs tracking-widest text-text-2 uppercase mb-3">{label}</p>
      <p className={`font-display font-extrabold text-5xl ${c.value}`}>
        {String(value).padStart(2, '0')}
      </p>
      {sub && <p className="text-text-3 text-xs mt-2">{sub}</p>}
    </div>
  );
};

export default MetricCard;