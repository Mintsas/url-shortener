/** @jsxImportSource @emotion/react */
import React, { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import LeafFall from "./components/LeafFall";
import { motion, AnimatePresence } from "framer-motion";
// ---------------------- Styled components (Emotion) ----------------------
const Page = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background: linear-gradient(180deg, #ffcf98ff 0%, #ffffffff 100%);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
`;

const Card = styled.div`
  width: 960px;
  max-width: 95%;
  background: white;
  border-radius: 18px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  padding: 28px;
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 20px;
  align-items: start;
`;

const Left = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Right = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 35px;
  background: linear-gradient(90deg, #ff7300ff, #ffb619ff, #ff5e00ff, #ffc31cff, #ff7215ff); 
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
`;

const Emoji = styled.span`
  background: none; 
  -webkit-text-fill-color: initial; 
  color: inherit; 
`;

const Subtitle = styled.p`
  margin: 0;
  color: #666;
  font-size: 14px;
`;

const FieldRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const Input = styled.input`
  flex: 1;
  min-width: 0; 
  max-width: calc(100% - 120px);
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #eee;
  font-size: 14px;
  outline: none;
  transition: box-shadow .18s, border-color .18s, transform .06s;
  &:focus { box-shadow: 0 6px 18px rgba(160,50,120,0.08); border-color: #eaa; transform: translateY(-1px); }
`;

const Small = styled.small`
  color:#888;
`;

const Button = styled.button`
  padding: 12px 14px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  font-weight: 600;
  background: linear-gradient(90deg, #ffb347, #ff9966);
  color: white;
  min-width:110px;
  transition: transform .18s ease, box-shadow .18s ease, opacity .12s;

  &:hover {
    transform: scale(1.05);          
    box-shadow: 0 12px 24px rgba(0,0,0,0.1); 
  }

  &:active {
    transform: translateY(1px) scale(.995); 
  }

  &:disabled {
    opacity: .6; 
    cursor: default;
  }
`;

const SmallButton = styled(Button)`
  padding: 12px 14px;   
  font-size: 12px;    
  min-width: 60px;    
`;

const ResultBox = styled.div`
  padding:12px 14px;
  border-radius:12px;
  border: 1px dashed #f0d6e6;
  background: linear-gradient(180deg, #fff, #fffaf8);
`;

const MotionResultBox = motion(ResultBox);

const ResultLink = styled.a`
  display:inline-block;
  font-weight:600;
  text-decoration:none;
  color: #af5002ff;
`;

const HistoryList = styled.ul`
  list-style:none;
  padding:0;
  margin:0;
  display:flex;
  flex-direction:column;
  gap:8px;
`;

const HistoryContainer = styled.div`
  max-height: 400px; 
  overflow-y: auto; 
  padding-right: 4px; 
`;

const HistoryItem = styled.li`
  padding:10px;
  border-radius:10px;
  border:1px solid #f6e6ef;
  display:flex;
  justify-content:space-between;
  align-items:center;
`;

const MotionHistoryItem = motion(HistoryItem);

const Tiny = styled.span`
  font-size:12px;
  color:#666;
`;

const Controls = styled.div`
  display:flex;
  gap:8px;
  align-items:center;
`;

const Tag = styled.span`
  background: #ffd8a4ff;
  color: #a05815ff;
  padding:6px 8px;
  border-radius: 8px;
  font-size:12px;
  border:1px solid rgba(178,0,99,0.08);
`;

// ---------------------- Helpers & constants ----------------------
const STORAGE_KEYS = {
  HISTORY: 'url-shortener:history',
  ALIASES: 'url-shortener:aliases'
};

/**
 * Validate URL string and add protocol if missing
 * @param {string} raw
 * @returns {string | null} normalized URL or null
 */
function normalizeUrl(raw) {
  try {
    if (!raw) return null;
    let s = raw.trim();
    // If looks like 'example.com', add https://
    if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
    const u = new URL(s);
    return u.href;
  } catch (e) {
    return null;
  }
}

/** copy to clipboard helper */
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    return false;
  }
}

