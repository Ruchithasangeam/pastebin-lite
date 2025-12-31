type PageProps = {
  params: { id: string };
};

export default async function PastePage({ params }: PageProps) {
  const { id } = params;

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/pastes/${id}`,
    { cache: "no-store" }
  );

  if (!res.ok) {
    return (
      <main className="container">
        <h2>Paste not found or expired ❌</h2>
      </main>
    );
  }

  const data = await res.json();

  return (
    <main className="container">
      <h1>Your Paste</h1>

      <pre className="paste-box">{data.content}</pre>

      <div className="meta">
        <p>Remaining Views: {data.remaining_views ?? "∞"}</p>
        <p>Expires At: {data.expires_at ?? "Never"}</p>
      </div>
    </main>
  );
}
