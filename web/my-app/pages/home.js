// pages/index.tsx

import CurrencyConverter from "@/app/CurrencyConverter";
import CurrencyList from "@/app/CurrencyList";

const Home = () => {
  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>CurrencyMax</h1>
      <p>Find the latest news for forex and crypto</p>
      <CurrencyList></CurrencyList>
      <CurrencyConverter></CurrencyConverter>
    </div>
  );
};

export default Home;
