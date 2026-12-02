
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const origin = url.origin;

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=verification_failed", origin)
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      new URL("/login?error=verification_failed", origin)
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (
    !user?.email_confirmed_at ||
    !user.email?.toLowerCase().endsWith("@sjec.ac.in")
  ) {
    await supabase.auth.signOut();

    return NextResponse.redirect(
      new URL("/login?error=invalid_student_email", origin)
    );
  }

  return NextResponse.redirect(new URL("/", origin));
}
