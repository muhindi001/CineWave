
import MovieCard from "../../components/movies/MovieCard";

const MovieGrid = ({ movies = [] }) => {
  if (!movies.length) {
    return (
      <div className="text-center py-20 text-gray-400">
        <h2 className="text-xl font-semibold">
          No movies found
        </h2>
        <p className="mt-2">
          Try changing your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3
                    md:grid-cols-4 lg:grid-cols-5
                    xl:grid-cols-6 gap-5">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
};

export default MovieGrid;