// ---------------------- App component ----------------------
export default function App() {
  const [url, setUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [isLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [aliases, setAliases] = useState({});
  const [error, setError] = useState('');

  // load history & aliases
  useEffect(() => {
    try {
      const h = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || '[]');
      setHistory(h);
    } catch (e) { setHistory([]); }
    try {
      const a = JSON.parse(localStorage.getItem(STORAGE_KEYS.ALIASES) || '{}');
      setAliases(a);
    } catch (e) { setAliases({}); }
  }, []);

  // If path includes a local alias, redirect to mapped URL (works only if alias is stored locally)
  useEffect(() => {
    try {
      const path = window.location.pathname.replace(/^\//, '');
      if (path) {
        const a = JSON.parse(localStorage.getItem(STORAGE_KEYS.ALIASES) || '{}');
        if (a[path]) {
          window.location.replace(a[path]);
        }
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // persist history & aliases
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  }, [history]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ALIASES, JSON.stringify(aliases));
  }, [aliases]);

  /**
   * Shorten by calling is.gd API (simple mode). Returns short URL string.
   * Using third-party free API so resulting URLs are usable across devices.
   * @param {string} longUrl
   */

  function generateRandomAlias(length = 6) {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let s = '';
    for (let i = 0; i < length; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }
  /** Handle shorten click */
  async function handleShorten() {
  setError('');
  setResult(null);
  const normalized = normalizeUrl(url);
  if (!normalized) { setError('กรุณาใส่ URL ที่ถูกต้อง'); return; }

  let key = customAlias.trim();
  if (!key) key = generateRandomAlias();

  key = key.replace(/[^a-zA-Z0-9-_]/g, '').toLowerCase();
  if (!key) { setError('Alias ไม่ถูกต้อง'); return; }
  if (aliases[key]) { setError('Alias นี้ถูกใช้งานแล้ว'); return; }

    /** Repeat links */
  const existing = history.find(item => item.original === normalized);
  if (existing) {
    setResult(existing); // แสดงผลลัพธ์เดิม
    setError('ลิงก์นี้เคยถูกย่อแล้วค่ะ'); // แจ้งผู้ใช้
    return; // ออกจากฟังก์ชัน ไม่ต้องย่อซ้ำ
  }


  const origin = window.location.origin + '/' + key;
  setAliases(prev => ({ ...prev, [key]: normalized }));
  const newEntry = { id: Date.now(), original: normalized, short: origin, alias: key, createdAt: new Date().toISOString() };
  setHistory(h => [newEntry, ...h].slice(0, 200));
  setResult(newEntry);
  setUrl('');
  setCustomAlias('');
}

  /** Function in History part */
  function handleCopyShort() {
    if (!result) return;
    copy(result.short).then(ok => {
      if (ok) window.alert('คัดลอกลิงก์แล้ว!');
      else window.alert('ไม่สามารถคัดลอกอัตโนมัติ — โปรดคัดลอกด้วยตนเอง');
    });
  }

  function handleOpenShort() {
    if (!result) return;
    window.open(result.short, '_blank');
  }

  function handleDeleteHistoryItem(id) {
    setHistory(h => h.filter(x => x.id !== id));
  }
  /** For EXPORT BACKUP */
  function handleExport() {
    const data = { history, aliases };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'url-shortener-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  }
  /** For IMPORT BACKUP */
  function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.history) setHistory(data.history.concat(history).slice(0, 500));
        if (data.aliases) setAliases({ ...aliases, ...data.aliases });
        alert('นำเข้าเรียบร้อย');
      } catch (err) { alert('ไฟล์ไม่ถูกต้อง'); }
    };
    reader.readAsText(file);
  }
          /** --------------USER INTERFACE---------------------*/
  return (
      <Page style={{ position: "relative", overflow: "hidden" }}>
        <LeafFall />
      <Card style={{ position: "relative", zIndex: 2 }}>
        <Left>
          <div>
            <Title>URL Shortener by Preechaya<Emoji>💖</Emoji></Title>
            <Subtitle>วาง URL ที่ต้องการย่อ แล้วกด "Shorten" — ผลลัพธ์จะพร้อมใช้งานทันที </Subtitle>
          </div>
          <FieldRow>
            <Input value={url} onChange={e=>setUrl(e.target.value)} placeholder="วางหรือพิมพ์ URL เช่น https://example.com" />
            <Button onClick={handleShorten} disabled={isLoading}>{isLoading ? '...กำลังย่อ' : 'Shorten'}</Button>
          </FieldRow>
          <Small>หากต้องการให้ลิงก์เป็นชื่อสั้นๆ (local only) ให้กรอก Alias แล้วกด Shorten</Small>
          <FieldRow>
            <Input value={customAlias} onChange={e=>setCustomAlias(e.target.value)} placeholder="Custom alias (เช่น mint-link) — optional" />
            <Button onClick={handleShorten} disabled={isLoading || !url}>Use Alias</Button>
          </FieldRow>

          {/** warning style */}
          <AnimatePresence>
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.8 }}  
                animate={{ opacity: 1, scale: 1 }}        
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                style={{ color:'#c65900ff', padding:'8px 0' }}
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <div style={{marginTop:8}}>
            <h3 style={{margin:'8px 0'}}>ผลลัพธ์ (Result)</h3>
            <AnimatePresence>
              {result && (
                <MotionResultBox
                  key={result.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={false} 
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <div style={{display:'flex', gap:12, alignItems:'flex-start', justifyContent:'space-between'}}>
                    <div style={{flex:1}}>
                      <Tiny>Original</Tiny>
                      <div 
                        style={{
                          fontSize:13,
                          overflowWrap: 'break-word',
                          wordBreak: 'break-word',
                        }} 
                        title={result.original}
                      >
                        {result.original}
                      </div>

                      <div style={{marginTop:6}}>
                        <Tiny>Short</Tiny>
                        <div 
                          style={{
                            overflowWrap: 'break-word',
                            wordBreak: 'break-word',
                          }}
                        >
                          <ResultLink href={result.short} target="_blank" rel="noreferrer">{result.short}</ResultLink>
                        </div>
                      </div>
                    </div>

                    <div style={{display:'flex', gap:8}}>
                      <Button onClick={handleCopyShort}>Copy</Button>
                      <Button onClick={handleOpenShort}>Open</Button>
                    </div>
                  </div>
                </MotionResultBox>
              )}
              {!result && (
                <ResultBox style={{color:'#888'}}>ยังไม่มีผลลัพธ์ ลองย่อลิงก์ดู</ResultBox>
              )}
            </AnimatePresence>
          </div>


          <div style={{marginTop:12}}>
            <h3 style={{margin:'8px 0'}}>ประวัติ (History)</h3>
            <HistoryContainer>
              <HistoryList>
                {history.length === 0 && <div style={{color:'#999'}}>ยังไม่มีประวัติ</div>}
                <AnimatePresence initial={false}>
                  {history.map((item, index) => (
                    <MotionHistoryItem
                      key={item.id}
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.5, delay: index * 0.05 }} 
                    >
                      <div style={{display:'flex', flexDirection:'column', gap:6}}>
                        {/* Original URL */}
                        <div
                          style={{
                            fontSize:13,
                            fontWeight:600,
                            maxWidth:300,
                            overflow:'hidden',
                            textOverflow:'ellipsis',
                            whiteSpace:'nowrap',
                          }}
                          title={item.original}
                        >
                          {item.original}
                        </div>

                        {/* Short URL */}
                        <div
                          style={{
                            fontSize:13,
                            overflow:'hidden',
                            textOverflow:'ellipsis',
                            whiteSpace:'nowrap',
                            maxWidth:300,
                          }}
                          title={item.short}
                        >
                          {item.short}
                        </div>

                        {/* Alias */}
                        {item.alias && (
                          <div style={{ fontSize:12, marginTop:6, marginBottom:6 }}>
                            <Tag>alias: {item.alias}</Tag>
                          </div>
                        )}

                        {/* Timestamp */}
                        <div style={{ fontSize:11, color:'#888' }}>
                          {new Date(item.createdAt).toLocaleString()}
                        </div>
                      </div>

                      <Controls>
                        <SmallButton onClick={()=>{ copy(item.short).then(()=>alert('คัดลอกแล้ว')) }}>Copy</SmallButton>
                        <SmallButton onClick={()=>window.open(item.short, '_blank')}>Open</SmallButton>
                        <SmallButton onClick={()=>handleDeleteHistoryItem(item.id)}>Delete</SmallButton>
                      </Controls>
                    </MotionHistoryItem>
                  ))}
                </AnimatePresence>
              </HistoryList>
            </HistoryContainer>
          </div>



        </Left>

        <Right>
          <div>
            <h3 style={{margin:'8px 0'}}>สำรองข้อมูล (Backup)</h3>
              <small style={{ display: 'block', margin: '8px 0 16px 0' }}>
                ใช้สำรองข้อมูลประวัติการย่อลิงก์ทั้งหมดของคุณ เก็บไว้ในไฟล์<br/>
                เช่น ลิงค์ google form, Portfolio ฯลฯ<br/>
                เพื่อให้คุณสามารถ ดาวน์โหลดข้อมูล พวกนี้ออกมาเก็บไว้เอง<br/>
                และ นำกลับมาใช้อีกครั้ง ได้ในอนาคต ถ้าคุณเคยลบประวัติในเบราว์เซอร์ไป
              </small>
            <div style={{display:'flex', gap:8, marginBottom:8}}>
              <Button style={{flex:1}} onClick={handleExport}>Export Backup</Button>
              
              <Button style={{flex:1, position:'relative', overflow:'hidden'}}>
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImport}
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    top:0,
                    left:0,
                    opacity:0,
                    cursor:'pointer'
                  }}
                />
                Import Backup
              </Button>
            </div>
            
          </div>

          <div style={{marginTop:18}}>
            <h3 style={{margin:'8px 0'}}>Tips</h3>
            <Small>
              • อนุญาตให้ย่อลิงก์แบบยาวจาก Facebook, YouTube, Google Drive, Tiktok, Twitter, Linked In และไซต์ชั้นนำบนอินเทอร์เน็ต <br/>
              • เพียงวาง URL แบบยาวแล้วคลิกปุ่ม Shorten จะแสดงลิงก์ที่ย่อ แล้วคุณสามารถแบ่งปันบนเว็บไซต์ แชท และอีเมล ลิงค์ไม่เสีย โหลดรวดเร็ว ปลอดภัย และลิงค์ไม่มีหมดอายุ
            </Small>
          </div>

        </Right>
      </Card>
    </Page>
  );
}
