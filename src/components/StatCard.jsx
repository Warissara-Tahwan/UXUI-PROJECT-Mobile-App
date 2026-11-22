function StatCard({ title, value, description }) {
  return (
    <article className="stat-card">
      <h3 className="stat-card__title">{title}</h3>
      <p className="stat-card__value">{value}</p>
      {description ? (
        <p className="stat-card__description">{description}</p>
      ) : null}
    </article>
  );
}

export default StatCard;
