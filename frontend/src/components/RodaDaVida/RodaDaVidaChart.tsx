import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface RodaDaVidaData {
  subject: string;
  fullName: string;
  antes: number;
  depois: number;
}

interface RodaDaVidaChartProps {
  data: RodaDaVidaData[];
  showComparison?: boolean;
}

const RodaDaVidaChart: React.FC<RodaDaVidaChartProps> = ({ data, showComparison = false }) => {
  return (
    <div className="w-full h-96">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fontSize: 12, fill: '#6B7280' }}
          />
          <PolarRadiusAxis 
            angle={90} 
            domain={[0, 10]} 
            tick={{ fontSize: 10, fill: '#9CA3AF' }}
          />
          
          {showComparison && (
            <Radar
              name="Antes"
              dataKey="antes"
              stroke="#9CA3AF"
              fill="#9CA3AF"
              fillOpacity={0.1}
              strokeWidth={2}
            />
          )}
          
          <Radar
            name={showComparison ? "Depois" : "Atual"}
            dataKey={showComparison ? "depois" : "antes"}
            stroke="#FF8C00"
            fill="#FF8C00"
            fillOpacity={0.3}
            strokeWidth={3}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RodaDaVidaChart;