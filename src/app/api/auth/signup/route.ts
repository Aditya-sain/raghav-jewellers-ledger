import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error:
        "Naya account banana band hai. Yeh system sirf 1 Admin (Developer) aur 1 Raghav Jewellers account ke liye locked hai.",
    },
    { status: 403 }
  );
}
