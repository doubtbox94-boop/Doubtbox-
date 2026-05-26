// Pure Web Crypto JWT - no dependencies needed
async function getAccessToken(saKey) {
  const header = { alg: 'RS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: saKey.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  };

  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const signingInput = `${b64(header)}.${b64(payload)}`;

  // Import private key
  const pemContents = saKey.private_key
    .replace('-----BEGIN PRIVATE KEY-----', '')
    .replace('-----END PRIVATE KEY-----', '')
    .replace(/\n/g, '');
  const keyBuffer = Buffer.from(pemContents, 'base64');

  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8', keyBuffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false, ['sign']
  );

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    Buffer.from(signingInput)
  );

  const jwt = `${signingInput}.${Buffer.from(signature).toString('base64url')}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });
  const tokenData = await tokenRes.json();
  return tokenData.access_token;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  try {
    const { fcm_token, student_name, chapter } = JSON.parse(event.body);
    if (!fcm_token) return { statusCode: 400, body: 'No FCM token' };

    const saKey = JSON.parse(process.env.SA_KEY);
    const accessToken = await getAccessToken(saKey);

    const url = `https://fcm.googleapis.com/v1/projects/${saKey.project_id}/messages:send`;
    const message = {
      message: {
        token: fcm_token,
        notification: {
          title: '✅ Sarvottam Biology',
          body: `${student_name || 'Tumhara'} doubt ka answer aa gaya! ${chapter ? '(' + chapter + ')' : ''}`,
        },
        webpush: {
          fcm_options: { link: 'https://sarvottamstudent.netlify.app' },
          notification: {
            icon: 'https://i.ibb.co/PGyz2pcw/file-00000000681c720780b961d468bd980f.png',
          },
        },
      },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(result));

    return { statusCode: 200, body: JSON.stringify({ success: true }) };
  } catch (err) {
    console.error('FCM Error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
