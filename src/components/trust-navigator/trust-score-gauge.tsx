"use client";

import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from "recharts";

interface TrustScoreGaugeProps {
  score: number;
}

const getScoreColor = (score: number) => {
  if (score >= 75) return "hsl(var(--chart-2))"; // Green
  if (score >= 40) return "hsl(var(--accent))"; // Orange/Yellow
  return "hsl(var(--destructive))"; // Red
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
          innerRadius="75%"
          outerRadius="95%"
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
            cornerRadius={10}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-4xl font-bold font-headline"
          style={{ color }}
        >
          {score}
        </span>
        <span className="text-sm font-medium text-muted-foreground">
          Trust Score
        </span>
      </div>
    </div>
  );
}
