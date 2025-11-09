import StatsCard from '../StatsCard';
import { Key, Activity, Zap, TrendingUp } from 'lucide-react';

export default function StatsCardExample() {
  return (
    <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard
        title="Total API Keys"
        value="12"
        icon={Key}
        description="Active keys"
        trend={{ value: 8, isPositive: true }}
      />
      <StatsCard
        title="Requests Today"
        value="2,847"
        icon={Activity}
        description="Across all models"
        trend={{ value: 12, isPositive: true }}
      />
      <StatsCard
        title="Avg Latency"
        value="245ms"
        icon={Zap}
        description="Response time"
        trend={{ value: 5, isPositive: false }}
      />
      <StatsCard
        title="Active Models"
        value="5"
        icon={TrendingUp}
        description="Available models"
      />
    </div>
  );
}
