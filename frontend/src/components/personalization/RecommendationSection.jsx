import ContentCard from "./ContentCard";

export default function RecommendationSection({
  title,
  items = [],
  contentType,
}) {
  if (!items.length) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-white">
        {title}
      </h2>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {items.map((item) => (
          <ContentCard
            key={item.id}
            item={item}
            contentType={contentType}
          />
        ))}
      </div>
    </section>
  );
}