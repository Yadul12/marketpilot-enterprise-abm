import { NextResponse } from "next/server";
import { generateAccountResearch, ResearchInputSchema } from "@/lib/ai-research";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ResearchInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid research request payload",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const research = await generateAccountResearch(parsed.data);
    return NextResponse.json({ research });
  } catch {
    return NextResponse.json(
      { error: "Unable to process account research request" },
      { status: 500 }
    );
  }
}
