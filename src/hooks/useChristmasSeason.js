import { useEffect, useState } from "react";
import { isChristmasSeason } from "../season";

// Boards run for days, so check again now and then to switch the skin on
// on December 1st and off on January 1st without a reload. Local only, no request.
const CHECK_INTERVAL_MS = 60 * 60 * 1000;

const useChristmasSeason = () => {
  const [active, setActive] = useState(() => isChristmasSeason());

  useEffect(() => {
    const id = setInterval(() => setActive(isChristmasSeason()), CHECK_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return active;
};

export default useChristmasSeason;
