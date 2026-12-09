"use client";

import { useEffect, useState } from "react";

/** Relógio BRT do header. Decorativo para leitores de tela (sem aria-live). */
export function Clock() {
  const [now, setNow] = useState<string>("--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className="clock" aria-hidden="true">
      BRT {now}
      <br />
      Node BSB
    </p>
  );
}
