
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import { supabase } from "@/lib/supabaseServer";

const WorkloadSchema = z.object({
  name: z.string().min(1).max(150),
  provider: z.string().min(1).max(100),
  model: z.string().min(1).max(150),
  monthlyCost: z.number().finite().nonnegative(),
  potentialSavings: z.number().finite(),
});

const ReportSchema = z.object({
  id: z.string(),
  date: z.string(),
  totalCost: z.number().finite().nonnegative(),
  totalSavings: z.number().finite(),
  workloadCount: z.number().int().nonnegative(),
  workloads: z.array(WorkloadSchema).max(100),
});

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const validation = ReportSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid report data." },
        { status: 400 }
      );
    }

    const report = validation.data;
    const shareId = randomUUID();

    const { error } = await supabase
      .from("reports")
      .insert({
        share_id: shareId,
        report_data: report,
      });

    if (error) {
      console.error("Supabase save error:", error.message);

      return NextResponse.json(
        { error: "Could not save report." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        shareId,
        shareUrl: `/shared/${shareId}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Report API error:", error);

    return NextResponse.json(
      { error: "Unable to process report." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const shareId = request.nextUrl.searchParams.get("shareId");

    if (!shareId || !z.string().uuid().safeParse(shareId).success) {
      return NextResponse.json(
        { error: "A valid report ID is required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("reports")
      .select("report_data, created_at")
      .eq("share_id", shareId)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Could not retrieve report." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Report not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      report: data.report_data,
      createdAt: data.created_at,
    });
  } catch (error) {
    console.error("Report retrieval error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve report." },
      { status: 500 }
    );
  }
}
