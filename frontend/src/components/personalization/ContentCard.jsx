import { Link } from "react-router-dom";
import TrailerHoverPreview from "../trailers/TrailerHoverPreview";

export default function ContentCard({ item, contentType }) {
  const mediaType = contentType === "movie" ? "movie" : "tv";
  const detailUrl =
    mediaType === "movie" ? `/movies/${item.id}` : `/series/${item.id}`;

  return (
    <Link
      to={detailUrl}
      className="group block overflow-hidden rounded-xl bg-gray-900 text-white"
    >
      <TrailerHoverPreview item={item} mediaType={mediaType}>
        <div className="aspect-[2/3] overflow-hidden bg-gray-800">
          {item.poster ? (
            <img
              src={item.poster}
              alt={item.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-500">
              No poster
            </div>
          )}
        </div>
      </TrailerHoverPreview>

      <div className="p-3">
        <h3 className="truncate font-semibold">
          {item.title}
        </h3>

        <p className="mt-1 text-xs capitalize text-gray-400">
          {contentType}
        </p>
      </div>
    </Link>
  );
}