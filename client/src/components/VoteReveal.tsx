export default function VoteReveal({ reveal }: { reveal: { votes: {id:string;name:string;vote:'YES'|'NO'}[] } }) {
  if (!reveal) return null;
  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h3>Vote Results</h3>
      <ul>
        {reveal.votes.map((v) => (
          <li key={v.id}>
            {v.name}: <b>{v.vote}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
