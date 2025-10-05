export default function PolicyReveal({
  data,
  onClose
}: {
  data: {
    title: string;
    description: string;
    amendmentText: string | null;
    amended: boolean;
    trueType: 'good' | 'bad';
    effectiveType: 'good' | 'bad';
    filedAs: 'good' | 'bad';
    authorName: string;
    sponsorName: string;
    presidentName: string;
  } | null;
  onClose?: () => void;
}) {
  if (!data) return null;

  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h3>Policy Revealed</h3>

      <div className="card" style={{ marginTop: 8 }}>
        <div className="card-title">{data.title}</div>
        <div className="card-body">
          <p>{data.description}</p>
          {data.amended && data.amendmentText && (
            <p style={{ marginTop: 10, paddingTop: 8, borderTop: '1px dashed #2b3b61' }}>
              <b>Amendment:</b> {data.amendmentText}
            </p>
          )}
        </div>
      </div>

      <div style={{ marginTop: 10, lineHeight: 1.6 }}>
        <div><b>Author intended:</b> {data.trueType.toUpperCase()}</div>
        <div><b>Amended?</b> {data.amended ? 'Yes — flips polarity' : 'No'}</div>
        <div><b>Effective policy:</b> {data.effectiveType.toUpperCase()}</div>
        <div><b>Filed by President as:</b> {data.filedAs.toUpperCase()}</div>
        <div style={{ marginTop: 6, opacity: 0.9 }}>
          <span><b>Author:</b> {data.authorName} • </span>
          <span><b>Sponsor:</b> {data.sponsorName} • </span>
          <span><b>President:</b> {data.presidentName}</span>
        </div>
      </div>

      {onClose && <button className="btn" style={{ marginTop: 10 }} onClick={onClose}>Dismiss</button>}
    </div>
  );
}
