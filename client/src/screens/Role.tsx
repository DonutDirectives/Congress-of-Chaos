export default function Role({ role, onClose }: { role: string; onClose: () => void }) {
  if (!role) return null;
  return (
    <div style={{
      position:'fixed', inset:0, background:'rgba(0,0,0,0.6)',
      display:'flex', alignItems:'center', justifyContent:'center', zIndex:9999
    }}>
      <div style={{ background:'#121a2b', border:'1px solid #2b3b61', borderRadius:12, padding:20, width:300, textAlign:'center' }}>
        <h2>Your Role</h2>
        <p style={{ fontSize:18 }}><b>{role}</b></p>
        <button onClick={onClose} style={{ padding:'10px 14px', borderRadius:10, border:'1px solid #2b3b61', background:'#1a2340', color:'#e6ecff' }}>
          Got it
        </button>
      </div>
    </div>
  );
}
