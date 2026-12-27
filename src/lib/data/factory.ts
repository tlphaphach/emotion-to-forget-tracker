import { DevFileRepository } from "@/lib/data/dev-store";
import type { DataRepository } from "@/lib/data/repository";
import { SupabaseRepository } from "@/lib/data/supabase-repository";
import { isDevPreviewEnabled } from "@/lib/supabase/env";

export function getRepository(): DataRepository {
  if (isDevPreviewEnabled()) {
    return new DevFileRepository();
  }
  return new SupabaseRepository();
}
