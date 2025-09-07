import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, TrendingDown, Minus, ArrowUp, ArrowDown } from 'lucide-react';

interface TrendTileProps {
  title: string;
  subtitle?: string;
  currentValue: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
  normalRange?: { min: number; max: number };
  status: 'normal' | 'caution' | 'critical';
  data: Array<{ time: string; value: number }>;
  color: string;
  size?: 'small' | 'medium' | 'large';
  showRange?: boolean;
  clinicalNote?: string;
}

export function TrendTile({
  title,
  subtitle,
  currentValue,
  unit,
  trend,
  trendPercentage,
  normalRange,
  status,
  data,
  color,
  size = 'medium',
  showRange = true,
  clinicalNote
}: TrendTileProps) {
  const getTrendIcon = () => {
    if (trend === 'up') return <TrendingUp className="h-4 w-4" />;
    if (trend === 'down') return <TrendingDown className="h-4 w-4" />;
    return <Minus className="h-4 w-4" />;
  };

  const getTrendColor = () => {
    if (trend === 'up') return 'text-[var(--medical-success)]';
    if (trend === 'down') return 'text-[var(--medical-error)]';
    return 'text-muted-foreground';
  };

  const getStatusColor = () => {
    switch (status) {
      case 'critical': return 'border-[var(--medical-error)] bg-[var(--medical-error-bg)]';
      case 'caution': return 'border-[var(--medical-warning)] bg-[var(--medical-warning-bg)]';
      case 'normal': return 'border-[var(--medical-success)] bg-[var(--medical-success-bg)]';
      default: return 'border-border bg-muted';
    }
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'critical': return { variant: 'destructive' as const, text: 'CRITICAL' };
      case 'caution': return { variant: 'outline' as const, text: 'CAUTION' };
      case 'normal': return { variant: 'secondary' as const, text: 'NORMAL' };
      default: return { variant: 'outline' as const, text: 'UNKNOWN' };
    }
  };

  const sizeClasses = {
    small: 'p-3',
    medium: 'p-4',
    large: 'p-6'
  };

  const titleSizes = {
    small: 'text-sm',
    medium: 'text-base',
    large: 'text-lg'
  };

  const valueSizes = {
    small: 'text-xl',
    medium: 'text-2xl',
    large: 'text-3xl'
  };

  const chartHeights = {
    small: 60,
    medium: 80,
    large: 120
  };

  const badge = getStatusBadge();

  return (
    <Card className={`border-2 ${getStatusColor()} ${sizeClasses[size]} transition-all hover:shadow-md`}>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className={`font-medium ${titleSizes[size]} text-foreground`}>{title}</h3>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          <Badge variant={badge.variant} className="text-xs">
            {badge.text}
          </Badge>
        </div>

        {/* Current Value and Trend */}
        <div className="flex items-end justify-between">
          <div>
            <div className={`font-bold ${valueSizes[size]} text-foreground`}>
              {currentValue.toFixed(1)}
              <span className="text-sm font-normal ml-1 text-muted-foreground">{unit}</span>
            </div>
            {normalRange && showRange && (
              <div className="text-xs text-muted-foreground">
                Normal: {normalRange.min}-{normalRange.max}
              </div>
            )}
          </div>
          <div className={`flex items-center gap-1 ${getTrendColor()}`}>
            {getTrendIcon()}
            <span className="text-sm font-medium">
              {trend === 'stable' ? '0' : `${trendPercentage > 0 ? '+' : ''}${trendPercentage.toFixed(1)}`}%
            </span>
          </div>
        </div>

        {/* Mini Chart */}
        <div className="w-full" style={{ height: chartHeights[size] }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <XAxis dataKey="time" hide />
              <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
              {normalRange && (
                <>
                  <ReferenceLine y={normalRange.min} stroke="#22c55e" strokeDasharray="3 3" strokeOpacity={0.5} />
                  <ReferenceLine y={normalRange.max} stroke="#22c55e" strokeDasharray="3 3" strokeOpacity={0.5} />
                </>
              )}
              <Line
                type="linear"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: color }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Clinical Note */}
        {clinicalNote && (
          <div className="text-xs text-muted-foreground bg-[var(--medical-info-bg)] p-2 rounded">
            {clinicalNote}
          </div>
        )}
      </div>
    </Card>
  );
}