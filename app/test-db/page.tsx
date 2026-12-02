
import { getCompanies } from "@/lib/queries/companies";

export default async function TestDatabasePage() {
  const companies = await getCompanies();

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-bold">Supabase Connection Test</h1>
      <p className="mt-2 text-gray-600">
        Approved companies returned: {companies.length}
      </p>

      {companies.length === 0 ? (
        <p className="mt-4">
          No approved companies yet, or the query returned no records.
        </p>
      ) : (
        <ul className="mt-4 list-inside list-disc space-y-2">
          {companies.map((company) => (
            <li key={company.id}>{company.name}</li>
          ))}
        </ul>
      )}
    </main>
  );
}
