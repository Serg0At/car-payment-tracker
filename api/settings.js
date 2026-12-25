import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

function checkPin(req, res) {
  const requiredPin = process.env.APP_PIN;
  if (!requiredPin) return true;
  if (req.headers['x-app-pin'] !== requiredPin) {
    res.status(401).json({ error: 'Սխալ PIN կոդ' });
    return false;
  }
  return true;
}

export default async function handler(req, res) {
  if (!checkPin(req, res)) return;

  try {
    if (req.method === 'GET') {
      const [row] = await sql`
        SELECT total_price::bigint AS "totalPrice",
               down_payment::bigint AS "downPayment",
               buyer_name AS "buyerName",
               quick_amounts AS "quickAmounts"
        FROM settings
        WHERE id = 1
      `;
      return res.status(200).json({
        totalPrice: Number(row?.totalPrice ?? 5000000),
        downPayment: Number(row?.downPayment ?? 0),
        buyerName: row?.buyerName ?? '',
        quickAmounts: row?.quickAmounts ?? [10000, 20000, 50000, 100000]
      });
    }

    if (req.method === 'PUT') {
      const {
        totalPrice = 0,
        downPayment = 0,
        buyerName = '',
        quickAmounts = [10000, 20000, 50000, 100000]
      } = req.body || {};

      await sql`
        INSERT INTO settings (id, total_price, down_payment, buyer_name, quick_amounts)
        VALUES (1, ${Math.round(totalPrice)}, ${Math.round(downPayment)}, ${buyerName}, ${JSON.stringify(quickAmounts)}::jsonb)
        ON CONFLICT (id) DO UPDATE SET
          total_price = EXCLUDED.total_price,
          down_payment = EXCLUDED.down_payment,
          buyer_name = EXCLUDED.buyer_name,
          quick_amounts = EXCLUDED.quick_amounts
      `;
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', ['GET', 'PUT']);
    return res.status(405).end();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Սերվերի սխալ' });
  }
}
