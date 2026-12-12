import { useEffect, useRef, useState, useCallback } from 'react';
import { getOrders } from '../api/orders';

const POLL_MS = 30000;

/**
 * Polls for pending orders. Returns the pending count plus toasts for orders
 * that arrived while the portal was open (the first load never toasts).
 */
export function useOrderAlerts() {
  const [pending, setPending] = useState(0);
  const [toasts, setToasts] = useState([]);
  const seen = useRef(null);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  useEffect(() => {
    let stop = false;
    const check = async () => {
      try {
        const data = await getOrders({ status: 'pending', page_size: 50 });
        if (stop) return;
        const list = data.results ?? data;
        setPending(data.count ?? list.length);
        const ids = new Set(list.map((o) => o.id));
        if (seen.current) {
          const fresh = list.filter((o) => !seen.current.has(o.id));
          if (fresh.length) {
            setToasts((t) => [
              ...t,
              ...fresh.map((o) => ({
                id: o.id,
                text: `New order ${o.order_number}: ${o.customer_name}, Rs. ${Number(o.total).toLocaleString()}`,
              })),
            ]);
          }
        }
        seen.current = ids;
      } catch {
        /* offline or logged out: try again next tick */
      }
    };
    check();
    const timer = setInterval(check, POLL_MS);
    return () => { stop = true; clearInterval(timer); };
  }, []);

  useEffect(() => {
    document.title = pending > 0 ? `(${pending}) co nut & co admin` : 'co nut & co admin';
  }, [pending]);

  return { pending, toasts, dismiss };
}
