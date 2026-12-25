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
      const rows = await sql`
        SELECT id, amount::bigint AS amount, method,
               logged_date::text AS "loggedDate",
               start_date::text AS "startDate",
               end_date::text AS "endDate",
               note, created_at
        FROM payments
        ORDER BY logged_date DESC, id DESC
      `;
      return res.status(200).json(
        rows.map((r) => ({ ...r, id: Number(r.id), amount: Number(r.amount) }))
      );
    }

    if (req.method === 'POST') {
      const { amount, method, loggedDate, startDate, endDate, note = '' } = req.body || {};
      if (!amount || amount <= 0 || !['cash', 'card'].includes(method)) {
        return res.status(400).json({ error: 'Անվավեր տվյալներ' });
      }
      const [row] = await sql`
        INSERT INTO payments (amount, method, logged_date, start_date, end_date, note)
        VALUES (${Math.round(amount)}, ${method}, ${loggedDate}, ${startDate}, ${endDate}, ${note})
        RETURNING id, amount::bigint AS amount, method,
                  logged_date::text AS "loggedDate",
                  start_date::text AS "startDate",
                  end_date::text AS "endDate",
                  note
      `;
      return res.status(201).json({ ...row, id: Number(row.id), amount: Number(row.amount) });
    }

    if (req.method === 'PUT') {
      const { id, amount, method, loggedDate, startDate, endDate, note = '' } = req.body || {};
      if (!id || !amount || amount <= 0 || !['cash', 'card'].includes(method)) {
        return res.status(400).json({ error: 'Անվավեր տվյալներ' });
      }
      const [row] = await sql`
        UPDATE payments
        SET amount = ${Math.round(amount)},
            method = ${method},
            logged_date = ${loggedDate},
            start_date = ${startDate},
            end_date = ${endDate},
            note = ${note}
        WHERE id = ${id}
        RETURNING id, amount::bigint AS amount, method,
                  logged_date::text AS "loggedDate",
                  start_date::text AS "startDate",
                  end_date::text AS "endDate",
                  note
      `;
      return res.status(200).json({ ...row, id: Number(row.id), amount: Number(row.amount) });
    }

    if (req.method === 'DELETE') {
      const id = Number(req.query.id);
      if (!id) return res.status(400).json({ error: 'Անվավեր ID' });
      await sql`DELETE FROM payments WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    return res.status(405).end();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Սերվերի սխալ' });
  }
}
