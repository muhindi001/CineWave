
import SeriesCard from "./SeriesCard";

const SeriesGrid = ({ series = [] }) => {
  if (!series.length) {
    return (
      <div className="text-center py-20 text-gray-400">
        <h2 className="text-xl font-semibold">
          No TV series found
        </h2>

        <p className="mt-2">
          Try another search.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3
                    md:grid-cols-4 lg:grid-cols-5
                    xl:grid-cols-6 gap-5">
      {series.map((item) => (
        <SeriesCard key={item.id} series={item} />
      ))}
    </div>
  );
};

export default SeriesGrid;
