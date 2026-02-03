import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { supabase } from "@/lib/supabase";
import { api } from "@/store/api";

export function useRealtimePayments(driverId: string | undefined) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!driverId) return;
    const channel = supabase
      .channel(`payments:${driverId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "payments",
          filter: `driver_id=eq.${driverId}`,
        },
        () => {
          dispatch(api.util.invalidateTags([{ type: "Payments", id: driverId }]));
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [driverId, dispatch]);
}

export function useRealtimeAllPayments() {
  const dispatch = useDispatch();

  useEffect(() => {
    const channel = supabase
      .channel("payments:all")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "payments" },
        () => {
          dispatch(api.util.invalidateTags([{ type: "Payments", id: "ALL" }]));
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [dispatch]);
}
