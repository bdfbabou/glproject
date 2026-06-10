"use client";

import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useJournal } from './JournalContext';
import { format, parseISO } from 'date-fns';

const chartConfig = {
  mood: {
    label: "Mood Score",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export function MoodTrendChart() {
  const { entries } = useJournal();

  const data = entries
    .slice()
    .reverse()
    .map((entry) => ({
      date: format(parseISO(entry.createdAt), "MMM d"),
      mood: Number(entry.moodScore.toFixed(2)),
      description: entry.moodDescription,
    }));

  if (data.length === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center text-muted-foreground italic">
        Journal entries needed to visualize trends.
      </div>
    );
  }

  return (
    <div className="h-[250px] w-full pt-4">
      <ChartContainer config={chartConfig} className="w-full h-full">
        <AreaChart
          data={data}
          margin={{
            left: -20,
            right: 12,
            top: 10,
          }}
        >
          <defs>
            <linearGradient id="fillMood" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor="var(--color-mood)"
                stopOpacity={0.4}
              />
              <stop
                offset="95%"
                stopColor="var(--color-mood)"
                stopOpacity={0.05}
              />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.1} />
          <XAxis 
            dataKey="date" 
            hide 
          />
          <YAxis 
            domain={[-1, 1]} 
            ticks={[-1, -0.5, 0, 0.5, 1]} 
            stroke="hsl(var(--muted-foreground))"
            fontSize={10}
            tickLine={false}
            axisLine={false}
          />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Area
            dataKey="mood"
            type="monotone"
            fill="url(#fillMood)"
            fillOpacity={0.4}
            stroke="var(--color-mood)"
            strokeWidth={3}
            stackId="a"
          />
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
