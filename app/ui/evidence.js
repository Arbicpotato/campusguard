// Timeline of what was checked and how each step changed the score
export default function Evidence({ trail, score, level }) {
  if (!trail?.length) return null; // checks saved before the trail existed
  let total = 0;
  return (
    <div className="card">
      <h3>Evidence trail</h3>
      <ol className="trail stagger">
        {trail.map((t, i) => {
          total += t.points;
          return (
            <li key={i} className={t.points ? 'added' : ''} style={{ '--i': i }}>
              <div className="row"><strong>{t.title}</strong><b className={`chip ${t.points ? 'bad' : 'off'}`}>{t.points ? `+${t.points}` : '0'} · total {total}</b></div>
              {t.why && <p><em>Why: {t.why}</em></p>}
              {t.found && <p>{t.found}</p>}
              {t.items?.length > 0 && <ul>{t.items.map(item => <li key={item}>{item}</li>)}</ul>}
            </li>
          );
        })}
      </ol>
      <p><strong>Score {score}: {level}.</strong> 4 or more is High risk, 2 to 3 is Be careful.</p>
    </div>
  );
}
