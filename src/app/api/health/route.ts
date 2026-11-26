import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createClient();

    const [doctorsRes, appointmentsRes, tipsRes] = await Promise.all([
      supabase.from("doctors").select("id", { count: "exact", head: true }),
      supabase.from("appointments").select("id", { count: "exact", head: true }),
      supabase.from("health_tips").select("id", { count: "exact", head: true }),
    ]);

    const firstError =
      doctorsRes.error ?? appointmentsRes.error ?? tipsRes.error;

    if (firstError) {
      return NextResponse.json(
        {
          ok: false,
          project: "campus_clinic_appointment",
          error: firstError.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      project: "campus_clinic_appointment",
      counts: {
        doctors: doctorsRes.count ?? 0,
        appointments: appointmentsRes.count ?? 0,
        health_tips: tipsRes.count ?? 0,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown health check error";
    return NextResponse.json(
      {
        ok: false,
        project: "campus_clinic_appointment",
        error: message,
      },
      { status: 500 }
    );
  }
}
