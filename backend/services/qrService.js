const QRCode = require('qrcode');
const os = require('os');

function getLocalLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

/**
 * Membangun URL verifikasi lengkap agar QR Code dapat langsung dibuka saat discan di HP
 * @param {string} qrToken
 * @param {import('express').Request} [req]
 * @returns {string}
 */
function buildVerificationUrl(qrToken, req) {
  let baseUrl = process.env.FRONTEND_URL;

  if (!baseUrl && req) {
    const origin = req.headers.origin;
    if (origin && !origin.includes('localhost') && !origin.includes('127.0.0.1')) {
      baseUrl = origin;
    }
  }

  if (!baseUrl) {
    const lanIp = getLocalLanIp();
    baseUrl = `http://${lanIp}:3000`;
  }

  return `${baseUrl.replace(/\/$/, '')}/verifikasi/${encodeURIComponent(qrToken)}`;
}

/**
 * Generate QR code sebagai Data URL (base64 image)
 * @param {string} text - text / token / URL verifikasi
 * @returns {Promise<string>}
 */
async function generateQrDataUrl(text) {
  try {
    return await QRCode.toDataURL(text, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 256,
      color: {
        dark: '#1e293b',
        light: '#ffffff'
      }
    });
  } catch (err) {
    console.error('Error generating QR code:', err);
    return null;
  }
}

module.exports = {
  generateQrDataUrl,
  buildVerificationUrl
};
