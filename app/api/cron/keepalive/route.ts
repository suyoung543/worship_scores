import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// Supabase 무료 플랜 프로젝트는 7일 동안 요청이 없으면 일시정지됩니다.
// Vercel Cron이 하루 한 번(스케줄은 vercel.json의 crons) 이 라우트를 불러
// 가벼운 조회를 한 번 던져, DB에 "활동"이 남게 합니다. 데이터는 쓰지 않습니다.
//
// 보호: Vercel 프로젝트에 CRON_SECRET 환경변수가 있으면, Vercel은 Cron 호출에
// `Authorization: Bearer <CRON_SECRET>` 헤더를 붙여 줍니다. 이 값이 맞을 때만 실행해서
// 외부에서 주소만 알고 마음대로 호출하지 못하게 합니다.
// (이 경로는 로그인 쿠키가 없으므로 middleware.ts에서 로그인 검사를 제외해 두었습니다.)
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { error } = await supabaseAdmin.from("songs").select("id").limit(1);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
