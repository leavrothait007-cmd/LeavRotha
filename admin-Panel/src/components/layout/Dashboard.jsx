import React from 'react';
import StatsCard from "../StatsCard";

const Dashboard = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
      <StatsCard title="Total Careers" count="12" />
      <StatsCard title="Total Products" count="45" />
      <StatsCard title="Pending Apps" count="8" />
    </div>
  );
};

export default Dashboard;