
import EpisodeCard from "./EpisodeCard";

const EpisodeList = ({ episodes = [] }) => {

  if (!episodes.length) {
    return (
      <div className="text-gray-400 text-center py-16">
        No episodes available for this season.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">

      {episodes.map((episode) => (
        <EpisodeCard
          key={episode.id}
          episode={episode}
        />
      ))}

    </div>
  );
};

export default EpisodeList;
