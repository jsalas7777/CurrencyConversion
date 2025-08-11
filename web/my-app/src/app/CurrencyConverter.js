import React, { useEffect, useMemo, useRef, useState } from "react";
import { Box, Card, CardContent, Typography, TextField, Select, MenuItem, IconButton } from "@mui/material";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";

const FLAG_MAP = { USD: "us", EUR: "eu", GBP: "gb", JPY: "jp", CHF: "ch", CAD: "ca", AUD: "au", NZD: "nz", MXN: "mx", CNY: "cn", SEK: "se", NOK: "no", DKK: "dk", BRL: "br", INR: "in", KRW: "kr", HKD: "hk", SGD: "sg", ZAR: "za", TRY: "tr", PLN: "pl", CZK: "cz", HUF: "hu", RON: "ro", THB: "th", IDR: "id", MYR: "my", ILS: "il", PHP: "ph" };
const FALLBACK_CURRENCIES = ["USD","EUR","GBP","JPY","CHF","CAD","AUD","NZD","MXN","CNY","SEK","NOK","DKK","BRL","INR","KRW","HKD","SGD","ZAR","TRY"];
const flagUrl = (cc2) => `https://flagcdn.com/w20/${cc2}.png`;

export default function CurrencyConverter() {
  const [currencies, setCurrencies] = useState([]);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("EUR");
  const [rate, setRate] = useState(1);
  const [amountA, setAmountA] = useState("1");
  const [amountB, setAmountB] = useState("");
  const [activeSide, setActiveSide] = useState("A");
  const debounceRef = useRef(null);

  useEffect(() => {
    fetch("https://api.frankfurter.app/currencies")
      .then(res => res.json())
      .then(data => setCurrencies(Object.keys(data).sort()))
      .catch(() => setCurrencies(FALLBACK_CURRENCIES));
  }, []);

  useEffect(() => {
    if (from === to) { setRate(1); return; }
    fetch(`https://api.frankfurter.app/latest?amount=1&from=${from}&to=${to}`)
      .then(res => res.json())
      .then(data => setRate(data.rates[to] || 1))
      .catch(() => setRate(1));
  }, [from, to]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (activeSide === "A") setAmountB(formatNumber(parseFloat(amountA || 0) * rate));
      else setAmountA(formatNumber(parseFloat(amountB || 0) / rate));
    }, 100);
    return () => clearTimeout(debounceRef.current);
  }, [rate, amountA, amountB, activeSide]);

  const swap = () => { setFrom(to); setTo(from); };
  const currencyOptions = useMemo(() => currencies.map(c => ({ code: c, flag: FLAG_MAP[c] })), [currencies]);

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" gutterBottom>Currency Converter</Typography>
        <Box display="flex" alignItems="center" gap={2}>
          <CurrencySide label="From" amount={amountA} onAmount={(v) => { setActiveSide("A"); setAmountA(v); }} curr={from} onCurr={setFrom} options={currencyOptions}/>
          <IconButton onClick={swap}><SwapHorizIcon /></IconButton>
          <CurrencySide label="To" amount={amountB} onAmount={(v) => { setActiveSide("B"); setAmountB(v); }} curr={to} onCurr={setTo} options={currencyOptions}/>
        </Box>
        <Typography variant="body2" sx={{ mt: 1 }}>
          1 {from} = {formatNumber(rate)} {to}
        </Typography>
      </CardContent>
    </Card>
  );
}

function CurrencySide({ label, amount, onAmount, curr, onCurr, options }) {
  return (
    <Box display="flex" flexDirection="column" flex={1} gap={1}>
      <Typography variant="caption">{label}</Typography>
      <Box display="flex" gap={1}>
        <Select
          value={curr}
          onChange={(e) => onCurr(e.target.value)}
          size="small"
          sx={{ minWidth: 100 }}
        >
          {options.map(({ code, flag }) => (
            <MenuItem key={code} value={code}>
              {flag && <img src={flagUrl(flag)} alt="" width={20} height={14} style={{ marginRight: 8 }} />}
              {code}
            </MenuItem>
          ))}
        </Select>
        <TextField
          value={amount}
          onChange={(e) => onAmount(sanitize(e.target.value))}
          size="small"
          fullWidth
          inputProps={{ inputMode: "decimal" }}
        />
      </Box>
    </Box>
  );
}

function sanitize(v) {
  v = v.replace(/[^\d.]/g, "");
  const p = v.split(".");
  if (p.length > 2) v = p[0] + "." + p.slice(1).join("");
  return v;
}
function formatNumber(n) {
  return isFinite(n) ? new Intl.NumberFormat(undefined, { maximumFractionDigits: 6 }).format(n) : "";
}
