// Vercel serverless function (Node.js). The culprit lives here so players can't read it from the browser.
const CULPRIT = 'tonyo';
module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST lang po.' });
  const { suspect, clues = 0 } = req.body || {};
  if (!['nena', 'tonyo', 'robo'].includes(suspect)) return res.status(400).json({ error: 'Hindi kilalang suspek.' });
  if (suspect !== CULPRIT)
    return res.json({ solved: false, msg: 'Mali! May alibi siya. Ang tunay na kumuha ay nakangiti pa rin sa pista…' });
  if (clues < 5)
    return res.json({ solved: false, msg: 'Tama ang hinala mo, pero kulang ang ebidensya. Magsiyasat pa!' });
  res.json({
    solved: true,
    msg: 'Umamin si Mang Tonyo: kailangan niya ng pera para sa gamot ng apo niya. Ibinalik niya ang kampana, at tumunog ito pagsapit ng hatinggabi. Maligayang Pista!'
  });
};
