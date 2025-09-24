"use client";

import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from "recharts";

interface TrustScoreGaugeProps {
  score: number;
}

const getScoreColor = (score: number) => {
  if (score >= 75) return "hsl(142.1 76.2% 36.3%)"; // Green
  if (score >= 40) return "hsl(47.9 95.8% 53.1%)"; // Yellow
  return "hsl(0 84.2% 60.2%)"; // Red
};

export default function TrustScoreGauge({ score }: TrustScoreGaugeProps) {
  const color = getScoreColor(score);
  const data = [{ name: "Trust Score", value: score, fill: color }];

  return (
    <div className="relative h-48 w-48">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="80%"
          outerRadius="100%"
          barSize={12}
          data={data}
          startAngle={90}
          endAngle={-270}
        >
          <PolarAngleAxis
            type="number"
            domain={[0, 100]}
            angleAxisId={0}
            tick={false}
          />
          <RadialBar
            background={{ fill: "hsl(var(--muted))" }}
            dataKey="value"
            cornerRadius={6}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-5xl font-bold"
          style={{ color }}
        >
          {score}
        </span>
        <span className="text-sm font-medium text-muted-foreground mt-1">
          Trust Score
        </span>
      </div>
    </div>
  );
}
