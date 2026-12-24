import { useEffect, useState } from "react";

// true while the window is at least `minWidth` px wide.
const useMinWidth = (minWidth) => {
  const [matches, setMatches] = useState(() => window.innerWidth >= minWidth);

  useEffect(() => {
    const handleResize = () => setMatches(window.innerWidth >= minWidth);

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, [minWidth]);

  return matches;
};

export default useMinWidth;
