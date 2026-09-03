const StatsCard = ({ title, count }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
    <h3 className="text-gray-500">{title}</h3>
    <p className="text-3xl font-bold text-[#005191]">{count}</p>
  </div>
);
export default StatsCard;