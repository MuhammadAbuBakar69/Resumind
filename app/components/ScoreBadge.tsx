interface ScoreBadgeProps {
  score: number;
}

const ScoreBadge: React.FC<ScoreBadgeProps> = ({ score }) => {
  const badgeColor = score > 70
    ? 'bg-badge-green text-green-600'
    : score > 49
      ? 'bg-badge-yellow text-yellow-600'
      : 'bg-badge-red text-red-600';

  const badgeText = score > 70
    ? 'Strong'
    : score > 49
      ? 'Good Start'
      : 'Needs Work';

  return (
    <div className={`px-3 py-1 rounded-full ${badgeColor}`}>
      <p className="text-sm font-medium">{badgeText}</p>
    </div>
  );
};

export default ScoreBadge;
