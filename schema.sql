CREATE TABLE settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  total_price BIGINT NOT NULL DEFAULT 0,
  down_payment BIGINT NOT NULL DEFAULT 0,
  buyer_name TEXT DEFAULT '',
  quick_amounts JSONB NOT NULL DEFAULT '[10000, 20000, 50000, 100000]'
);

INSERT INTO settings (id, total_price, down_payment, buyer_name)
VALUES (1, 5000000, 0, '');

CREATE TABLE payments (
  id BIGSERIAL PRIMARY KEY,
  amount BIGINT NOT NULL,
  method TEXT NOT NULL CHECK (method IN ('cash', 'card')),
  logged_date DATE NOT NULL DEFAULT CURRENT_DATE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
