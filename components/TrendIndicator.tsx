import { TrendingUp, TrendingDown, Minus, AlertTriangle } from "lucide-react";

interface TrendIndicatorProps {
  trend: 'up' | 'down' | 'stable' | 'unstable';
  change: string;
  size?: 'small' | 'large';
}

export function TrendIndicator({ trend, change, size = 'small' }: TrendIndicatorProps) {
  const iconSize = size === 'large' ? 24 : 16;
  
  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp size={iconSize} className="text-green-600" />;
      case 'down':
        return <TrendingDown size={iconSize} className="text-red-600" />;
      case 'stable':
        return <Minus size={iconSize} className="text-blue-600" />;
      case 'unstable':
        return <AlertTriangle size={iconSize} className="text-yellow-600" />;
      default:
        return <Minus size={iconSize} className="text-gray-600" />;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      case 'stable':
        return 'text-blue-600';
      case 'unstable':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  const getArrowSymbol = () => {
    switch (trend) {
      case 'up':
        return '↗️';
      case 'down':
        return '↘️';
      case 'stable':
        return '➡️';
      case 'unstable':
        return '⚠️';
      default:
        return '➡️';
    }
  };

  return (
    <div className="flex items-center gap-1">
      <span className={`text-xl ${size === 'large' ? 'text-2xl' : 'text-lg'}`}>
        {getArrowSymbol()}
      </span>
      <span className={`font-medium ${size === 'large' ? 'text-lg' : 'text-sm'} ${getTrendColor()}`}>
        {change}
      </span>
    </div>
  );
}