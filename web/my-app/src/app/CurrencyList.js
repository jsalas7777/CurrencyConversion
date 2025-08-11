import React, { useEffect, useMemo, useState } from "react";

const FLAG_MAP = {
  EUR: "eu", USD: "us", GBP: "gb", CAD: "ca", MXN: "mx", JPY: "jp", CHF: "ch",
  CNY: "cn", BRL: "br", AUD: "au", NZD: "nz", SEK: "se", NOK: "no", DKK: "dk",
  PLN: "pl", CZK: "cz", HUF: "hu", RON: "ro", TRY: "tr", ZAR: "za", SGD: "sg",
  HKD: "hk", INR: "in", IDR: "id", ILS: "il", KRW: "kr", MYR: "my", PHP: "ph",
  THB: "th"
};

const flagUrl = (code) => {
  const cc = FLAG_MAP[code];
  return cc ? `https://flagcdn.com/w20/${cc}.png` : "https://flagcdn.com/w20/un.png";
};

const CurrencyList = () => {
  const [base, setBase] = useState("USD");
  const [currencies, setCurrencies] = useState({});
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Load supported currency codes & names
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setErr("");
        const res = await fetch("https://api.frankfurter.app/currencies");
        if (!res.ok) throw new Error(`Currencies HTTP ${res.status}`);
        const data = await res.json();
        if (active) setCurrencies(data);
      } catch (e) {
        if (active) setErr(e.message || "Failed to load currencies");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  // Load latest rates for selected base
  useEffect(() => {
    if (!base) return;
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setErr("");
        const res = await fetch(`https://api.frankfurter.app/latest?from=${encodeURIComponent(base)}`);
        if (!res.ok) throw new Error(`Rates HTTP ${res.status}`);
        const data = await res.json();
        if (active) setRates(data.rates || {});
      } catch (e) {
        if (active) setErr(e.message || "Failed to load rates");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [base]);

  const baseOptions = useMemo(
    () => Object.keys(currencies).sort(),
    [currencies]
  );

  // Build pair rows like "USD/EUR" with price
  const rows = useMemo(() => {
    const out = [];
    Object.keys(currencies).forEach((code) => {
      if (code === base) return;
      const rate = rates[code];
      if (rate == null) return;
      out.push({
        pair: `${base}/${code}`,
        price: rate,
        base,
        quote: code,
        baseIcon: flagUrl(base),
        quoteIcon: flagUrl(code),
        quoteName: currencies[code],
      });
    });
    out.sort((a, b) => a.pair.localeCompare(b.pair));
    return out;
  }, [rates, base, currencies]);

  return (
    <div style={styles.container}>
      <div style={styles.controls}>
        <select
          value={base}
          onChange={(e) => setBase(e.target.value)}
          style={styles.select}
        >
          {baseOptions.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {err && <div style={styles.error}>⚠️ {err}</div>}
      {loading && <div style={styles.loading}>Loading…</div>}

      <ul style={styles.list}>
        {rows.map((r) => (
          <li key={r.pair} style={styles.listItem}>
            <div style={styles.left}>
              <img src={r.baseIcon} alt={r.base} style={styles.icon} title={r.base} />
              <span style={{opacity:.6, fontSize:14}}>{r.base}</span>
              <span style={styles.slash}>/</span>
              <img src={r.quoteIcon} alt={r.quote} style={styles.icon} title={`${r.quote} — ${r.quoteName || ""}`} />
              <span style={styles.pair}>{r.quote}</span>
            </div>
            <span style={styles.price}>
              {r.price.toLocaleString(undefined, { maximumFractionDigits: 6 })}
            </span>
          </li>
        ))}
      </ul>

      {!loading && rows.length === 0 && (
        <div style={{padding:"8px 0", opacity:.7}}>No pairs available.</div>
      )}
    </div>
  );
};

const styles = {
  container: {
    width: "100%",
    padding: "20px",
    fontFamily: "Inter, system-ui, Arial, sans-serif",
    background: "#f9f9f9",
  },
  controls: {
    display: "flex",
    gap: "10px",
    marginBottom: "15px",
  },
  select: {
    minWidth: 120,
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "16px",
    background: "#fff",
  },
  error: {
    color: "#b00020",
    marginBottom: 10,
    fontSize: 14,
  },
  loading: {
    marginBottom: 10,
    fontSize: 14,
    opacity: 0.7,
  },
  list: {
    listStyle: "none",
    padding: 0,
    margin: 0,
    background: "#fff",
    borderRadius: 8,
    overflow: "hidden",
    border: "1px solid #eee",
  },
  listItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#fff",
    padding: "12px 15px",
    borderBottom: "1px solid #eee",
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  icon: {
    width: "20px",
    height: "14px",
    borderRadius: 2,
    objectFit: "cover",
  },
  slash: { opacity: 0.5 },
  pair: {
    fontWeight: 600,
    letterSpacing: 0.2,
  },
  price: {
    fontWeight: "bold",
    fontSize: "16px",
  },
};

export default CurrencyList;
