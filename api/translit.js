// English -> Gujarati transliteration for names, via Google Input Tools.
// GET /api/translit?text=rameshbhai patel  ->  { words: [{ word, options: [...] }, ...] }
module.exports = async (req, res) => {
  const text = String((req.query && req.query.text) || '').slice(0, 300);
  const words = text.split(/\s+/).filter(Boolean).slice(0, 12);
  const out = await Promise.all(words.map(async (word) => {
    const w = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return { word, options: [] };
    const url = 'https://inputtools.google.com/request?text=' + encodeURIComponent(w) +
      '&itc=gu-t-i0-und&num=6&cp=0&cs=1&ie=utf-8&oe=utf-8&app=katha';
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      const j = await r.json();
      if (j[0] === 'SUCCESS' && j[1] && j[1][0] && Array.isArray(j[1][0][1])) {
        return { word, options: j[1][0][1].filter(Boolean).slice(0, 6) };
      }
    } catch (e) { /* fall through */ }
    return { word, options: [] };
  }));
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=2592000');
  res.status(200).json({ words: out });
};
