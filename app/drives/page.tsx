import { getDrives } from "@/lib/queries/drives";
import DrivesDirectory from "./DrivesDirectory";

export const dynamic = "force-dynamic";

export default async function DrivesPage() {
  const drives = await getDrives();

  return <DrivesDirectory drives={drives} />;
}